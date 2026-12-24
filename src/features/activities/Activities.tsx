import { useState } from 'react'
import { LibraryBig, Pencil } from 'lucide-react'
import { Hero } from '../../components/Hero'
import { Badge, DayPicker, Empty, IconButton, Modal } from '../../components/ui'
import { useUI, setUI, duration } from '../../app/state'
import { useRows, useDated } from '../../database/db'
import type { Activity, Entry } from '../../database/schema'
import { Quick } from './Quick'
import { Journal } from './Journal'
import { Library } from './Library'
import { total, logTime } from '../../services/activities'
function LogRow({
  row,
  item,
  edit,
  group,
}: {
  group?: string
  row: Entry
  item: Activity
  edit: () => void
}) {
  const [m, setMinutes] = useState<number>()
  async function commit() {
    if (m !== undefined) {
      await logTime(row.date, item.id, m, false)
      setMinutes(undefined)
    }
  }

  return (
    <div className="row">
      <Badge item={item} />
      <div className="grow">
        <button className="text-left" onClick={edit}>
          {item.name}
        </button>
        <small>
          {group} {row.note && ' · ' + row.note}
        </small>
        <input
          aria-label={'Thời lượng ' + item.name}
          style={{ accentColor: item.color }}
          type="range"
          min={1}
          max={Math.max(row.minutes, 720)}
          value={m ?? row.minutes}
          onChange={(e) => setMinutes(+e.target.value)}
          onPointerUp={commit}
          onKeyUp={commit}
          onBlur={commit}
        />
      </div>
      <b>{duration(m ?? row.minutes)}</b>
      <IconButton icon={Pencil} label={'Sửa ' + item.name} onClick={edit} />
    </div>
  )
}
export function Activities() {
  const { day } = useUI(),
    list = useRows('activities'),
    logs = useDated('activityLogs', day),
    groups = useRows('activityCategories')
  const [library, setLibrary] = useState(false),
    [edit, setEdit] = useState<Activity>()
  const add = () => setUI({ quick: true })
  return (
    <>
      <Hero index={1} add={add} />
      <div className="between">
        <DayPicker />
        <button className="btn" onClick={() => setLibrary(true)}>
          <LibraryBig size={18} />
          Thư viện hoạt động
        </button>
      </div>
      <div className="split items-start">
        <section className="card stack">
          <div className="between">
            <h3>Hoạt động trong ngày</h3>
            <b>{duration(total(logs))}</b>
          </div>
          {!logs.length && <Empty action={add}>Ghi nhận hoạt động đầu tiên</Empty>}
          {logs.map((row) => {
            const item = list.find((a) => a.id === row.activity)
            return (
              item && (
                <LogRow
                  group={groups.find((g) => g.id === item.category)?.name}
                  key={row.id}
                  row={row}
                  item={item}
                  edit={() => setEdit(item)}
                />
              )
            )
          })}
        </section>
        <Journal key={day} date={day} />
      </div>
      {library && (
        <Modal title="Thư viện hoạt động" close={() => setLibrary(false)}>
          <Library />
        </Modal>
      )}
      {edit && <Quick date={day} close={() => setEdit(undefined)} edit={edit} />}
    </>
  )
}
