import { CalendarDays } from 'lucide-react'
import { useUI, useSettings, longDate } from '../app/state'
import { Landscape, phase } from './Landscape'
import { Add } from './ui'
const banners = [
  ['', 'Live your life. Remember your journey.', 'Ghi nhận hoạt động'],
  ['Hoạt động', 'Ghi lại những điều bạn đã làm trong ngày.', 'Thêm hoạt động'],
  ['Thu chi', 'Nhìn lại dòng tiền của bạn.', 'Thêm giao dịch'],
  ['Mục tiêu', 'Mỗi hành trình bắt đầu từ một ước mơ.', 'Thêm mục tiêu'],
]
export function Hero({ index = 0, add }: { index?: number; add: () => void }) {
  const { today, hour } = useUI(),
    prefs = useSettings()
  const light = index
    ? (['Bình minh', 'Ban ngày', 'Bình minh', 'Hoàng hôn'] as const)[index]
    : phase(hour, prefs.mode)
  const greeting =
    hour < 5
      ? 'Chào buổi tối'
      : hour < 11
        ? 'Chào buổi sáng'
        : hour < 14
          ? 'Chào buổi trưa'
          : hour < 18
            ? 'Chào buổi chiều'
            : 'Chào buổi tối'
  const [title, text, button] = banners[index]
  return (
    <section
      className={'hero ' + (index ? 'small ' : '') + (light === 'Ban đêm' ? 'night' : '')}
      onPointerMove={(e) => {
        if (!prefs.motion || e.pointerType !== 'mouse') return
        const el = e.currentTarget,
          rect = el.getBoundingClientRect()
        el.style.setProperty('--pan', ((e.clientX - rect.left) / rect.width - 0.5) * 12 + 'px')
      }}
    >
      <Landscape scene={index} light={light} />
      <div className="intro">
        {!index && (
          <div className="date">
            <CalendarDays size={18} />
            {longDate(today)}
          </div>
        )}
        <h1>
          {title || greeting + (prefs.name ? ', ' + prefs.name : '') + '!'}
          {!index && (
            <svg aria-hidden viewBox="0 0 40 40">
              <path
                d="M5 18L9 3M15 24L29 10M21 33L36 30"
                stroke="#f5a357"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </h1>
        <p>{text}</p>
        <Add label={button} onClick={add} />
      </div>
    </section>
  )
}
