# Life OSz

_Live your life. Remember your journey._

Nhật ký cá nhân tiếng Việt chạy ngay trong trình duyệt. Mỗi ngày có thể ghi một vài hoạt động, một bức ảnh hoặc chỉ một dòng cảm nghĩ. Không có yêu cầu ghi đủ 24 giờ.

![Trang chủ](docs/screens/home-1440.png)

## Bắt đầu

Dùng Node.js 24 và npm. Chạy trong thư mục chứa `package.json`.

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in ra, thường là [localhost:5173](http://localhost:5173/). Chọn **Ghi nhận hoạt động**, chọn một hoạt động, bấm mốc thời lượng rồi lưu. Muốn ghi cho ngày khác, chuyển sang **Hoạt động** và chọn ngày trước khi thêm.

| Màn hình  | Cách dùng                                                       | Desktop                                  | Điện thoại                             |
| --------- | --------------------------------------------------------------- | ---------------------------------------- | -------------------------------------- |
| Trang chủ | Chọn kỳ, xem báo cáo hoặc bấm vào một ngày trên lịch            | [1440](docs/screens/home-1440.png)       | [390](docs/screens/home-390.png)       |
| Hoạt động | Ghi phút, ghim hoạt động, viết nhật ký và thêm tệp              | [1440](docs/screens/activities-1440.png) | [390](docs/screens/activities-390.png) |
| Thu chi   | Bấm vào ví hoặc giao dịch để sửa. Tạo ví thứ hai để chuyển tiền | [1440](docs/screens/finance-1440.png)    | [390](docs/screens/finance-390.png)    |
| Mục tiêu  | Thêm dự định có hoặc không có ngày, bấm thẻ để đổi trạng thái   | [1440](docs/screens/goals-1440.png)      | [390](docs/screens/goals-390.png)      |

**Dữ liệu hiện được lưu trên trình duyệt và thiết bị này. Hãy sao lưu định kỳ để tránh mất dữ liệu.** Không có tài khoản hoặc đồng bộ tự động. Phiên ẩn danh có thể mất dữ liệu khi đóng. Trước khi đổi thiết bị, tên miền, trình duyệt hoặc cổng localhost, hãy xuất ZIP qua nút bánh răng.

## Kiểm thử

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

Playwright tự build và chạy preview ở cổng 4180 với tiền tố `/lifeos-v2/`. Mỗi ca chạy trong browser context độc lập. Ảnh trong `docs/screens` được tạo lại khi chạy E2E. Dùng `npm run preview` sau khi build để thử PWA.

## Tài liệu

- [Kiến trúc](ARCHITECTURE.md)
- [Cơ sở dữ liệu](DATABASE_SCHEMA.md)
- [Thiết kế](DESIGN_SYSTEM.md)
- [Sao lưu và khôi phục](IMPORT_EXPORT_GUIDE.md)
- [GitHub Pages](DEPLOYMENT.md)
- [Nhật ký phát triển và QA](DEVELOPMENT_PROGRESS.md)
