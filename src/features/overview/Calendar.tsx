import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { addMonths, eachDayOfInterval, endOfMonth, format, parseISO, startOfMonth } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSettings, useUI, setUI, local, duration, money, showDate } from '../../app/state'
import { db, useRows, useDated } from '../../database/db'
import type { Goal } from '../../database/schema'
import { Badge, IconButton, Modal, Empty } from '../../components/ui'
import { Media } from '../activities/Journal'
import { GoalForm } from '../goals/Goals'
function Day({ date, close, goalsOnly }: { date: string; close: () => void; goalsOnly: boolean }) {
  const goals = useRows('goals').filter((g) => [g.due, g.done].includes(date)),
    [edit, setEdit] = useState<Goal | null>()
  const logs = useDated('activityLogs', date),
    items = useRows('activities'),
    tx = useDated('transactions', date),
    cats = useRows('transactionCategories')
  const journal = useDated('dailyJournals', date)[0]
  const navigate = useNavigate()
  return (
    <Modal title={showDate(date)} close={close}>
      <div className="stack">
        {!goalsOnly && (
          <>
            <section>
              <h3>Hoạt động</h3>
              {!logs.length && <small>Chưa có hoạt động</small>}
              {logs.map((l) => (
                <div className="row" key={l.id}>
                  <span className="grow">
                    {items.find((a) => a.id === l.activity)?.name}
                    <small>{l.note}</small>
                  </span>
                  {duration(l.minutes)}
                </div>
              ))}
            </section>
            <section>
              <h3>Thu chi</h3>
              {!tx.length && <small>Chưa có giao dịch</small>}
              {tx.map((t) => (
                <div className="row" key={t.id}>
                  <span className="grow">
                    {t.type} {cats.find((c) => c.id === t.category)?.name}
                    <small>{t.note}</small>
                  </span>
                  {money(t.amount)}
                </div>
              ))}
            </section>
            {journal && (
              <div className="whitespace-pre-wrap wrap-anywhere">
                <h3>Nhật ký</h3>
                <small>{journal.mood}</small>
                <p>{journal.note}</p>
              </div>
            )}
            <Media date={date} />
            <button
              className="btn primary"
              onClick={() => {
                setUI({ day: date })
                close()
                navigate('/activities')
              }}
            >
              Mở nhật ký ngày này
            </button>
          </>
        )}
        {goals.map((g) => (
          <button className="row" key={g.id} onClick={() => setEdit(g)}>
            <Badge icon={g.icon} />
            <span className="grow">
              {g.name}
              <small>{g.done === date ? 'Hoàn thành' : 'Dự kiến'}</small>
            </span>
          </button>
        ))}
        {goalsOnly && (
          <>
            {!goals.length && <Empty>Chưa có mục tiêu vào ngày này</Empty>}
            <button className="link" onClick={() => setEdit(null)}>
              + Thêm mục tiêu
            </button>
          </>
        )}
        {edit !== undefined && (
          <GoalForm date={date} item={edit ?? undefined} close={() => setEdit(undefined)} />
        )}
      </div>
    </Modal>
  )
}
export function Calendar({ goalsOnly = false }: { goalsOnly?: boolean }) {
  const today = useUI((s) => s.today),
    [month, setMonth] = useState(startOfMonth(parseISO(today))),
    [day, setDay] = useState(''),
    { week } = useSettings()
  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) })
  const dates = useLiveQuery(async () => {
    const marks = new Set<string>()
    if (!goalsOnly)
      for (const table of [db.activityLogs, db.transactions, db.dailyJournals, db.attachments]) {
        const keys = await table
          .where('date')
          .between(local(month), local(endOfMonth(month)), true, true)
          .uniqueKeys()
        keys.forEach((d) => marks.add(String(d)))
      }
    for (const g of await db.goals.toArray()) {
      if (g.due) marks.add(g.due)
      if (g.done) marks.add(g.done)
    }
    return marks
  }, [month, goalsOnly])
  const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
  return (
    <section className="card stack">
      <div className="between">
        <h3>{goalsOnly ? 'Lịch mục tiêu' : 'Lịch & kỷ niệm'}</h3>
        <div className="heading">
          <IconButton
            icon={ChevronLeft}
            label="Tháng trước"
            onClick={() => setMonth(addMonths(month, -1))}
          />
          <button onClick={() => setMonth(startOfMonth(parseISO(today)))}>
            Tháng {format(month, 'M, yyyy')}
          </button>
          <IconButton
            icon={ChevronRight}
            label="Tháng sau"
            onClick={() => setMonth(addMonths(month, 1))}
          />
        </div>
      </div>
      <div className="calendar">
        {labels.map((_, i) => (
          <small key={i}>{labels[(i + week) % 7]}</small>
        ))}
        {days.map((d, i) => {
          const date = local(d),
            marked = dates?.has(date)
          return (
            <button
              key={date}
              aria-label={showDate(date) + (marked ? ' có dữ liệu' : '')}
              className={(marked ? 'marked ' : '') + (date === today ? 'selected' : '')}
              style={i ? {} : { gridColumnStart: ((d.getDay() + 7 - week) % 7) + 1 }}
              onClick={() => setDay(date)}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>
      {day && <Day date={day} goalsOnly={goalsOnly} close={() => setDay('')} />}
    </section>
  )
}
