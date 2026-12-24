import { create } from 'zustand'
import { format, parseISO, addDays } from 'date-fns'
import { vi } from 'date-fns/locale'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, defaults } from '../database/db'
export const local = (d = new Date()) => format(d, 'yyyy-MM-dd')
export const shift = (day: string, n: number) => local(addDays(parseISO(day), n))
export const showDate = (day: string) => format(parseISO(day), 'dd/MM/yyyy')
export const longDate = (day: string) => {
  const s = format(parseISO(day), "EEEE, dd 'tháng' M, yyyy", { locale: vi })
  return s[0].toUpperCase() + s.slice(1)
}
export function duration(m: number) {
  return [m >= 60 ? Math.floor(m / 60) + ' giờ' : '', m % 60 || !m ? (m % 60) + ' phút' : '']
    .filter(Boolean)
    .join(' ')
}
export const money = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫'
export const folded = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
export function useSettings() {
  return useLiveQuery(() => db.settings.get(defaults.id)) ?? defaults
}
export const useUI = create<{
  today: string
  day: string
  hour: number
  toast: string
  settings: boolean
  quick: boolean
  period: number
  anchor: string
  start: string
  end: string
}>(() => ({
  today: local(),
  day: local(),
  hour: new Date().getHours(),
  toast: '',
  settings: false,
  quick: false,
  period: 0,
  anchor: local(),
  start: local(),
  end: local(),
}))
export const setUI = useUI.setState
let timer: number
export function notify(toast: string) {
  setUI({ toast })
  clearTimeout(timer)
  timer = window.setTimeout(() => setUI({ toast: '' }), 3600)
}
export function report(error: unknown) {
  console.error(error)
  notify(
    error instanceof Error && error.name === 'QuotaExceededError'
      ? 'Không đủ dung lượng. Hãy sao lưu và giải phóng bộ nhớ.'
      : 'Không thể lưu. Vui lòng kiểm tra dữ liệu và bộ nhớ thiết bị.',
  )
}
export function tick() {
  const { today, day, anchor } = useUI.getState(),
    now = local()
  setUI({
    today: now,
    hour: new Date().getHours(),
    day: day === today ? now : day,
    anchor: anchor === today ? now : anchor,
  })
}
