import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource-variable/plus-jakarta-sans'
import './styles/main.css'
import { App } from './app/App'
import { report, tick } from './app/state'
import { db } from './database/db'
window.addEventListener('unhandledrejection', (e) => report(e.reason))
setInterval(tick, 30000)
document.addEventListener('visibilitychange', tick)
const update = registerSW({
  onNeedRefresh() {
    if (confirm('Đã có phiên bản mới. Tải lại ngay? Hãy lưu các thay đổi trước khi cập nhật.'))
      void update(true)
  },
})
const root = createRoot(document.getElementById('root')!)
db.open()
  .then(() =>
    root.render(
      <HashRouter>
        <App />
      </HashRouter>,
    ),
  )
  .catch(() =>
    root.render(
      <p>Không mở được dữ liệu. Hãy cho phép lưu trữ trong trình duyệt rồi tải lại trang.</p>,
    ),
  )
