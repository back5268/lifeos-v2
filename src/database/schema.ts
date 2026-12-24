import { z } from 'zod'
const id = z.uuid(),
  date = z.iso.date(),
  name = z.string().trim().min(1).max(100)
const base = z.object({ id, createdAt: z.number(), updatedAt: z.number() })
const category = base.extend({ name, icon: z.string(), color: z.string().regex(/^#[0-9a-f]{6}$/i) })
export const modes = ['Tự động', 'Bình minh', 'Ban ngày', 'Hoàng hôn', 'Ban đêm'] as const
export const states = ['Dự định', 'Đang thực hiện', 'Hoàn thành', 'Tạm hoãn'] as const
export const types = ['Chi', 'Thu', 'Chuyển'] as const
export const settingsId = '00000000-0000-4000-8000-000000000001'
export const schemas = {
  settings: base.extend({
    id: z.literal(settingsId),
    name: z.string().max(36),
    mode: z.enum(modes),
    theme: z.enum(['Kem', 'Hồng đào', 'Xanh lá', 'Tối']),
    motion: z.boolean(),
    week: z.union([z.literal(0), z.literal(1)]),
  }),
  activityCategories: category,
  activities: category.extend({
    category: id,
    archived: z.boolean(),
    pinned: z.boolean(),
    order: z.number(),
  }),
  activityLogs: base.extend({ date, activity: id, minutes: z.int().min(1), note: z.string() }),
  dailyJournals: base.extend({ date, note: z.string(), mood: z.string() }),
  attachments: base.extend({
    date,
    name: z.string(),
    type: z.string().regex(/^(image|video)\//),
    file: z.instanceof(Blob),
    thumb: z.instanceof(Blob).optional(),
  }),
  wallets: base.extend({ name, kind: z.string(), initial: z.int(), archived: z.boolean() }),
  transactionCategories: category,
  transactions: base
    .extend({
      date,
      amount: z.int().positive(),
      type: z.enum(types),
      wallet: id,
      to: id.optional(),
      category: id.optional(),
      note: z.string(),
    })
    .refine((t) =>
      t.type === 'Chuyển' ? !!t.to && t.to !== t.wallet && !t.category : !!t.category && !t.to,
    ),
  goals: base
    .extend({
      name,
      icon: z.string(),
      description: z.string(),
      note: z.string(),
      due: date.optional(),
      done: date.optional(),
      state: z.enum(states),
    })
    .refine((g) => (g.state === 'Hoàn thành') === !!g.done),
}
export type Data = { [K in keyof typeof schemas]: z.infer<(typeof schemas)[K]> }
export type Backup = { [K in keyof Data]: Data[K][] }
export type Category = Data['activityCategories']
export type Entry = Data['activityLogs']
export type Tx = Data['transactions']
export type Goal = Data['goals']
export type Wallet = Data['wallets']
export type Settings = Data['settings']
export type Activity = Data['activities']
export const colors = [
  '#e98567',
  '#69a58c',
  '#719cbd',
  '#e8ad53',
  '#a08bc2',
  '#cd7891',
  '#418998',
  '#65749e',
]
