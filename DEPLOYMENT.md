# Triển khai GitHub Pages

Kho hiện tại là `back5268/lifeos-v2`. Cấu hình đã chuẩn bị cho GitHub Pages. Chưa có bước xuất bản nào được thực hiện trong quá trình phát triển.

## Kiểm tra cục bộ

Dùng Node.js 24. Để dựng bản giống GitHub Actions trong shell Bash, chạy các lệnh sau ở thư mục gốc.

```sh
npm ci
npm run lint
npm run typecheck
npm run test
export GITHUB_REPOSITORY=back5268/lifeos-v2
npm run build
npm run preview
```

Mở [bản xem trước](http://localhost:4173/lifeos-v2/). Vite lấy tiền tố từ tên kho trong GITHUB_REPOSITORY. Kho trang người dùng kết thúc bằng .github.io và bản build local không có biến môi trường dùng đường dẫn tương đối. Có thể đặt BASE_PATH để ghi đè. HashRouter giữ phần sau dấu # ở trình duyệt.

## Khi quyết định xuất bản

1. Trong **Settings → Pages → Build and deployment**, chọn **GitHub Actions**.
2. Đưa mã nguồn và workflow lên nhánh main khi sẵn sàng. Mỗi lần push main sẽ kích hoạt xuất bản. Có thể dùng **Actions → Deploy Life OS → Run workflow** nếu workflow đã có trên GitHub.
3. Job build dùng Node.js 24, npm ci, lint, typecheck, Vitest rồi đóng gói thư mục dist. Job deploy dùng quyền pages và id-token để triển khai artifact. Playwright chạy riêng qua npm run test:e2e.
4. Sau khi job thành công, kiểm tra địa chỉ của environment github-pages. Với tên kho hiện tại, các đường dẫn dự kiến là

   - https://back5268.github.io/lifeos-v2/
   - https://back5268.github.io/lifeos-v2/#/activities
   - https://back5268.github.io/lifeos-v2/#/finance
   - https://back5268.github.io/lifeos-v2/#/goals

## Kiểm tra PWA

Dùng HTTPS hoặc localhost. Mở bản production khi có mạng, chờ service worker cài xong, tải lại rồi thử ngắt mạng. Mở lại từng tab và tải lại. Có thể cài từ trình đơn trình duyệt hỗ trợ PWA hoặc thêm vào màn hình chính. Khi có phiên bản mới, lưu biểu mẫu trước khi xác nhận tải lại. Dữ liệu IndexedDB được quản lý độc lập với bộ nhớ đệm ứng dụng.

Các trang cùng giao thức, hostname và cổng dùng chung origin. Các bản Life OS trên cùng origin dùng chung tên IndexedDB, kể cả khi khác đường dẫn. Đổi origin cần mang theo bản ZIP.
