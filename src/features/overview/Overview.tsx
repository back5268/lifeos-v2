import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock3, TrendingUp, TrendingDown, BookHeart } from 'lucide-react'
import { Hero } from '../../components/Hero'
import { Period, usePeriod } from '../../components/Period'
import { Vignette } from '../../components/Vignette'
import { Empty, Modal } from '../../components/ui'
import { setUI, money, showDate } from '../../app/state'
import { useDated } from '../../database/db'
import { cash } from '../../services/analytics'
import { total } from '../../services/activities'
import { FinanceReport, TimeReport } from './Reports'
import { Calendar } from './Calendar'
export function Overview() {
  const { current } = usePeriod(),
    nav = useNavigate(),
    [show, setShow] = useState(false)
  const minutes = total(useDated('activityLogs', current.start, current.end)),
    { income, expense } = cash(useDated('transactions', current.start, current.end))
  const notes = useDated('dailyJournals', current.start, current.end).sort((a, b) =>
    b.date.localeCompare(a.date),
  )
  const values = [
    <>
      {Math.floor(minutes / 60)}
      <em>giờ</em> {minutes % 60}
      <em>phút</em>
    </>,
    money(income),
    money(expense),
    <>
      {notes.length}
      <em>ngày</em>
    </>,
  ]
  return (
    <>
      <Hero add={() => setUI({ quick: true })} />
      <section className="stack">
        <div className="between">
          <h2>Tổng quan</h2>
          <Period />
        </div>
        <div className="metrics">
          {[Clock3, TrendingUp, TrendingDown, BookHeart].map((Icon, i) => (
            <button
              className={'stat s' + i}
              key={i}
              onClick={() => (i === 3 ? setShow(true) : nav(i ? '/finance' : '/activities'))}
            >
              <Vignette i={i} />
              <span className="heading">
                <Icon size={20} />
                {['Thời gian ghi nhận', 'Tổng thu', 'Tổng chi', 'Ngày viết nhật ký'][i]}
              </span>
              <strong
                style={{
                  fontSize:
                    typeof values[i] === 'string' && String(values[i]).length >= 10
                      ? 'min(1.8em, ' + Math.min(11, 147 / String(values[i]).length) + 'cqw)'
                      : undefined,
                }}
              >
                {values[i]}
              </strong>
            </button>
          ))}
        </div>
      </section>
      <div className="split">
        <TimeReport />
        <FinanceReport home />
      </div>
      <Calendar />
      {show && (
        <Modal title="Nhật ký trong kỳ" close={() => setShow(false)}>
          {!notes.length && <Empty action={() => nav('/activities')}>Viết nhật ký</Empty>}
          {notes.map((j) => (
            <button
              className="row"
              key={j.id}
              onClick={() => {
                setUI({ day: j.date })
                nav('/activities')
              }}
            >
              <b>{showDate(j.date)}</b>
              <span className="grow">
                {j.mood} {j.note}
              </span>
            </button>
          ))}
        </Modal>
      )}
    </>
  )
}
