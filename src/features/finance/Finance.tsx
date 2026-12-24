import { useState } from 'react'
import { Hero } from '../../components/Hero'
import { Period, usePeriod } from '../../components/Period'
import { Badge, Empty, Modal, Tabs } from '../../components/ui'
import { folded, money, setUI, showDate, useUI } from '../../app/state'
import { useRows } from '../../database/db'
import { types, type Tx, type Wallet } from '../../database/schema'
import { balance, inRange } from '../../services/analytics'
import { Library } from '../activities/Library'
import { FinanceReport } from '../overview/Reports'
import { TransactionForm, WalletForm } from './Editors'
export function Finance() {
  const wallets = useRows('wallets'),
    tx = useRows('transactions'),
    categories = useRows('transactionCategories')
  const [wallet, setWallet] = useState<Wallet | null>(),
    [edit, setEdit] = useState<Tx>(),
    [cats, setCategories] = useState(false),
    [type, setType] = useState('Tất cả'),
    [search, setSearch] = useState(''),
    [filter, setFilter] = useState(''),
    [show, setShow] = useState(false)
  const quick = useUI((s) => s.quick),
    { current } = usePeriod()
  const add = () => setUI({ quick: true }),
    name = (id?: string) => wallets.find((w) => w.id === id)?.name
  const rows = tx
    .filter(
      (t) =>
        inRange(t, current) &&
        (!filter || [t.wallet, t.to].includes(filter)) &&
        (type === 'Tất cả' || type === t.type),
    )
    .map((t) => ({ ...t, cat: categories.find((c) => c.id === t.category) }))
    .filter((t) =>
      folded([t.note, t.amount, t.cat?.name, name(t.wallet), name(t.to)].join(' ')).includes(
        folded(search),
      ),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
  return (
    <>
      <Hero index={2} add={add} />
      <div className="between">
        <h2>Ví của tôi</h2>
        <div className="flex gap-4">
          {wallets.some((w) => w.archived) && (
            <button className="link" onClick={() => setShow(!show)}>
              {show ? 'Ẩn' : 'Xem'} ví lưu trữ
            </button>
          )}
          <button className="link" onClick={() => setWallet(null)}>
            + Tạo ví
          </button>
        </div>
      </div>
      <div className="wallets">
        {wallets
          .filter((w) => show || !w.archived)
          .map((w) => (
            <button key={w.id} className="card stack" onClick={() => setWallet(w)}>
              <span className="heading">
                <Badge icon="Wallet" color="#59a98a" />
                {w.name}
                {w.archived ? ' · Lưu trữ' : ''}
              </span>
              <strong className="number text-xl">{money(balance(w, tx))}</strong>
            </button>
          ))}
      </div>
      <div className="between">
        <h2>Lịch sử thu chi</h2>
        <Period />
      </div>
      <div className="split items-start">
        <section className="card stack">
          <div className="between">
            <h3>Giao dịch</h3>
            <button className="link" onClick={() => setCategories(true)}>
              Danh mục
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="search"
              placeholder="Tìm giao dịch"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={filter} aria-label="Lọc ví" onChange={(e) => setFilter(e.target.value)}>
              <option value="">Tất cả ví</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
          <Tabs options={['Tất cả', ...types]} value={type} choose={setType} />
          <div>
            {!rows.length && <Empty action={add}>Thêm giao dịch</Empty>}
            {rows.map(({ cat, ...t }, i) => (
              <div key={t.id}>
                {rows[i - 1]?.date !== t.date && <small>{showDate(t.date)}</small>}
                <button className="row" onClick={() => setEdit(t)}>
                  <Badge item={cat} icon={cat ? undefined : 'Wallet'} />
                  <span className="grow">
                    {cat?.name ?? 'Chuyển'}
                    <small>
                      {name(t.wallet)}
                      {t.to && ' → ' + name(t.to)} {t.note && ' · ' + t.note}
                    </small>
                  </span>
                  <b className={t.type === 'Thu' ? 'positive' : ''}>
                    {t.type === 'Thu' ? '+ ' : t.type === 'Chi' ? '− ' : ''}
                    {money(t.amount)}
                  </b>
                </button>
              </div>
            ))}
          </div>
        </section>
        <FinanceReport />
      </div>
      {wallet !== undefined && (
        <WalletForm item={wallet ?? undefined} close={() => setWallet(undefined)} />
      )}
      {(edit || quick) && (
        <TransactionForm
          item={edit}
          close={() => {
            setUI({ quick: false })
            setEdit(undefined)
          }}
        />
      )}
      {cats && (
        <Modal title="Danh mục thu chi" close={() => setCategories(false)}>
          <Library finance />
        </Modal>
      )}
    </>
  )
}
