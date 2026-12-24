import { describe, it, expect, afterEach, vi } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import Dexie from 'dexie'
import { db, database, v1, reset, stamp } from '../src/database/db'
import { phase } from '../src/components/Landscape'
import { Tabs } from '../src/components/ui'
import { balance, cash, range, series } from '../src/services/analytics'
import { logTime, total } from '../src/services/activities'
import { snapshot, combine, restore } from '../src/services/backup'
import { writeNote } from '../src/services/storage'
import type { Tx, Wallet } from '../src/database/schema'
afterEach(cleanup)
it('chuyển tab bằng nút có trạng thái truy cập', () => {
  const change = vi.fn()
  render(<Tabs value="Chi" options={['Thu', 'Chi']} choose={change} />)
  fireEvent.click(screen.getByRole('button', { name: 'Thu' }))
  expect(change).toHaveBeenCalledWith('Thu')
  expect(screen.getByRole('button', { pressed: true }).textContent).toBe('Chi')
})
it('ánh sáng tự động đổi đúng khung giờ', () => {
  expect([4, 5, 10, 11, 16, 17, 18, 19].map((h) => phase(h, 'Tự động'))).toEqual([
    'Ban đêm',
    'Bình minh',
    'Bình minh',
    'Ban ngày',
    'Ban ngày',
    'Hoàng hôn',
    'Hoàng hôn',
    'Ban đêm',
  ])
  expect(phase(3, 'Bình minh')).toBe('Bình minh')
})
describe('dữ liệu thật trong IndexedDB giả lập', () => {
  it('không thêm trùng khi cộng, có thể chỉnh tổng và xóa', async () => {
    await db.open()
    expect(await db.activityLogs.count()).toBe(0)
    const id = (await db.activities.toArray())[0].id,
      date = '2026-12-31'
    await Promise.all([logTime(date, id, 45, true), logTime(date, id, 61, true)])
    const logs = await db.activityLogs.toArray()
    expect(logs).toHaveLength(1)
    expect(total(logs)).toBe(106)
    await logTime(date, id, 5, false)
    expect((await db.activityLogs.get(logs[0].id))?.minutes).toBe(5)
    await db.activityLogs.delete(logs[0].id)
    expect(await db.activityLogs.count()).toBe(0)
  })
  it('khôi phục nguyên tử, gộp theo ngày, từ chối tham chiếu hỏng', async () => {
    await writeNote('2026-01-01', 'nhớ', '')
    const data = await snapshot()
    const bad = { ...data, activityCategories: [] }
    await expect(restore(bad, false)).rejects.toThrow()
    expect((await db.dailyJournals.toArray())[0].note).toBe('nhớ')
    const newer = {
      ...data,
      dailyJournals: [
        { ...data.dailyJournals[0], ...stamp(), updatedAt: Date.now() + 500, note: 'mới' },
      ],
    }
    expect(combine(data, newer).dailyJournals.map((x) => x.note)).toEqual(['mới'])
    await reset()
    await restore(data, false)
    expect(await db.dailyJournals.count()).toBe(1)
  })
  it('v1 sang v2 giữ bản ghi cũ và không khởi tạo lại', async () => {
    const old = new Dexie('migration-test')
    old.version(1).stores(v1)
    await old.table('activities').put({ ...stamp(), name: 'Yoga' })
    old.close()
    const d = database('migration-test')
    expect(await d.activities.toArray()).toMatchObject([
      { name: 'Yoga', pinned: false, archived: false, order: 0 },
    ])
    await d.delete()
  })
})
const wallet: Wallet = { ...stamp(), kind: 'Bank', name: 'A', archived: false, initial: 500 },
  other = { ...wallet, ...stamp(), initial: 0 }
const tx: Tx = {
  ...stamp(),
  wallet: wallet.id,
  amount: 100,
  date: '2026-12-31',
  type: 'Chuyển',
  to: other.id,
  note: '',
}
it('chuyển ví, sửa, xóa và báo cáo tiền', () => {
  expect(cash([tx])).toEqual({ income: 0, expense: 0, net: 0 })
  expect(balance(wallet, [tx])).toBe(400)
  expect(balance(other, [tx])).toBe(100)
  expect(balance(wallet, [{ ...tx, amount: 350 }])).toBe(150)
  expect(balance(wallet, [])).toBe(500)
})
it('đầu năm, tuần bắt đầu chủ nhật, tháng nhuận và kỳ trước', () => {
  const r = { start: '2026-12-31', end: '2027-01-01' }
  expect(range(r.end, 0, 1, r)).toEqual({ start: '2026-12-28', end: '2027-01-03' })
  expect(range(r.end, 0, 0, r).start).toBe('2026-12-27')
  expect(range('2024-03-31', 1, 1, r, -1).end).toBe('2024-02-29')
  expect(range(r.end, 2, 1, r, -1).end).toBe(r.start)
  expect(range(r.end, 3, 1, r, -1)).toEqual({ start: '2026-12-29', end: '2026-12-30' })
  for (const p of [0, 1, 2]) {
    const seriesData = series(
      range(r.start, p, 1, r),
      1,
      [],
      [
        { ...tx, type: 'Chi' },
        { ...tx, type: 'Thu', date: r.end },
      ],
    )
    expect(seriesData.at(p === 0 ? 3 : -1)?.expense).toBe(100)
    expect(seriesData.some((row) => row.income)).toBe(p === 0)
  }
})
