import {
  addWeeks,
  addMonths,
  addYears,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  parseISO,
  differenceInCalendarDays,
  format,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
} from 'date-fns'
import { local, shift } from '../app/state'
import type { Wallet, Tx, Entry } from '../database/schema'
export type Interval = { start: string; end: string }
export function inRange(row: { date: string }, p: Interval) {
  return row.date >= p.start && row.date <= p.end
}
export function range(anchor: string, period: number, week: 0 | 1, custom: Interval, offset = 0) {
  const n = period === 0 ? addWeeks : period === 1 ? addMonths : addYears
  const d = n(parseISO(anchor), offset),
    opts = { weekStartsOn: week }
  if (period === 3) {
    const days = differenceInCalendarDays(parseISO(custom.end), parseISO(custom.start)) + 1
    return { start: shift(custom.start, days * offset), end: shift(custom.end, days * offset) }
  }
  const [start, end] =
    period === 0
      ? [startOfWeek(d, opts), endOfWeek(d, opts)]
      : period === 1
        ? [startOfMonth(d), endOfMonth(d)]
        : [startOfYear(d), endOfYear(d)]
  return { start: local(start), end: local(end) }
}
export function balance(w: Wallet, txs: Tx[]) {
  return txs.reduce(
    (sum, t) =>
      sum +
      (w.id === t.wallet
        ? t.type === 'Thu'
          ? t.amount
          : -t.amount
        : w.id === t.to
          ? t.amount
          : 0),
    w.initial,
  )
}
export function cash(tx: Tx[]) {
  const income = tx.reduce((v, t) => v + (t.type === 'Thu' ? t.amount : 0), 0)
  const expense = tx.reduce((v, t) => v + (t.type === 'Chi' ? t.amount : 0), 0)
  return { income, expense, net: income - expense }
}
export function series(range: Interval, week: 0 | 1, logs: Entry[], tx: Tx[]) {
  const interval = { start: parseISO(range.start), end: parseISO(range.end) },
    n = differenceInCalendarDays(interval.end, interval.start)
  const monthly = n > 65,
    weekly = n > 14 && !monthly
  const starts = monthly
    ? eachMonthOfInterval(interval)
    : weekly
      ? eachWeekOfInterval(interval, { weekStartsOn: week })
      : eachDayOfInterval(interval)
  const rows = starts.map((d) => ({
    key: local(d),
    name: format(d, monthly ? (n > 365 ? 'MM/yy' : "'T'M") : 'dd/MM'),
    minutes: 0,
    income: 0,
    expense: 0,
  }))
  const map = new Map(rows.map((r) => [r.key, r]))
  function find(date: string) {
    const d = parseISO(date)
    return map.get(
      monthly
        ? local(startOfMonth(d))
        : weekly
          ? local(startOfWeek(d, { weekStartsOn: week }))
          : date,
    )
  }
  for (const l of logs) {
    const row = find(l.date)
    if (row && inRange(l, range)) row.minutes += l.minutes
  }
  for (const t of tx) {
    const row = find(t.date)
    if (row && inRange(t, range) && t.type !== 'Chuyển')
      row[t.type === 'Thu' ? 'income' : 'expense'] += t.amount
  }
  return rows
}
