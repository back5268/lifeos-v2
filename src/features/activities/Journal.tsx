import { useState, useEffect, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ImagePlus, X } from 'lucide-react'
import { db } from '../../database/db'
import { showDate } from '../../app/state'
import { available, mb, upload, writeNote } from '../../services/storage'
import { IconButton, Modal } from '../../components/ui'
import type { Data } from '../../database/schema'
function Preview({ a, full = false }: { a: Data['attachments']; full?: boolean }) {
  const blob = full ? a.file : (a.thumb ?? a.file),
    [url, setUrl] = useState('')
  useEffect(() => {
    const src = URL.createObjectURL(blob)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [blob])
  return a.type.startsWith('video') ? (
    <video playsInline controls={full} preload="metadata" src={url} />
  ) : (
    <img alt={a.name} src={url} />
  )
}
export function Media({ date, edit = false }: { date: string; edit?: boolean }) {
  const items = useLiveQuery(() => db.attachments.where({ date }).toArray(), [date], [])
  const [active, setActive] = useState<Data['attachments']>(),
    [info, setInfo] = useState(''),
    [busy, setBusy] = useState(false)
  useEffect(() => {
    if (edit)
      available()
        .then((n) => setInfo(n === undefined ? '' : 'Còn khoảng ' + mb(n)))
        .catch(() => setInfo(''))
  }, [edit, items.length])
  return (
    <>
      <div className="media">
        {items.map((a) => (
          <div key={a.id}>
            <button aria-label={'Xem ' + a.name} onClick={() => setActive(a)}>
              <Preview a={a} />
              {a.type.startsWith('video') && <span>Video</span>}
            </button>
            {edit && (
              <IconButton
                icon={X}
                label="Xóa tệp"
                onClick={() => {
                  if (confirm('Xóa tệp này?')) void db.attachments.delete(a.id)
                }}
              />
            )}
          </div>
        ))}
      </div>
      {edit && (
        <>
          <label className="soft w-fit">
            <ImagePlus size={18} />
            {busy ? 'Đang lưu…' : 'Thêm ảnh hoặc video'}
            <input
              type="file"
              className="sr-only"
              multiple
              accept="image/*,video/*"
              disabled={busy}
              onChange={async (e) => {
                const files = Array.from(e.target.files ?? [])
                e.target.value = ''
                setBusy(true)
                try {
                  await upload(files, date)
                } catch (err) {
                  setInfo(
                    err instanceof Error
                      ? err.message
                      : 'Không lưu được tệp. Hãy kiểm tra dung lượng.',
                  )
                } finally {
                  setBusy(false)
                }
              }}
            />
          </label>
          <small role="status">Giữ tệp gốc · Tối đa 100 MB/tệp. {info}</small>
        </>
      )}
      {active && (
        <Modal title="Kỷ niệm" close={() => setActive(undefined)}>
          <div className="full">
            <Preview a={active} full />
          </div>
        </Modal>
      )}
    </>
  )
}
export function Journal({ date }: { date: string }) {
  const data = useLiveQuery(async () => (await db.dailyJournals.get({ date })) ?? null, [date])
  const [draft, setDraft] = useState<{ note: string; mood: string }>(),
    [status, setStatus] = useState(''),
    seq = useRef(0)
  const { note, mood } = draft ?? data ?? { note: '', mood: '' }
  useEffect(() => {
    if (
      draft &&
      status === 'Đã lưu' &&
      (draft.note.trim() ? draft.note : '') === (data?.note ?? '') &&
      draft.mood === (data?.mood ?? '')
    )
      setDraft(undefined)
  }, [status, data, draft])
  async function change(text: string, feel: string) {
    setDraft({ note: text, mood: feel })
    setStatus('Đang lưu…')
    const n = ++seq.current
    try {
      await writeNote(date, text, feel)
      if (seq.current === n) setStatus('Đã lưu')
    } catch {
      setStatus('Chưa lưu được. Kiểm tra dung lượng và thử lại.')
    }
  }
  return (
    <section className="card stack">
      <div className="between">
        <h3>Nhật ký · {showDate(date)}</h3>
        <small role="status">{status || (data ? 'Đã lưu' : 'Tự động lưu')}</small>
      </div>
      <textarea
        disabled={data === undefined}
        aria-label="Nhật ký"
        rows={5}
        placeholder="Hôm nay có điều gì đáng nhớ?"
        value={note}
        onChange={(e) => change(e.target.value, mood)}
      />
      <div className="flex gap-2 flex-wrap">
        {['Vui vẻ', 'Bình yên', 'Biết ơn', 'Mệt mỏi', 'Buồn'].map((m) => (
          <button
            key={m}
            disabled={data === undefined}
            className={'soft ' + (m === mood ? 'selected' : '')}
            aria-pressed={m === mood}
            onClick={() => change(note, m === mood ? '' : m)}
          >
            {m}
          </button>
        ))}
      </div>
      <Media date={date} edit />
    </section>
  )
}
