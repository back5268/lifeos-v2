import { test, expect, type Page } from '@playwright/test'
const open = async (p: Page, path = '') => {
  await p.goto('./#/' + path)
  await expect(p.locator('h1')).toBeVisible()
}
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
test('Hoạt động, sửa ngày cũ, cộng, thanh trượt, reload và xóa', async ({ page: p }) => {
  await open(p, 'activities')
  await button(p, 'Ngày trước').click()
  await button(p, 'Thêm hoạt động').click()
  await button(p, 'Đạp xe').click()
  await button(p, '1h').click()
  await button(p, 'Lưu hoạt động').click()
  await expect(p.getByText('1 giờ', { exact: true })).toHaveCount(2)
  await button(p, 'Thêm hoạt động').click()
  await p.getByRole('dialog').getByRole('button', { name: 'Đạp xe' }).first().click()
  await button(p, 'Lưu hoạt động').click()
  await expect(p.getByText('1 giờ 30 phút', { exact: true })).toHaveCount(2)
  await p.getByRole('slider').press('ArrowRight')
  await expect(p.getByText('1 giờ 31 phút', { exact: true })).toHaveCount(2)
  await p.reload()
  await button(p, 'Ngày trước').click()
  await button(p, 'Sửa Đạp xe').click()
  await button(p, '15m').click()
  await button(p, 'Lưu hoạt động').click()
  await expect(p.getByText('15 phút', { exact: true })).toHaveCount(2)
  await button(p, 'Sửa Đạp xe').click()
  p.once('dialog', (d) => d.accept())
  await button(p, 'Xóa').click()
  await expect(p.getByRole('slider')).toHaveCount(0)
})
test('Nhật ký, ảnh gốc, sao lưu ZIP, thay thế và khôi phục', async ({ page: p }, info) => {
  await open(p, 'activities')
  await p.getByLabel('Nhật ký', { exact: true }).fill('Hôm nay trời đẹp')
  await expect(p.getByText('Đã lưu', { exact: true })).toBeVisible()
  await p.locator('input[type=file]').setInputFiles('public/life-192.png')
  await expect(button(p, 'Xem life-192.png')).toBeVisible()
  await p.reload()
  await expect(p.getByLabel('Nhật ký', { exact: true })).toHaveValue('Hôm nay trời đẹp')
  await button(p, 'Xem life-192.png').click()
  await expect(p.locator('.full img')).toBeVisible()
  await p.keyboard.press('Escape')
  await button(p, 'Cài đặt').click()
  const file = p.waitForEvent('download')
  await button(p, 'ZIP đầy đủ, bao gồm ảnh và video').click()
  const path = info.outputPath('copy.zip')
  await (await file).saveAs(path)
  await p.keyboard.press('Escape')
  await p.getByLabel('Nhật ký', { exact: true }).fill('Khác')
  p.on('dialog', (d) => d.accept())
  await button(p, 'Xóa tệp').click()
  await expect(button(p, 'Xem life-192.png')).toHaveCount(0)
  await button(p, 'Cài đặt').click()
  await p.locator('dialog input[type=file]').setInputFiles(path)
  await p.getByLabel('Chế độ nhập').selectOption('1')
  await button(p, 'Xác nhận nhập').click()
  await expect(button(p, 'Xem life-192.png')).toBeVisible()
  await expect(p.getByLabel('Nhật ký', { exact: true })).toHaveValue('Hôm nay trời đẹp')
})
test('Ví, thu, chi, chuyển khoản, thay đổi và xóa', async ({ page: p }) => {
  await open(p, 'finance')
  await button(p, '+ Tạo ví').click()
  await p.getByLabel('Tên ví').fill('Ví phụ')
  await button(p, 'Lưu').click()
  for (const [type, amount] of [
    ['Thu', '100000'],
    ['Chi', '30000'],
    ['Chuyển', '20000'],
  ]) {
    await button(p, 'Thêm giao dịch').first().click()
    const dialog = p.getByRole('dialog')
    await dialog.getByRole('button', { name: type, exact: true }).click()
    await dialog.getByLabel('Số tiền').fill(amount)
    await button(p, 'Lưu giao dịch').click()
    await expect(dialog).toHaveCount(0)
  }
  const wallets = p.locator('.wallets')
  await expect(wallets).toContainText('50.000 ₫')
  await expect(wallets).toContainText('20.000 ₫')
  await expect(p.getByText('70.000 ₫', { exact: true })).toBeVisible()
  await p.locator('.row').filter({ hasText: 'Chuyển' }).click()
  await p.getByLabel('Số tiền').fill('10000')
  await button(p, 'Lưu giao dịch').click()
  await expect(wallets).toContainText('60.000 ₫')
  await p.locator('.row').filter({ hasText: 'Chuyển' }).click()
  p.once('dialog', (d) => d.accept())
  await button(p, 'Xóa').click()
  await expect(wallets).toContainText('70.000 ₫')
})
test('Tạo, hoàn thành mục tiêu không hạn, xem lịch', async ({ page: p }) => {
  await open(p, 'goals')
  await button(p, 'Thêm mục tiêu').click()
  await p.getByLabel('Tên mục tiêu').fill('Đến Ninh Bình')
  await button(p, 'Lưu mục tiêu').click()
  await p.getByText('Đến Ninh Bình').click()
  await p.getByLabel('Trạng thái').selectOption('Hoàn thành')
  await button(p, 'Lưu mục tiêu').click()
  await button(p, 'Lịch').click()
  await p.locator('.marked').click()
  await expect(p.getByText('Đến Ninh Bình')).toBeVisible()
})
test('HashRouter, manifest, service worker và tải lại ngoại tuyến', async ({
  page: p,
  context,
}) => {
  await open(p)
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await expect(p.locator('link[rel=manifest]')).toHaveCount(1)
  await context.setOffline(true)
  for (const [i, url] of ['activities', 'finance', 'goals'].entries()) {
    await p
      .locator('nav a')
      .nth(i + 1)
      .click()
    await expect(p).toHaveURL(new RegExp('lifeos-v2/#/' + url + '$'))
    await p.reload()
    await expect(p.locator('h1')).toHaveText(['Hoạt động', 'Thu chi', 'Mục tiêu'][i])
  }
})
for (const width of [360, 390, 430, 768, 1024, 1366, 1440, 1920])
  test('Responsive ' + width, async ({ page: p }) => {
    const errors: string[] = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.setViewportSize({ width, height: width < 740 ? 844 : 980 })
    await p.clock.setFixedTime(new Date('2026-12-24T01:00:00Z'))
    await open(p)
    for (const [i, tab] of ['home', 'activities', 'finance', 'goals'].entries()) {
      if (i) await p.locator('nav a').nth(i).click()
      await expect(p.locator('h1')).toHaveText([
        ['Chào buổi sáng!', 'Hoạt động', 'Thu chi', 'Mục tiêu'][i],
      ])
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(200)
      expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      if ([1440, 390].includes(width))
        await p.screenshot({
          path: 'docs/screens/' + tab + '-' + width + '.png',
          fullPage: width > 740,
        })
      await p.locator('.hero button').click()
      const d = p.getByRole('dialog')
      await expect(d).toBeVisible()
      expect(
        await d.evaluate(
          (el) => el.clientWidth >= el.scrollWidth && el.clientHeight <= innerHeight,
        ),
      ).toBe(true)
      await p.keyboard.press('Escape')
    }
    expect(errors).toEqual([])
  })
