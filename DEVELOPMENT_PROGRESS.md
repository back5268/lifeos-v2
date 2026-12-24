# Life OS 2.0
- Kiểm tra ban đầu — kho trống, remote back5268/lifeos-v2. Không có dữ liệu cũ để chuyển đổi.
- Giai đoạn 1 — React, TypeScript, Dexie và hệ thống SVG nhiều lớp. Tách cấu hình giao diện khỏi nhật ký người dùng.
- Giai đoạn 2 — Nhật ký tự lưu, ảnh thu nhỏ WebP và Blob gốc. Thời lượng lưu theo phút, mỗi hoạt động có tối đa một dòng trong ngày.
- Giai đoạn 3 — Số dư ví dẫn xuất từ lịch sử, bao gồm chuyển khoản nội bộ. Báo cáo dùng ngày địa phương.
- Giai đoạn 4 — Mục tiêu, lịch, phân bổ thời gian, dòng tiền và kỳ so sánh. Không cần tải Blob khi đánh dấu lịch.
- Giai đoạn 5 — Sao lưu phiên bản 2, kiểm tra khóa ngoại, khôi phục trong một transaction. PWA cập nhật theo xác nhận. Chưa triển khai công khai.

## Giai đoạn 6 · QA

- Kiểm thử Chromium trên bản production đặt ở /lifeos-v2/. Đã xem ảnh của cả bốn trang ở desktop và điện thoại. Kiểm tra tràn ngang và kích thước hộp thoại ở 360, 390, 430, 768, 1024, 1366, 1440 và 1920 px.
- Đã sửa ô chọn tệp ẩn làm tràn 141 px, nút thêm nhanh che nội dung điện thoại, cờ đỉnh núi bị cắt, thiết lập hiển thị giá trị mặc định khi mở lại và bản nháp che nhật ký vừa khôi phục.
- Giảm độ hạt, tăng tương phản vùng chữ, tách đường xe đạp, đồi nhà và đường lên đỉnh núi. Kiểm tra số tiền và biểu đồ với dữ liệu thử trong browser context riêng. Ảnh bàn giao dùng trạng thái khởi đầu, cố định đồng hồ trong test ở 08 giờ sáng ngày 24/12/2026 tại Việt Nam.
- Truy vấn báo cáo theo chỉ mục ngày. Tách chunk biểu đồ, chuyển động, database, React và validation. Chỉ nạp JSZip khi thao tác ZIP. ESLint 10 và override glob 15.0.10 cho workbox-build để tránh phụ thuộc cũ. Kiểm tra lại override khi nâng Workbox.
- Môi trường chạy thiếu thư viện hệ thống Chromium và không có quyền sudo không mật khẩu. QA đã giải nén libnspr4, libnss3 và libasound2t64 trong thư mục tạm, dùng LD_LIBRARY_PATH riêng cho tiến trình Playwright. Máy mới có thể cài theo README.

## Phạm vi còn lại

- Chưa publish, chưa chạy workflow trên GitHub và chưa cài ứng dụng trên phần cứng iOS hay Android. Kiểm thử giao diện dùng Chromium với các kích thước viewport tương ứng.
- Chưa thử đến giới hạn dung lượng thực của thiết bị, thư viện video dung lượng lớn hoặc tình huống nhiều tab đồng thời nâng phiên bản service worker.
- Quá trình build in cảnh báo về vị trí chú thích tối ưu hóa trong Zod. Rollup bỏ qua chú thích này và vẫn tạo bản production.

## Kết quả lần chạy cuối

| Lệnh | Kết quả |
| --- | --- |
| npm ci | Đạt trong thư mục sạch, Node 24 |
| npm run lint | Đạt |
| npm run typecheck | Đạt |
| npm run test | 7/7 Vitest, gồm React Testing Library và migration với fake-indexeddb |
| npm run build | Đạt, service worker lưu trước 31 tài nguyên |
| npm run test:e2e | 16/16 Playwright Chromium, gồm video WebM, khôi phục ZIP, hợp nhất JSON, kiểm tra ngoại tuyến và 8 viewport |
| npm audit | 0 lỗ hổng được báo cáo tại thời điểm kiểm tra |

Bản build với GITHUB_REPOSITORY=back5268/lifeos-v2 trong thư mục sạch đã sinh đường dẫn tài nguyên theo tiền tố /lifeos-v2/. Xem [ảnh và hướng dẫn](README.md).
