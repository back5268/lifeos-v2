# Cơ sở dữ liệu

IndexedDB `lifeos-v2`, Dexie phiên bản 2. Mỗi hàng có khóa chính `id` dạng UUID cùng `createdAt`, `updatedAt` tính bằng mili giây Unix. Các UUID khởi tạo cố định giúp nhận diện cùng danh mục khi hợp nhất. Bản ghi mới dùng crypto.randomUUID(). Trường ngày lịch dùng YYYY-MM-DD theo múi giờ thiết bị. Giao diện định dạng DD/MM/YYYY, ô nhập ngày gốc theo locale trình duyệt.

| Bảng | Dữ liệu | Chỉ mục ngoài id |
| --- | --- | --- |
| settings | Tên, giao diện, ánh sáng, chuyển động, đầu tuần | Một hàng có ID cố định |
| activityCategories | Tên nhóm, biểu tượng, màu | — |
| activities | Tên, biểu tượng, màu, nhóm, ẩn, ghim, thứ tự | category, order |
| activityLogs | Ngày, hoạt động, số phút nguyên dương, ghi chú | date, activity, duy nhất [date+activity] |
| dailyJournals | Ngày, cảm xúc, nội dung | date duy nhất |
| attachments | Ngày, tên, MIME, Blob gốc, Blob thumbnail tùy chọn | date |
| wallets | Tên, loại, số dư đầu nguyên VND, lưu trữ | — |
| transactionCategories | Tên, biểu tượng, màu | — |
| transactions | Ngày, loại, ví, ví nhận hoặc danh mục, số tiền nguyên dương, ghi chú | date, wallet, to, category |
| goals | Tên, mô tả, biểu tượng, ghi chú, trạng thái, ngày dự kiến và thực tế | due, state, done |

Tệp đính kèm gắn với ngày nên vẫn có thể lưu ảnh khi chưa viết dòng nào. Giao dịch chuyển phải có ví nhận khác ví gửi và không có danh mục. Mục tiêu chỉ có ngày hoàn thành khi ở trạng thái Hoàn thành.

## Vòng đời

Sự kiện populate khởi tạo thiết lập mặc định, nhóm, 24 hoạt động để chọn, 10 danh mục thu chi và một ví Tiền mặt có số dư 0. Không có hoạt động đã thực hiện, giao dịch hoặc mục tiêu mẫu. Migration từ v1 sang v2 bổ sung chỉ mục thứ tự và ngày hoàn thành, điền thứ tự, ghim và trạng thái lưu trữ nếu thiếu. Không ghi đè các trường đã có.

Khi nâng cấp, thêm version mới trong db.ts, giữ khai báo các version cũ và chạy kiểm thử nâng cấp trong tests/core.test.tsx. Định dạng sao lưu có phiên bản riêng, cần cân nhắc bộ đọc tương thích khi sửa schema.
