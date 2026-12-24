import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { IconButton, Modal } from './ui'
import { setUI, useSettings, useUI, showDate } from '../app/state'
import { range } from '../services/analytics'
const periods = ['Tuần này', 'Tháng này', 'Năm nay', 'Tùy chỉnh']
export function usePeriod() {
  const { period, anchor, start, end } = useUI(),
    { week } = useSettings()
  const get = (offset = 0) => range(anchor, period, week, { start, end }, offset)
  return { current: get(), previous: get(-1), next: get(1), week }
}
export function Period() {
  const { current, previous, next, week } = usePeriod(),
    { today, period } = useUI()
  const [custom, setCustom] = useState(false),
    [a, setStart] = useState(current.start),
    [b, setEnd] = useState(current.end)
  const move = (p: typeof current) => setUI(period === 3 ? p : { anchor: p.start })
  const label =
    period !== 3 && current.start === range(today, period, week, current).start
      ? periods[period]
      : period === 1
        ? 'Tháng ' + showDate(current.start).slice(3)
        : period === 2
          ? current.start.slice(0, 4)
          : showDate(current.start).slice(
              0,
              current.start.slice(0, 4) === current.end.slice(0, 4) ? 5 : 10,
            ) +
            ' – ' +
            showDate(current.end)
  return (
    <div className="picker">
      <IconButton icon={ChevronLeft} label="Kỳ trước" onClick={() => move(previous)} />
      <label className="datepick">
        <CalendarDays size={17} />
        {label}
        <ChevronDown size={15} />
        <select
          aria-label="Khoảng thời gian"
          value=""
          onChange={(e) => {
            const n = +e.target.value
            if (n === 3) {
              setStart(current.start)
              setEnd(current.end)
              setCustom(true)
            } else setUI({ period: n, anchor: today })
          }}
        >
          <option value="" disabled>
            Chọn khoảng
          </option>
          {periods.map((p, i) => (
            <option key={p} value={i}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <IconButton icon={ChevronRight} label="Kỳ sau" onClick={() => move(next)} />
      {custom && (
        <Modal title="Khoảng thời gian" close={() => setCustom(false)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              setUI({ period: 3, start: a, end: b })
              setCustom(false)
            }}
          >
            <label>
              Từ ngày
              <input
                required
                type="date"
                value={a}
                max={b}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label>
              Đến ngày
              <input
                required
                type="date"
                value={b}
                min={a}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
            <button className="btn primary">Áp dụng</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
