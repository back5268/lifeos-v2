import Dexie, { type Table } from 'dexie'
import { useLiveQuery } from 'dexie-react-hooks'
import { colors, schemas, settingsId, type Settings, type Data } from './schema'
export const uid = () => crypto.randomUUID()
export function stamp(previous?: { id: string; createdAt: number }) {
  return {
    id: previous?.id ?? uid(),
    createdAt: previous?.createdAt ?? Date.now(),
    updatedAt: Date.now(),
  }
}
export const defaults: Settings = {
  ...stamp({ id: settingsId, createdAt: 0 }),
  id: settingsId,
  name: '',
  mode: 'Tự động',
  motion: true,
  theme: 'Kem',
  week: 1,
}
const groups = [
  ['Học tập', 'Tiếng Anh', 'Tiếng Nhật', 'Đọc sách'],
  ['Công việc', 'Lập trình', 'Tìm việc', 'Phỏng vấn', 'Làm việc'],
  ['Sức khỏe', 'Tập thể lực', 'Đạp xe', 'Chạy bộ', 'Đi bộ'],
  ['Đời sống', 'Chăm cây', 'Việc nhà', 'Nấu ăn'],
  ['Giải trí', 'YouTube', 'Facebook', 'TikTok', 'Xem phim', 'Chơi game'],
  ['Kết nối', 'Gia đình', 'Bạn bè', 'Du lịch'],
  ['Nghỉ ngơi', 'Ngủ', 'Nghỉ ngơi'],
]
const icons = [
  'Languages',
  'Languages',
  'BookOpen',
  'CodeXml',
  'Search',
  'MessagesSquare',
  'BriefcaseBusiness',
  'Dumbbell',
  'Bike',
  'Footprints',
  'Footprints',
  'Sprout',
  'House',
  'CookingPot',
  'Play',
  'MessageCircle',
  'Music',
  'Clapperboard',
  'Gamepad2',
  'Heart',
  'Users',
  'Plane',
  'Moon',
  'Coffee',
]
export const v1 = {
  settings: 'id',
  activityCategories: 'id',
  activities: 'id,category',
  activityLogs: 'id,&[date+activity],date,activity',
  dailyJournals: 'id,&date',
  attachments: 'id,date',
  wallets: 'id',
  transactionCategories: 'id',
  transactions: 'id,date,wallet,to,category',
  goals: 'id,due,state',
}
export const tables = Object.keys(schemas) as (keyof Data)[]
export async function seed(d: typeof db) {
  let n = 2,
    i = 0
  const fixed = () =>
    stamp({ id: '00000000-0000-4000-8000-' + String(n++).padStart(12, '0'), createdAt: Date.now() })
  await d.settings.add({ ...defaults, createdAt: Date.now(), updatedAt: Date.now() })
  for (const [k, [name, ...items]] of groups.entries()) {
    const group = { ...fixed(), name, icon: icons[i], color: colors[k] }
    await d.activityCategories.add(group)
    for (const item of items)
      await d.activities.add({
        ...fixed(),
        name: item,
        icon: icons[i],
        color: colors[k],
        category: group.id,
        archived: false,
        pinned: false,
        order: i++,
      })
  }
  await d.transactionCategories.bulkAdd(
    [
      'Ăn uống',
      'Đi lại',
      'Mua sắm',
      'Giải trí',
      'Học tập',
      'Gia đình',
      'Sức khỏe',
      'Du lịch',
      'Lương',
      'Thu nhập khác',
    ].map((name, j) => ({
      ...fixed(),
      name,
      icon: [
        'CookingPot',
        'Bike',
        'ShoppingBag',
        'Clapperboard',
        'BookOpen',
        'House',
        'Heart',
        'Plane',
        'BriefcaseBusiness',
        'Wallet',
      ][j],
      color: colors[j % 8],
    })),
  )
  await d.wallets.add({
    ...fixed(),
    name: 'Tiền mặt',
    kind: 'Tiền mặt',
    initial: 0,
    archived: false,
  })
}
export function database(name: string) {
  const d = new Dexie(name) as Dexie & { [K in keyof Data]: Table<Data[K], string> }
  d.version(1).stores(v1)
  d.version(2)
    .stores({ activities: 'id,category,order', goals: 'id,due,state,done' })
    .upgrade(async (t) => {
      let i = 0
      await t
        .table('activities')
        .toCollection()
        .modify((a) => {
          a.order ??= i++
          a.pinned ??= false
          a.archived ??= false
        })
    })
  d.on('populate', () => seed(d))
  return d
}
export const db = database('lifeos-v2')
export function useRows<K extends keyof Data>(key: K) {
  return useLiveQuery(() => (db[key] as Table<Data[K]>).toArray(), [key], [] as Data[K][])
}
export async function save<K extends keyof Data>(key: K, item: Data[K]) {
  const row = schemas[key].parse({ ...item, updatedAt: Date.now() })
  await db.table(key).put(row)
}
export function reset() {
  return db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) await t.clear()
    await seed(db)
  })
}

// Query only the requested local dates, inclusive on both ends.
export function useDated<K extends 'transactions' | 'activityLogs' | 'dailyJournals'>(
  key: K,
  start: string,
  end = start,
) {
  return useLiveQuery(
    () => (db[key] as Table<Data[K]>).where('date').between(start, end, true, true).toArray(),
    [key, start, end],
    [] as Data[K][],
  )
}
