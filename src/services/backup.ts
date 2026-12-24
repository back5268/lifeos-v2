import { db, tables } from '../database/db'
import { schemas, type Backup, type Data } from '../database/schema'
import { available, thumbnail } from './storage'
import { local } from '../app/state'

export function download(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(href), 60000)
}
export async function snapshot(media = true) {
  return db.transaction('r', db.tables, async () => {
    const data = {} as Backup
    for (const key of tables)
      data[key] = !media && key === 'attachments' ? [] : await db.table(key).toArray()
    return data
  })
}
export async function bundle(data: Backup, media = true) {
  const json = JSON.stringify({
    schemaVersion: 2,
    data: {
      ...data,
      attachments: media
        ? data.attachments.map((a) => ({
            id: a.id,
            name: a.name,
            type: a.type,
            date: a.date,
            ...stampFields(a),
          }))
        : [],
    },
  })
  if (!media) return new Blob([json], { type: 'application/json' })
  const { default: Zip } = await import('jszip')
  const zip = new Zip()
  zip.file('life.json', json)
  const folder = zip.folder('media')!
  for (const a of data.attachments) folder.file(a.id, a.file)
  return zip.generateAsync({ type: 'blob' })
}
function stampFields(a: Data['attachments']) {
  return { createdAt: a.createdAt, updatedAt: a.updatedAt }
}
function validate(data: Backup) {
  const ids = (key: keyof Data) => new Set(data[key].map((x) => x.id))
  const unique = (keys: string[]) => keys.length === new Set(keys).size
  const groups = ids('activityCategories'),
    acts = ids('activities'),
    wallets = ids('wallets'),
    cats = ids('transactionCategories')
  if (
    data.settings.length !== 1 ||
    !groups.size ||
    !cats.size ||
    tables.some((k) => ids(k).size !== data[k].length) ||
    !unique(data.activityLogs.map((l) => l.date + l.activity)) ||
    !unique(data.dailyJournals.map((j) => j.date)) ||
    data.activities.some((a) => !groups.has(a.category)) ||
    data.activityLogs.some((l) => !acts.has(l.activity)) ||
    data.transactions.some(
      (t) =>
        !wallets.has(t.wallet) ||
        (t.to && !wallets.has(t.to)) ||
        (t.category && !cats.has(t.category)),
    )
  )
    throw Error('Bản ghi trùng hoặc thiếu dữ liệu liên kết.')
}
export async function parseBackup(file: File) {
  const zip = file.name.toLowerCase().endsWith('.zip')
    ? await (await import('jszip')).default.loadAsync(file, { checkCRC32: true })
    : null
  const raw = JSON.parse(
    zip ? ((await zip.file('life.json')?.async('string')) ?? 'null') : await file.text(),
  )
  if (raw?.schemaVersion !== 2) throw Error('Phiên bản không tương thích.')
  const data = {} as Backup
  for (const key of tables) {
    const rows = raw.data[key]
    if (!Array.isArray(rows)) throw Error('Thiếu bảng ' + key)
    const output = []
    for (const row of rows) {
      if (key === 'attachments') {
        const blob = await zip?.file('media/' + row.id)?.async('blob')
        if (!blob || blob.size > 100 * 1048576) throw Error('Tệp bị thiếu hoặc quá lớn.')
        row.file = blob.slice(0, blob.size, row.type)
        row.thumb = await thumbnail(row.file)
      }
      output.push(schemas[key].parse(row))
    }
    Object.assign(data, { [key]: output })
  }
  validate(data)
  return data
}
export function combine(current: Backup, incoming: Backup) {
  const data = {} as Backup
  for (const key of tables) {
    const identity = (item: Data[keyof Data]) =>
      key === 'dailyJournals'
        ? (item as Data['dailyJournals']).date
        : key === 'activityLogs'
          ? (item as Data['activityLogs']).date + (item as Data['activityLogs']).activity
          : item.id
    const byKey = new Map<string, Data[keyof Data]>()
    for (const row of [...current[key], ...incoming[key]]) {
      const old = byKey.get(identity(row))
      if (!old || row.updatedAt >= old.updatedAt) byKey.set(identity(row), row)
    }
    Object.assign(data, { [key]: Array.from(byKey.values()) })
  }
  validate(data)
  return data
}
export async function restore(data: Backup, replace: boolean) {
  validate(data)
  let before: Backup | undefined
  if (replace) {
    before = await snapshot()
    const remaining = await available()
    const backup = await bundle(before)
    if (remaining !== undefined && remaining < backup.size)
      throw Error('Không đủ dung lượng để sao lưu trước khi thay thế.')
    download(backup, 'life-before-' + local() + '-' + Date.now() + '.zip')
  }
  await db.transaction('rw', db.tables, async () => {
    const current = await snapshot()
    if (
      before &&
      tables.some(
        (k) =>
          current[k].length !== before![k].length ||
          current[k].some(
            (r, i) => r.id !== before![k][i].id || r.updatedAt !== before![k][i].updatedAt,
          ),
      )
    )
      throw Error('Dữ liệu vừa thay đổi, vui lòng thử lại.')
    const result = replace ? data : combine(current, data)
    for (const k of tables) {
      await db.table(k).clear()
      await db.table(k).bulkAdd(result[k])
    }
  })
}
function csvCell(value: unknown) {
  const s = String(value ?? '')
  return '"' + (/^[\s]*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'
}
export async function csv(activity: boolean) {
  const d = await snapshot(false)
  const rows = activity
    ? [
        ['Ngày', 'Hoạt động', 'Phút', 'Ghi chú'],
        ...d.activityLogs.map((l) => [
          l.date,
          d.activities.find((a) => a.id === l.activity)?.name,
          l.minutes,
          l.note,
        ]),
      ]
    : [
        ['Ngày', 'Loại', 'Số tiền', 'Ví', 'Ví nhận', 'Danh mục', 'Ghi chú'],
        ...d.transactions.map((t) => [
          t.date,
          t.type,
          t.amount,
          d.wallets.find((w) => w.id === t.wallet)?.name,
          d.wallets.find((w) => w.id === t.to)?.name,
          d.transactionCategories.find((c) => c.id === t.category)?.name,
          t.note,
        ]),
      ]
  return new Blob(['\ufeff' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
}
