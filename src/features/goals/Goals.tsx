import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Hero } from '../../components/Hero'
import { Badge, Empty, Form, IconPicker, Modal, Tabs } from '../../components/ui'
import { local, setUI, showDate, useUI } from '../../app/state'
import { db, save, stamp, useRows } from '../../database/db'
import { colors, states, type Goal } from '../../database/schema'
import { Calendar } from '../overview/Calendar'
export function GoalForm({ item, date, close }: { item?: Goal; date?: string; close: () => void }) {
  const { register, watch, setValue, getValues } = useForm<Goal>({
    defaultValues: item ?? { icon: 'Flag', state: states[0], due: date },
  })
  const done = watch('state') === 'Hoàn thành'
  return (
    <Modal title={item ? 'Sửa mục tiêu' : 'Thêm mục tiêu'} close={close}>
      <Form
        label="Lưu mục tiêu"
        remove={
          item
            ? async () => {
                await db.goals.delete(item.id)
                close()
              }
            : undefined
        }
        submit={async () => {
          const g = getValues()
          await save('goals', {
            ...g,
            ...stamp(item),
            due: g.due || undefined,
            done: done ? g.done || local() : undefined,
          })
          close()
        }}
      >
        <label>
          Tên mục tiêu
          <input autoFocus required pattern=".*\S.*" maxLength={100} {...register('name')} />
        </label>
        <label>
          Mô tả
          <input {...register('description')} />
        </label>
        <label>
          Trạng thái
          <select {...register('state')}>
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Ngày dự kiến (tùy chọn)
          <input type="date" {...register('due')} />
        </label>
        {done && (
          <label>
            Ngày hoàn thành
            <input
              type="date"
              defaultValue={item?.done || local()}
              required
              {...register('done')}
            />
          </label>
        )}
        <label>
          Ghi chú
          <textarea {...register('note')} />
        </label>
        <details>
          <summary className="cursor-pointer">Chọn biểu tượng</summary>
          <IconPicker icon={watch('icon')} onIcon={(s) => setValue('icon', s)} />
        </details>
      </Form>
    </Modal>
  )
}
export function Goals() {
  const goals = useRows('goals').sort((a, b) => b.updatedAt - a.updatedAt),
    [view, setView] = useState('Danh sách'),
    [edit, setEdit] = useState<Goal>()
  const quick = useUI((s) => s.quick),
    add = () => setUI({ quick: true })
  const list = view === 'Danh sách' ? goals : goals.filter((g) => !g.due && !g.done)
  return (
    <>
      <Hero index={3} add={add} />
      <div className="between">
        <h2>Hành trình của tôi</h2>
        <Tabs options={['Danh sách', 'Lịch']} value={view} choose={setView} />
      </div>
      {view === 'Lịch' && (
        <>
          <Calendar goalsOnly />
          {list.length > 0 && <h3>Chưa chọn ngày</h3>}
        </>
      )}
      {!goals.length && view === 'Danh sách' && (
        <section className="card">
          <Empty action={add}>Ghi lại mục tiêu đầu tiên</Empty>
        </section>
      )}
      <div className="wallets">
        {list.map((g) => (
          <button className="card stack text-left" key={g.id} onClick={() => setEdit(g)}>
            <div className="between">
              <Badge icon={g.icon} color={colors[states.indexOf(g.state)]} />
              <small>{g.state}</small>
            </div>
            <h3>{g.name}</h3>
            {g.description && <p>{g.description}</p>}
            {(g.done || g.due) && (
              <small>
                {g.done ? 'Hoàn thành' : 'Dự kiến'} · {showDate(g.done || g.due!)}
              </small>
            )}
          </button>
        ))}
      </div>
      {(quick || edit) && (
        <GoalForm
          item={edit}
          close={() => {
            setEdit(undefined)
            setUI({ quick: false })
          }}
        />
      )}
    </>
  )
}
