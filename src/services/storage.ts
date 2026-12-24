import { db, stamp } from '../database/db'
export const mb = (bytes: number) =>
  (bytes / 1048576).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' MB'
export async function available() {
  const storage = await navigator.storage?.estimate?.()
  if (storage?.quota) return storage.quota - (storage.usage ?? 0)
}
export async function thumbnail(file: Blob) {
  if (!file.type.startsWith('image/')) return
  try {
    const img = await createImageBitmap(file)
    const canvas = document.createElement('canvas'),
      scale = Math.min(1, 360 / Math.max(img.width, img.height))
    canvas.width = img.width * scale
    canvas.height = img.height * scale
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    img.close()
    return await new Promise<Blob | undefined>((resolve) =>
      canvas.toBlob((b) => resolve(b ?? undefined), 'image/webp', 0.82),
    )
  } catch {
    return
  }
}
export async function upload(files: File[], date: string) {
  if (files.some((f) => !f.type.match(/^(video|image)\//) || f.size > 100 * 1048576))
    throw Error('Chỉ nhận ảnh và video tối đa 100 MB mỗi tệp.')
  if (files.reduce((sum, f) => sum + f.size, 0) > ((await available()) ?? Infinity))
    throw Error('Không đủ dung lượng trên thiết bị.')
  const batch: import('../database/schema').Data['attachments'][] = []
  for (const file of files)
    batch.push({
      ...stamp(),
      file,
      thumb: await thumbnail(file),
      name: file.name,
      date,
      type: file.type,
    })
  await db.transaction('rw', db.attachments, () => db.attachments.bulkAdd(batch))
}
export function writeNote(date: string, note: string, mood: string) {
  return db.transaction('rw', db.dailyJournals, async () => {
    const old = await db.dailyJournals.get({ date })
    if (!note.trim() && !mood) {
      if (old) await db.dailyJournals.delete(old.id)
      return
    }
    await db.dailyJournals.put({ ...stamp(old), note, date, mood })
  })
}
