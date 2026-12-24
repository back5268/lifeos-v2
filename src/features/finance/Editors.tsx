import { useState } from 'react'
import { db, save, stamp, useRows } from '../../database/db'
import { types, type Wallet, type Tx } from '../../database/schema'
import { local, money, notify } from '../../app/state'
import { Form, Modal, Tabs } from '../../components/ui'
type Props<T> = { item?: T; close: () => void }
function Amount({
  amount,
  set,
  initial = false,
}: {
  amount: number
  set: (v: number) => void
  initial?: boolean
}) {
  return (
    <>
      <label>
        {initial ? 'Số dư ban đầu' : 'Số tiền'} (VND)
        <input
          required={!initial}
          inputMode="numeric"
          placeholder="0"
          value={amount ? amount.toLocaleString('vi-VN') : ''}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/\D/g, ''))
            if (Number.isSafeInteger(n)) set(n)
          }}
        />
      </label>
      <div className="flex gap-2 flex-wrap">
        {[10000, 50000, 100000, 500000].map((n) => (
          <button type="button" className="soft" key={n} onClick={() => set(amount + n)}>
            +{n / 1000}k
          </button>
        ))}
      </div>
    </>
  )
}
export function WalletForm({ item, close }: Props<Wallet>) {
  const [name, setName] = useState(item?.name ?? ''),
    [kind, setKind] = useState(item?.kind ?? 'Tiền mặt'),
    [initial, setInitial] = useState(item?.initial ?? 0),
    [archived, setArchived] = useState(item?.archived ?? false)
  return (
    <Modal title={item ? 'Sửa ví' : 'Tạo ví'} close={close}>
      <Form
        submit={async () => {
          await save('wallets', { ...stamp(item), name, kind, initial, archived })
          close()
        }}
      >
        <label>
          Tên ví
          <input
            autoFocus
            maxLength={100}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Loại ví
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {['Tiền mặt', 'Ngân hàng', 'Ví điện tử', 'Tùy chỉnh'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <Amount amount={initial} set={setInitial} initial />
        {item && (
          <label className="flex!">
            <input
              type="checkbox"
              checked={archived}
              onChange={(e) => setArchived(e.target.checked)}
            />
            Lưu trữ ví
          </label>
        )}
      </Form>
    </Modal>
  )
}
export function TransactionForm({ item, close }: Props<Tx>) {
  const wallets = useRows('wallets').filter(
      (w) => !w.archived || w.id === item?.wallet || w.id === item?.to,
    ),
    cats = useRows('transactionCategories')
  const [type, setType] = useState<Tx['type']>(item?.type ?? 'Chi'),
    [amount, setAmount] = useState(item?.amount ?? 0),
    [category, setCategory] = useState(item?.category ?? ''),
    [date, setDate] = useState(item?.date ?? local()),
    [note, setNote] = useState(item?.note ?? ''),
    [from, setFrom] = useState(item?.wallet ?? ''),
    [target, setTarget] = useState(item?.to ?? ''),
    [creating, setCreating] = useState(false)
  const transfer = type === 'Chuyển',
    wallet = from || wallets[0]?.id,
    others = wallets.filter((w) => w.id !== wallet)
  const dest = target && target !== wallet ? target : others[0]?.id
  return (
    <Modal title={item ? 'Sửa giao dịch' : 'Thêm giao dịch'} close={close}>
      <Form
        label="Lưu giao dịch"
        remove={
          item
            ? async () => {
                await db.transactions.delete(item.id)
                close()
              }
            : undefined
        }
        submit={async () => {
          if (!wallet || (transfer && !dest)) return notify('Hãy tạo thêm ví để giao dịch.')
          if (!amount) return notify('Số tiền phải lớn hơn 0.')
          await save('transactions', {
            ...stamp(item),
            type,
            amount,
            date,
            note,
            wallet,
            to: transfer ? dest : undefined,
            category: transfer
              ? undefined
              : category || cats[type === 'Thu' ? 8 : 0]?.id || cats[0].id,
          })
          close()
          notify('Đã lưu ' + money(amount))
        }}
      >
        <Tabs
          options={types}
          value={type}
          choose={(t) => {
            setType(t as Tx['type'])
            setCategory('')
          }}
        />
        <Amount amount={amount} set={setAmount} />
        <label>
          Ví
          <select required value={wallet ?? ''} onChange={(e) => setFrom(e.target.value)}>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </label>
        {transfer ? (
          <label>
            Ví nhận
            <select required value={dest ?? ''} onChange={(e) => setTarget(e.target.value)}>
              {others.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Danh mục
            <select
              required
              value={category || cats[type === 'Thu' ? 8 : 0]?.id || cats[0]?.id || ''}
              onChange={(e) => setCategory(e.target.value)}
            >
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="link" onClick={() => setCreating(true)}>
          + Tạo ví mới
        </button>
        <label>
          Ngày giao dịch
          <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Ghi chú
          <input value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
      </Form>
      {creating && <WalletForm close={() => setCreating(false)} />}
    </Modal>
  )
}
