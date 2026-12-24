import { useState } from 'react'
import { Archive, ArchiveRestore, ArrowUp, ArrowDown, Pin, PinOff, Plus } from 'lucide-react'
import { db, save, stamp, useRows } from '../../database/db'
import { colors, type Activity, type Category } from '../../database/schema'
import { folded } from '../../app/state'
import { Badge, Form, IconPicker, IconButton, Modal, Empty, Tabs } from '../../components/ui'
type Kind = 'activities' | 'activityCategories' | 'transactionCategories'
export function ItemForm({
  kind,
  old,
  close,
  created,
}: {
  kind: Kind
  old?: Category | Activity
  close: () => void
  created?: (a: Activity) => void
}) {
  const groups = useRows('activityCategories')
  const [name, setName] = useState(old?.name ?? ''),
    [icon, setIcon] = useState(old?.icon ?? 'Star'),
    [color, setColor] = useState(old?.color ?? colors[0]),
    [category, setCategory] = useState(old && 'category' in old ? old.category : '')
  const activity = kind === 'activities'
  return (
    <Modal
      close={close}
      title={
        (old ? 'Sửa ' : 'Tạo ') +
        (activity ? 'hoạt động' : kind === 'activityCategories' ? 'nhóm' : 'danh mục')
      }
    >
      <Form
        submit={async () => {
          const item = { ...stamp(old), name: name.trim(), icon, color }
          if (activity) {
            const a = {
              order: Date.now(),
              pinned: false,
              archived: false,
              ...old,
              ...item,
              category: category || groups[0].id,
            }
            await save('activities', a)
            created?.(a)
          } else await save(kind, item)
          close()
        }}
      >
        <label>
          Tên
          <input
            autoFocus
            required
            maxLength={100}
            pattern=".*\S.*"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {activity && (
          <label>
            Nhóm
            <select
              value={category || groups[0]?.id || ''}
              onChange={(e) => setCategory(e.target.value)}
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="heading">
          <Badge icon={icon} color={color} />
          Biểu tượng và màu sắc
        </div>
        <IconPicker icon={icon} onIcon={setIcon} color={color} onColor={setColor} />
      </Form>
    </Modal>
  )
}
export function Library({ finance = false }: { finance?: boolean }) {
  const [view, setView] = useState(finance ? 'Danh mục' : 'Hoạt động'),
    [search, setSearch] = useState(''),
    [item, setItem] = useState<Category | null>()
  const all = useRows('activities').sort((a, b) => a.order - b.order),
    groups = useRows('activityCategories'),
    cats = useRows('transactionCategories')
  const kind = finance
    ? 'transactionCategories'
    : view === 'Nhóm'
      ? 'activityCategories'
      : 'activities'
  const rows = finance
    ? cats
    : kind === 'activities'
      ? all.filter((a) => a.archived === (view === 'Lưu trữ'))
      : groups
  async function move(a: Activity, n: number) {
    const b = rows[rows.indexOf(a) + n] as Activity
    await db.transaction('rw', db.activities, async () => {
      await save('activities', { ...a, order: b.order })
      await save('activities', { ...b, order: a.order })
    })
  }
  return (
    <div className="stack">
      {!finance && (
        <Tabs options={['Hoạt động', 'Nhóm', 'Lưu trữ']} value={view} choose={setView} />
      )}
      <div className="flex gap-2">
        <input
          type="search"
          placeholder="Tìm kiếm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn primary shrink-0" onClick={() => setItem(null)}>
          <Plus size={17} />
          Tạo mới
        </button>
      </div>
      <div>
        {rows.length === 0 && <Empty>Chưa có dữ liệu</Empty>}
        {rows.map((r, i) => {
          const a = 'category' in r ? (r as Activity) : null
          if (!folded(r.name).includes(folded(search))) return null
          return (
            <div key={r.id} className="row flex-wrap">
              <button className="heading grow text-left" onClick={() => setItem(r)}>
                <Badge item={r} />
                <span>
                  {r.name}
                  <small>{groups.find((g) => g.id === a?.category)?.name}</small>
                </span>
              </button>
              {a && (
                <div className="flex">
                  {!a.archived && (
                    <>
                      <IconButton
                        label="Lên"
                        icon={ArrowUp}
                        disabled={!i}
                        onClick={() => move(a, -1)}
                      />
                      <IconButton
                        label="Xuống"
                        icon={ArrowDown}
                        disabled={i === rows.length - 1}
                        onClick={() => move(a, 1)}
                      />
                      <IconButton
                        label={a.pinned ? 'Bỏ ghim' : 'Ghim'}
                        icon={a.pinned ? PinOff : Pin}
                        onClick={() => save('activities', { ...a, pinned: !a.pinned })}
                      />
                    </>
                  )}
                  <IconButton
                    label={a.archived ? 'Khôi phục' : 'Lưu trữ'}
                    icon={a.archived ? ArchiveRestore : Archive}
                    onClick={() => save('activities', { ...a, archived: !a.archived })}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
      {item !== undefined && (
        <ItemForm kind={kind} old={item ?? undefined} close={() => setItem(undefined)} />
      )}
    </div>
  )
}
