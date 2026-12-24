import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import {
  X,
  Plus,
  Check,
  Trash2,
  Languages,
  BookOpen,
  CodeXml,
  Search,
  MessagesSquare,
  BriefcaseBusiness,
  Dumbbell,
  Bike,
  Footprints,
  Sprout,
  House,
  CookingPot,
  Play,
  MessageCircle,
  Music,
  Clapperboard,
  Gamepad2,
  Heart,
  Users,
  Plane,
  Moon,
  Coffee,
  ShoppingBag,
  Wallet,
  Flag,
  Star,
  Mountain,
  Camera,
  Car,
  Sun,
  GraduationCap,
  Flower2,
  Gift,
  Coins,
  HandCoins,
  Timer,
  NotebookPen,
  Utensils,
  TreePine,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react'
import { report, setUI, shift, showDate, useUI } from '../app/state'
import { colors, type Category } from '../database/schema'
const icons: Record<string, LucideIcon> = {
  Languages,
  BookOpen,
  CodeXml,
  Search,
  MessagesSquare,
  BriefcaseBusiness,
  Dumbbell,
  Bike,
  Footprints,
  Sprout,
  House,
  CookingPot,
  Play,
  MessageCircle,
  Music,
  Clapperboard,
  Gamepad2,
  Heart,
  Users,
  Plane,
  Moon,
  Coffee,
  ShoppingBag,
  Wallet,
  Flag,
  Star,
  Mountain,
  Camera,
  Car,
  Sun,
  GraduationCap,
  Flower2,
  Gift,
  Coins,
  HandCoins,
  Timer,
  NotebookPen,
  Utensils,
  TreePine,
}
export function SymbolIcon({ name, size = 20 }: { name?: string; size?: number }) {
  const I = name && Object.hasOwn(icons, name) ? icons[name] : Star
  return <I size={size} />
}
export function Badge({ item, icon, color }: { item?: Category; icon?: string; color?: string }) {
  const c = color ?? item?.color ?? colors[0]
  return (
    <span className="badge" style={{ background: c + '24', color: c }}>
      <SymbolIcon name={icon ?? item?.icon} />
    </span>
  )
}
export function IconPicker({
  icon,
  onIcon,
  color,
  onColor,
}: {
  icon: string
  onIcon: (s: string) => void
  color?: string
  onColor?: (s: string) => void
}) {
  return (
    <>
      <div className="flex flex-wrap gap-1">
        {Object.keys(icons).map((s) => (
          <button
            key={s}
            className={'icon ' + (icon === s ? 'selected' : '')}
            type="button"
            aria-label={s}
            onClick={() => onIcon(s)}
          >
            <SymbolIcon name={s} />
          </button>
        ))}
      </div>
      {onColor && (
        <div className="flex gap-2 flex-wrap">
          {colors.map((c) => (
            <button
              key={c}
              aria-label={c}
              className="swatch"
              style={{ background: c }}
              type="button"
              onClick={() => onColor(c)}
            >
              {color === c && <Check />}
            </button>
          ))}
          <input
            aria-label="Màu tùy chọn"
            type="color"
            value={color}
            onChange={(e) => onColor(e.target.value)}
          />
        </div>
      )}
    </>
  )
}
export function IconButton({
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      className="icon"
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon size={19} />
    </button>
  )
}
export function Add({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="btn primary" onClick={onClick} type="button">
      <Plus size={20} />
      {label}
    </button>
  )
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null),
    toast = useUI((s) => s.toast)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal">
        <div className="between modalhead">
          <h2>{title}</h2>
          <IconButton icon={X} label="Đóng" onClick={close} />
        </div>
        {children}
        {toast && (
          <div role="status" className="toast">
            {toast}
          </div>
        )}
      </div>
    </dialog>
  )
}
export function Form({
  submit,
  remove,
  children,
  label = 'Lưu',
}: {
  submit: () => Promise<unknown>
  remove?: () => Promise<unknown>
  children: ReactNode
  label?: string
}) {
  const [busy, set] = useState(false)
  async function run(fn: () => Promise<unknown>) {
    set(true)
    try {
      await fn()
    } catch (e) {
      report(e)
    } finally {
      set(false)
    }
  }
  return (
    <form
      className="stack"
      onSubmit={(e: FormEvent) => {
        e.preventDefault()
        void run(submit)
      }}
    >
      {children}
      <div className="flex gap-3">
        {remove && (
          <button
            className="btn danger"
            type="button"
            disabled={busy}
            onClick={() => {
              if (confirm('Xóa bản ghi này?')) void run(remove)
            }}
          >
            <Trash2 size={17} />
            Xóa
          </button>
        )}
        <button disabled={busy} className="btn primary grow" type="submit">
          <Check size={18} />
          {label}
        </button>
      </div>
    </form>
  )
}
export function Tabs({
  options,
  value,
  choose,
}: {
  options: readonly string[]
  value: string
  choose: (s: string) => void
}) {
  return (
    <div className="tabs">
      {options.map((x) => (
        <button
          type="button"
          key={x}
          aria-pressed={x === value}
          className={x === value ? 'selected' : ''}
          onClick={() => choose(x)}
        >
          {x}
        </button>
      ))}
    </div>
  )
}
export function DayPicker() {
  const { day, today } = useUI()
  return (
    <div className="flex gap-2 items-center flex-wrap">
      <div className="picker">
        <IconButton
          icon={ChevronLeft}
          label="Ngày trước"
          onClick={() => setUI({ day: shift(day, -1) })}
        />
        <label className="datepick">
          <CalendarDays size={17} />
          {showDate(day)}
          <input
            type="date"
            aria-label="Chọn ngày"
            value={day}
            onChange={(e) => {
              if (e.target.value) setUI({ day: e.target.value })
            }}
          />
        </label>
        <IconButton
          icon={ChevronRight}
          label="Ngày sau"
          onClick={() => setUI({ day: shift(day, 1) })}
        />
      </div>
      <button className="soft" onClick={() => setUI({ day: today })}>
        Hôm nay
      </button>
    </div>
  )
}
export function Empty({ children, action }: { children: ReactNode; action?: () => void }) {
  return (
    <div className="empty">
      <svg viewBox="0 0 100 60" aria-hidden>
        <circle cx="50" cy="29" r="27" fill="#ffe7c8" />
        <circle cx="56" cy="22" r="11" fill="#f29a74" />
        <path fill="#91aaa5" d="M10 45Q25 17 46 37T90 37Q65 61 10 45" />
        <path fill="#516781" d="M12 49Q39 53 63 37T94 45Q59 60 12 49" />
        <path fill="#324761" d="M27 16L20 36H24L18 44H36L30 35H33Z" />
        <path stroke="#324761" fill="none" d="M68 14q3 0 4 3 1 -4 6 -4" />
      </svg>
      {action ? (
        <button className="link" onClick={action}>
          {children}
          <ArrowRight size={16} />
        </button>
      ) : (
        children
      )}
    </div>
  )
}
