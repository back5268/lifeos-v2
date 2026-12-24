import { useEffect, useState } from 'react'
import { ChevronRight, Download, Upload } from 'lucide-react'
import { modes, type Backup, type Settings } from '../../database/schema'
import { reset, save, tables } from '../../database/db'
import { local, notify } from '../../app/state'
import { Form, Modal } from '../../components/ui'
import { Library } from '../activities/Library'
import { available, mb } from '../../services/storage'
import { bundle, csv, download, parseBackup, restore, snapshot } from '../../services/backup'
const names = [
  'Cài đặt',
  'Nhóm',
  'Hoạt động',
  'Lượt ghi',
  'Nhật ký',
  'Tệp',
  'Ví',
  'Danh mục',
  'Giao dịch',
  'Mục tiêu',
]
function Portability({ close }: { close: () => void }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [data, setData] = useState<Backup>(),
    [free, setFree] = useState('Đang kiểm tra…'),
    [replace, setReplace] = useState(false),
    [clear, setClear] = useState(false),
    [word, setWord] = useState('')
  useEffect(() => {
    available()
      .then((n) => setFree(n === undefined ? 'Không xác định' : mb(n)))
      .catch(() => setFree('Không xác định'))
  }, [])
  async function run(fn: () => Promise<void>) {
    setError('')
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setError(
        e instanceof Error && e.message.length < 120
          ? e.message
          : 'Không thể xử lý. Kiểm tra định dạng, dữ liệu và dung lượng trống.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="stack">
      <h3>Dữ liệu & sao lưu</h3>
      <p>
        Dữ liệu hiện được lưu trên trình duyệt và thiết bị này. Hãy sao lưu định kỳ để tránh mất dữ
        liệu.
      </p>
      <b>Dung lượng còn lại · {free}</b>
      <fieldset disabled={busy}>
        {[
          'ZIP đầy đủ, bao gồm ảnh và video',
          'JSON không kèm tệp',
          'CSV hoạt động',
          'CSV giao dịch',
        ].map((s, i) => (
          <button
            className="row"
            key={s}
            onClick={() =>
              run(async () => {
                const media = i === 0
                const blob = i < 2 ? await bundle(await snapshot(media), media) : await csv(i === 2)
                download(
                  blob,
                  'life-' + local() + ['.zip', '.json', '-activities.csv', '-finance.csv'][i],
                )
              })
            }
          >
            <Download size={17} />
            {s}
          </button>
        ))}
        <label className="row">
          <Upload size={18} />
          Nhập hoặc khôi phục (ZIP, JSON)
          <input
            type="file"
            className="sr-only"
            accept=".zip,.json"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file)
                void run(async () => {
                  setData(undefined)
                  setReplace(false)
                  setData(await parseBackup(file))
                })
            }}
          />
        </label>
        {data && (
          <div className="stack py-4">
            <h3>Xem trước bản sao</h3>
            <div className="grid grid-cols-2 gap-2">
              {tables.map((t, i) => (
                <span key={t}>
                  {names[i]} · {data[t].length}
                </span>
              ))}
            </div>
            <select
              aria-label="Chế độ nhập"
              value={+replace}
              onChange={(e) => setReplace(!!+e.target.value)}
            >
              <option value="0">Hợp nhất</option>
              <option value="1">Thay thế</option>
            </select>
            <p>
              {replace
                ? 'Toàn bộ dữ liệu sẽ được thay thế, kể cả tệp. Ứng dụng tải xuống bản ZIP hiện tại trước khi ghi.'
                : 'Giữ bản mới cập nhật hơn khi trùng ID, ngày nhật ký hoặc hoạt động cùng ngày.'}
            </p>
            <button
              className="btn primary"
              onClick={() =>
                run(async () => {
                  if (replace && !confirm('Xác nhận thay thế toàn bộ dữ liệu?')) return
                  await restore(data, replace)
                  close()
                  notify('Đã khôi phục dữ liệu')
                })
              }
            >
              Xác nhận nhập
            </button>
          </div>
        )}
      </fieldset>
      {busy && <p>Đang xử lý…</p>}
      {error && (
        <p className="danger" role="alert">
          {error}
        </p>
      )}
      <button className="link" disabled={busy} onClick={() => setClear(!clear)}>
        Đặt lại dữ liệu
      </button>
      {clear && (
        <>
          <label>
            Nhập XÓA để xóa vĩnh viễn tất cả dữ liệu trên trình duyệt này
            <input value={word} onChange={(e) => setWord(e.target.value)} />
          </label>
          <button
            className="btn danger"
            disabled={busy || word !== 'XÓA'}
            onClick={() =>
              run(async () => {
                if (confirm('Không thể hoàn tác. Xóa tất cả?')) {
                  await reset()
                  close()
                  notify('Đã đặt lại')
                }
              })
            }
          >
            Xóa tất cả
          </button>
        </>
      )}
    </div>
  )
}
export function Preferences({ close, prefs }: { close: () => void; prefs: Settings }) {
  const [s, setSettings] = useState(prefs),
    [lib, setLibrary] = useState('')
  function patch(changes: Partial<Settings>) {
    setSettings({ ...s, ...changes })
  }
  return (
    <Modal title="Cài đặt" close={close}>
      <div className="stack">
        <Form
          label="Lưu cài đặt"
          submit={async () => {
            await save('settings', s)
            close()
            notify('Đã lưu cài đặt')
          }}
        >
          <label>
            Tên hiển thị
            <input
              maxLength={36}
              placeholder="Tên của bạn"
              value={s.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </label>
          <label>
            Giao diện
            <select
              value={s.theme}
              onChange={(e) => patch({ theme: e.target.value as Settings['theme'] })}
            >
              {['Kem', 'Hồng đào', 'Xanh lá', 'Tối'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Phong cảnh
            <select
              value={s.mode}
              onChange={(e) => patch({ mode: e.target.value as Settings['mode'] })}
            >
              {modes.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Bắt đầu tuần
            <select value={s.week} onChange={(e) => patch({ week: +e.target.value as 0 | 1 })}>
              <option value="1">Thứ Hai</option>
              <option value="0">Chủ nhật</option>
            </select>
          </label>
          <label className="flex!">
            <input
              type="checkbox"
              checked={s.motion}
              onChange={(e) => patch({ motion: e.target.checked })}
            />
            Bật chuyển động
          </label>
        </Form>
        <div>
          {['Thư viện hoạt động', 'Danh mục thu chi'].map((v) => (
            <button key={v} className="row justify-between" onClick={() => setLibrary(v)}>
              {v}
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
        <Portability close={close} />
        {lib && (
          <Modal title={lib} close={() => setLibrary('')}>
            <Library finance={lib === 'Danh mục thu chi'} />
          </Modal>
        )}
      </div>
    </Modal>
  )
}
