import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { House, Activity, Wallet, Flag, Settings, Plus } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { useSettings, useUI, setUI } from './state'
import { IconButton } from '../components/ui'
import { Overview } from '../features/overview/Overview'
import { Activities } from '../features/activities/Activities'
import { Finance } from '../features/finance/Finance'
import { Goals } from '../features/goals/Goals'
import { Preferences } from '../features/settings/Preferences'
import { Quick } from '../features/activities/Quick'
const links = ['/', '/activities', '/finance', '/goals'],
  labels = ['Trang chủ', 'Hoạt động', 'Thu chi', 'Mục tiêu'],
  icons = [House, Activity, Wallet, Flag]
export function App() {
  const index = Math.max(0, links.indexOf(useLocation().pathname)),
    prev = useRef(index)
  const dir = Math.sign(index - prev.current),
    { toast, settings, quick, today, day } = useUI(),
    prefs = useSettings(),
    reduce = useReducedMotion() || !prefs.motion
  useEffect(() => {
    prev.current = index
    window.scrollTo(0, 0)
  }, [index])
  useEffect(() => {
    document.body.dataset.theme = prefs.theme
    document.body.classList.toggle('still', !!reduce)
  }, [prefs.theme, reduce])
  const Page = [Overview, Activities, Finance, Goals][index]
  return (
    <MotionConfig reducedMotion={reduce ? 'always' : 'user'}>
      <div className="wrap">
        <header className="top">
          <Link to="/" className="brand">
            <img alt="" src={import.meta.env.BASE_URL + 'life.svg'} />
            Life OS <b>2.0</b>
          </Link>
          <nav>
            {icons.map((Icon, i) => (
              <Link key={i} to={links[i]} aria-current={i === index ? 'page' : undefined}>
                {i === index && (
                  <motion.span
                    layoutId="pill"
                    transition={{ type: 'spring', bounce: 0.12, duration: 0.38 }}
                  />
                )}
                <Icon size={20} />
                {labels[i]}
              </Link>
            ))}
          </nav>
          <div className="tools">
            <IconButton icon={Settings} label="Cài đặt" onClick={() => setUI({ settings: true })} />
            <i />
            <button
              className="avatar"
              aria-label="Hồ sơ cá nhân"
              onClick={() => setUI({ settings: true })}
            >
              <svg viewBox="0 0 44 44" aria-hidden>
                <path fill="#ffd3b3" d="M0 0H44V44H0Z" />
                <circle fill="#fff3ce" cx="26" cy="14" r="8" />
                <path fill="#8ba4ae" d="M0 26L10 13 22 25 31 18 45 31V44H0Z" />
                <path fill="#384762" d="M0 26Q13 22 27 32L44 25V44H0Z" />
                <path fill="#f0b399" d="M7 44Q23 31 47 32V44Z" />
                <path fill="#27354e" d="M13 14L8 27H11L6 34H20L15 27H18Z" />
              </svg>
            </button>
          </div>
        </header>
        {reduce ? (
          <main key={index}>
            <Page />
          </main>
        ) : (
          <AnimatePresence initial={false} mode="popLayout" custom={dir}>
            <motion.main
              key={index}
              custom={dir}
              variants={{
                start: (d) => ({ x: d * 42, opacity: 0 }),
                end: (d) => ({ x: -d * 42, opacity: 0 }),
              }}
              initial="start"
              animate={{ x: 0, opacity: 1 }}
              exit="end"
              transition={{ duration: reduce ? 0 : 0.28 }}
            >
              <Page />
            </motion.main>
          </AnimatePresence>
        )}
        <button className="fab" aria-label="Thêm nhanh" onClick={() => setUI({ quick: true })}>
          <Plus />
        </button>
        {quick && index < 2 && (
          <Quick date={index ? day : today} close={() => setUI({ quick: false })} />
        )}
        {settings && <Preferences prefs={prefs} close={() => setUI({ settings: false })} />}
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </div>
    </MotionConfig>
  )
}
