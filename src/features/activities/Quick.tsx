import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { duration, folded, notify, showDate } from '../../app/state'
import { db, useRows } from '../../database/db'
import type { Activity, Entry } from '../../database/schema'
import { logTime } from '../../services/activities'
import { Badge, Form, IconButton, Modal, Tabs } from '../../components/ui'
import { ItemForm } from './Library'
type Props = { date: string; close: () => void; edit?: Activity }
export function Quick({ date, close, edit }: Props) {
  const list = useRows('activities')
      .filter((a) => !a.archived)
      .sort((a, b) => a.order - b.order),
    groups = useRows('activityCategories'),
    entries = useLiveQuery(() => db.activityLogs.toArray()),
    logs = entries ?? []
  const [active, setActive] = useState(edit),
    [query, setQuery] = useState(''),
    [creating, setCreating] = useState(false)
  if (!entries)
    return (
      <Modal title="Hoạt động" close={close}>
        Đang tải…
      </Modal>
    )
  const counts = new Map<string, number>()
  for (const l of logs) counts.set(l.activity, (counts.get(l.activity) ?? 0) + 1)
  const recent = Array.from(
    new Set(logs.sort((a, b) => b.updatedAt - a.updatedAt).map((l) => l.activity)),
  )
  const frequent = list
    .filter((a) => a.pinned || recent.includes(a.id))
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) || (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0),
    )
  const sections: [string, (Activity | undefined)[]][] = [
    ['Thường dùng', frequent.slice(0, 6)],
    [
      'Gần đây',
      recent
        .map((id) => list.find((a) => a.id === id))
        .filter(Boolean)
        .slice(0, 4),
    ],
  ]
  if (active)
    return (
      <TimeForm
        date={date}
        close={close}
        edit={edit}
        item={active}
        back={() => setActive(undefined)}
        old={logs.find((l) => l.date === date && l.activity === active.id)}
      />
    )
  return (
    <Modal title="Thêm hoạt động" close={close}>
      <div className="stack">
        <small>{showDate(date)}</small>
        <input
          type="search"
          placeholder="Tìm hoạt động…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="link justify-start!" onClick={() => setCreating(true)}>
          <Plus size={17} />
          Tạo hoạt động mới
        </button>
        {[
          ...(query ? [] : sections),
          ...groups.map(
            (g) =>
              [
                g.name,
                list.filter((a) => a.category === g.id && folded(a.name).includes(folded(query))),
              ] as const,
          ),
        ].map(
          ([title, items], i) =>
            items.length > 0 && (
              <section key={i}>
                <b>{title}</b>
                <div className="choices">
                  {items.map(
                    (a) =>
                      a && (
                        <button key={a.id} onClick={() => setActive(a)}>
                          <Badge item={a} />
                          {a.name}
                        </button>
                      ),
                  )}
                </div>
              </section>
            ),
        )}
      </div>
      {creating && (
        <ItemForm kind="activities" close={() => setCreating(false)} created={setActive} />
      )}
    </Modal>
  )
}
function TimeForm({
  item,
  date,
  close,
  old,
  edit,
  back,
}: Props & { item: Activity; old?: Entry; back: () => void }) {
  const [minutes, setMinutes] = useState(edit && old ? old.minutes : 30),
    [note, setNote] = useState(old?.note ?? ''),
    [mode, setMode] = useState(edit ? 'Điều chỉnh tổng' : 'Cộng thêm')
  const add = mode === 'Cộng thêm' && !!old
  return (
    <Modal title={item.name} close={close}>
      <Form
        label="Lưu hoạt động"
        remove={
          edit && old
            ? async () => {
                await db.activityLogs.delete(old.id)
                close()
              }
            : undefined
        }
        submit={async () => {
          if (minutes < 1) return notify('Hãy nhập ít nhất 1 phút')
          if (await logTime(date, item.id, minutes, add, note)) {
            close()
            notify('Đã lưu hoạt động')
          }
        }}
      >
        <div className="between">
          <span>{showDate(date)}</span>
          {!edit && (
            <button type="button" className="link" onClick={back}>
              Chọn lại
            </button>
          )}
        </div>
        {old && (
          <>
            <p>Đã ghi {duration(old.minutes)}</p>
            <Tabs
              options={['Cộng thêm', 'Điều chỉnh tổng']}
              value={mode}
              choose={(s) => {
                setMode(s)
                setMinutes(s === 'Cộng thêm' ? 30 : old.minutes)
              }}
            />
          </>
        )}
        <div className="flex items-end gap-3">
          <IconButton
            label="Giảm 15 phút"
            icon={Minus}
            onClick={() => setMinutes(Math.max(1, minutes - 15))}
          />
          <label>
            Giờ
            <input
              type="number"
              min={0}
              required
              value={Math.floor(minutes / 60)}
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                setMinutes(Math.max(0, Math.trunc(+e.target.value)) * 60 + (minutes % 60))
              }
            />
          </label>
          <label>
            Phút
            <input
              type="number"
              min={0}
              required
              value={minutes % 60}
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                setMinutes(Math.floor(minutes / 60) * 60 + Math.max(0, Math.trunc(+e.target.value)))
              }
            />
          </label>
          <IconButton icon={Plus} label="Tăng 15 phút" onClick={() => setMinutes(minutes + 15)} />
        </div>
        <input
          aria-label="Thời lượng"
          type="range"
          min={1}
          max={Math.max(720, minutes)}
          value={minutes}
          onChange={(e) => setMinutes(+e.target.value)}
        />
        <div className="flex gap-1 flex-wrap">
          {[15, 30, 60, 120, 240, 360].map((n) => (
            <button
              type="button"
              className={'soft grow ' + (n === minutes ? 'selected' : '')}
              key={n}
              onClick={() => setMinutes(n)}
            >
              {n < 60 ? n + 'm' : n / 60 + 'h'}
            </button>
          ))}
        </div>
        <b>Tổng thời lượng · {duration(minutes + (add ? old.minutes : 0))}</b>
        <label>
          Ghi chú
          <textarea value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
      </Form>
    </Modal>
  )
}
