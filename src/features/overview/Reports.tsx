import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Area,
  AreaChart,
  PieChart,
  Pie,
} from 'recharts'
import { ChartPie, ChartColumn, ArrowUpRight } from 'lucide-react'
import { Badge, Empty, Modal, IconButton } from '../../components/ui'
import { usePeriod } from '../../components/Period'
import { useRows, useDated } from '../../database/db'
import { duration, money, showDate, setUI } from '../../app/state'
import { total } from '../../services/activities'
import { cash, inRange, series } from '../../services/analytics'
import type { Category } from '../../database/schema'
const axis = { tickLine: false, axisLine: false, fontSize: 11, tick: { fill: 'var(--muted)' } }
const tooltip = {
  background: 'var(--paper)',
  border: 'none',
  borderRadius: 12,
  boxShadow: 'var(--shadow)',
}
export function TimeReport() {
  const { current, previous, week } = usePeriod(),
    navigate = useNavigate()
  const groups = useRows('activityCategories'),
    items = useRows('activities'),
    all = useDated('activityLogs', previous.start, current.end)
  const logs = all.filter((l) => inRange(l, current)),
    prev = total(all.filter((l) => inRange(l, previous)))
  const minutes = total(logs),
    days = new Set(logs.map((l) => l.date)).size
  const [bars, setBars] = useState(false),
    [detail, setDetail] = useState<Category>()
  const ranking = items
    .map((a) => ({ ...a, value: total(logs.filter((l) => l.activity === a.id)) }))
    .filter((a) => a.value)
    .sort((a, b) => b.value - a.value)
  const data = groups
    .map((g) => ({
      ...g,
      fill: g.color,
      value: ranking.reduce((sum, a) => sum + (a.category === g.id ? a.value : 0), 0),
    }))
    .filter((g) => g.value)
    .sort((a, b) => b.value - a.value)
  const completed = useRows('goals').filter((g) => g.done && inRange({ date: g.done }, current))
  return (
    <section className="card stack">
      <div className="between">
        <h3>Phân bổ thời gian</h3>
        <div className="switch">
          <button aria-label="Biểu đồ tròn" aria-pressed={!bars} onClick={() => setBars(false)}>
            <ChartPie size={18} />
          </button>
          <button aria-label="Biểu đồ cột" aria-pressed={bars} onClick={() => setBars(true)}>
            <ChartColumn size={18} />
          </button>
        </div>
      </div>
      {bars ? (
        <div className="chart">
          <ResponsiveContainer>
            <BarChart data={series(current, week, logs, [])}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="name" {...axis} />
              <YAxis {...axis} width={44} />
              <Tooltip
                contentStyle={tooltip}
                formatter={(v) => [duration(Number(v)), 'Thời lượng']}
              />
              <Bar
                dataKey="minutes"
                fill="#ea9475"
                radius={[7, 7, 0, 0]}
                maxBarSize={36}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="breakdown">
          <div className={'donut ' + (!minutes ? 'zero' : '')}>
            {!!minutes && (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    innerRadius="72%"
                    outerRadius="99%"
                    paddingAngle={2}
                    cornerRadius={5}
                    stroke="none"
                    onClick={(_, i) => setDetail(data[i])}
                    isAnimationActive={false}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div>
              <strong>{duration(minutes)}</strong>
              <small>Tổng thời gian</small>
            </div>
          </div>
          <div className="grow">
            {data.map((g) => (
              <button className="legend" key={g.id} onClick={() => setDetail(g)}>
                <i style={{ background: g.color }} />
                {g.name}
                <b>{duration(g.value)}</b>
              </button>
            ))}
            {!minutes && (
              <div className="stack">
                <b>Chưa có hoạt động</b>
                <p>Ghi lại thời gian để xem phân bổ của bạn.</p>
                <button className="link justify-start!" onClick={() => setUI({ quick: true })}>
                  + Thêm hoạt động
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {!!minutes && (
        <>
          <p>
            Trung bình {duration(Math.round(minutes / days))} / ngày có hoạt động
            {prev
              ? ' · ' +
                (minutes >= prev ? 'Tăng ' : 'Giảm ') +
                duration(Math.abs(minutes - prev)) +
                ' so với kỳ trước'
              : ''}
          </p>
          <b>Dành nhiều thời gian nhất</b>
          <div>
            {ranking.slice(0, 4).map((a) => (
              <button
                key={a.id}
                className="legend"
                onClick={() => setDetail(groups.find((g) => g.id === a.category))}
              >
                {a.name}
                <b>{duration(a.value)}</b>
              </button>
            ))}
          </div>
        </>
      )}
      {!!completed.length && (
        <button className="link" onClick={() => navigate('/goals')}>
          {completed.length} mục tiêu đã hoàn thành
        </button>
      )}
      {detail && (
        <Modal title={detail.name} close={() => setDetail(undefined)}>
          {ranking
            .filter((a) => a.category === detail.id)
            .map((a) => (
              <div className="row" key={a.id}>
                <Badge item={a} />
                <div className="grow">
                  {a.name}
                  <small>
                    {logs
                      .filter((l) => l.activity === a.id)
                      .map((l) => showDate(l.date))
                      .join(', ')}
                  </small>
                </div>
                {duration(a.value)}
              </div>
            ))}
        </Modal>
      )}
    </section>
  )
}
export function FinanceReport({ home = false }: { home?: boolean }) {
  const nav = useNavigate(),
    { current, previous, week } = usePeriod(),
    tx = useDated('transactions', previous.start, current.end),
    cats = useRows('transactionCategories')
  const rows = tx.filter((t) => inRange(t, current)),
    now = cash(rows),
    prev = cash(tx.filter((t) => inRange(t, previous)))
  const expenses = cats
    .map((c) => ({ ...c, value: cash(rows.filter((t) => t.category === c.id)).expense }))
    .filter((c) => c.value)
    .sort((a, b) => b.value - a.value)
  return (
    <section className="card stack">
      <div className="between">
        <h3>Xu hướng thu chi</h3>
        {home && (
          <IconButton icon={ArrowUpRight} label="Xem thu chi" onClick={() => nav('/finance')} />
        )}
      </div>
      <div className="flex gap-5 flex-wrap">
        <span className="heading">
          <i className="dot green" />
          Thu <b>{money(now.income)}</b>
        </span>
        <span className="heading">
          <i className="dot" />
          Chi <b>{money(now.expense)}</b>
        </span>
      </div>
      <div className="chart">
        <ResponsiveContainer>
          <AreaChart data={series(current, week, [], rows)} margin={{ left: 0, right: 12 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5" />
            <XAxis dataKey="name" {...axis} />
            <YAxis
              {...axis}
              width={45}
              tickFormatter={(v) => Intl.NumberFormat('vi', { notation: 'compact' }).format(v)}
            />
            <Tooltip contentStyle={tooltip} formatter={(v) => money(Number(v))} />
            {['income', 'expense'].map((key, i) => (
              <Area
                isAnimationActive={false}
                key={key}
                type="monotone"
                name={i ? 'Chi' : 'Thu'}
                dataKey={key}
                stroke={i ? '#e58671' : '#6aab8c'}
                strokeWidth={3}
                strokeDasharray={i ? '6 4' : undefined}
                fill={i ? '#e58671' : '#6aab8c'}
                fillOpacity={0.12}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
        {!now.income && !now.expense && (
          <div className="overlay">
            <Empty>Chưa có thu chi trong kỳ</Empty>
          </div>
        )}
      </div>
      <div className="between">
        <span>Chênh lệch</span>
        <b>{money(now.net)}</b>
      </div>
      {!!(prev.income || prev.expense) && (
        <p>
          So với kỳ trước · Thu {money(now.income - prev.income)} · Chi{' '}
          {money(now.expense - prev.expense)}
        </p>
      )}
      {expenses.length > 0 && (
        <>
          <b>Chi theo danh mục</b>
          <div>
            {expenses.map((c) => (
              <div key={c.id} className="legend">
                <i style={{ background: c.color }} />
                {c.name} · {Math.round((c.value * 100) / now.expense)}%<b>{money(c.value)}</b>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
