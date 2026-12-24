import { db, save, stamp } from '../database/db'
import type { Entry } from '../database/schema'
export const total = (logs: Entry[]) => logs.reduce((n, l) => n + l.minutes, 0)
export async function logTime(
  date: string,
  activity: string,
  minutes: number,
  add: boolean,
  note?: string,
) {
  return db.transaction('rw', db.activityLogs, async () => {
    const rows = await db.activityLogs.where({ date }).toArray(),
      old = rows.find((l) => l.activity === activity)
    const value = minutes + (add && old ? old.minutes : 0)
    if (
      total(rows) + value - (old?.minutes ?? 0) > 1440 &&
      !confirm('Tổng thời gian vượt 24 giờ. Các hoạt động diễn ra đồng thời? Chọn OK để lưu.')
    )
      return false
    await save('activityLogs', {
      ...stamp(old),
      date,
      activity,
      minutes: value,
      note: note ?? old?.note ?? '',
    })
    return true
  })
}