test('Tạo và lưu trữ hoạt động vẫn giữ lịch sử, báo cáo theo nhóm và kỳ', async ({ page: p }) => {
  await open(p)
  await button(p, 'Ghi nhận hoạt động').click()
  await button(p, 'Tạo hoạt động mới').click()
  await p.getByLabel('Tên', { exact: true }).fill('Ôn thi')
  await button(p, 'Lưu').click()
  await button(p, '2h').click()
  await button(p, 'Lưu hoạt động').click()
  await expect(p.locator('.donut strong')).toHaveText('2 giờ')
  for (const period of ['1', '2', '0']) {
    await p.getByLabel('Khoảng thời gian').selectOption(period)
    await expect(p.locator('.donut strong')).toHaveText('2 giờ')
  }
  await p.locator('.breakdown .legend').click()
  await expect(p.getByRole('dialog')).toContainText('Ôn thi')
  await p.keyboard.press('Escape')
  await p.locator('nav a').nth(1).click()
  await button(p, 'Thư viện hoạt động').click()
  await p.getByPlaceholder('Tìm kiếm').fill('on thi')
  await p.locator('.row').filter({ hasText: 'Ôn thi' }).getByTitle('Lưu trữ').click()
  await p.keyboard.press('Escape')
  await p.reload()
  await expect(button(p, 'Sửa Ôn thi')).toBeVisible()
})
test('JSON không kèm tệp, từ chối dữ liệu hỏng, hợp nhất không trùng', async ({
  page: p,
}, info) => {
  await open(p)
  await button(p, 'Cài đặt').click()
  await p.getByLabel('Tên hiển thị').fill('An')
  await p.getByLabel('Phong cảnh').selectOption('Ban đêm')
  await button(p, 'Lưu cài đặt').click()
  await expect(p.locator('h1')).toContainText('An')
  await expect(p.locator('.hero')).toHaveClass(/night/)
  await button(p, 'Cài đặt').click()
  const file = p.waitForEvent('download')
  await button(p, 'JSON không kèm tệp').click()
  const path = info.outputPath('copy.json')
  await expect(p.getByLabel('Tên hiển thị')).toHaveValue('An')
  await (await file).saveAs(path)
  const input = p.locator('dialog input[type=file]')
  await input.setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"schemaVersion":7}'),
  })
  await expect(p.getByRole('alert')).toContainText('không tương thích')
  await input.setInputFiles(path)
  await expect(p.getByText('Tệp · 0')).toBeVisible()
  await button(p, 'Xác nhận nhập').click()
  await expect(p.locator('dialog')).toHaveCount(0)
  await p.reload()
  await expect(p.locator('h1')).toContainText('An')
  await p.locator('nav a').nth(2).click()
  await expect(p.locator('.wallets button')).toHaveCount(1)
})
test('Video nhật ký phát được sau khi mở lại ngày', async ({ page: p }) => {
  await open(p, 'activities')
  const bytes = await p.evaluate(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 100
    canvas.height = 100
    const ctx = canvas.getContext('2d')!
    const stream = canvas.captureStream(10)
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    const chunks: Blob[] = []
    recorder.ondataavailable = (e) => chunks.push(e.data)
    const result = new Promise<Blob>(
      (resolve) => (recorder.onstop = () => resolve(new Blob(chunks))),
    )
    recorder.start()
    for (const color of ['#ffc089', '#8197ad', '#fff0d3']) {
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 100, 100)
      await new Promise((r) => setTimeout(r, 160))
    }
    recorder.stop()
    for (const track of stream.getTracks()) track.stop()
    return Array.from(new Uint8Array(await (await result).arrayBuffer()))
  })
  await p
    .locator('input[type=file]')
    .setInputFiles({ name: 'video.webm', mimeType: 'video/webm', buffer: Buffer.from(bytes) })
  await expect(button(p, 'Xem video.webm')).toBeVisible()
  await p.reload()
  await button(p, 'Xem video.webm').click()
  await p.locator('.full video').evaluate((v: HTMLVideoElement) => v.play())
  await expect(p.locator('.full video')).toHaveJSProperty('videoWidth', 100)
})
