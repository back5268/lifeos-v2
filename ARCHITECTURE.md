# Kiến trúc ứng dụng

## Luồng chạy

1. Vite đóng gói React, font và tài nguyên tĩnh. `main.tsx` mở IndexedDB trước khi mount HashRouter. Nếu không mở được, màn hình thông báo lỗi và giữ nguyên kho dữ liệu.
2. `app/App.tsx` ánh xạ đường dẫn sau dấu # vào bốn màn hình, giữ thanh điều hướng và cài đặt ở lớp chung. Motion dùng thứ tự tab để chọn hướng trượt.
3. Các thư mục trong `features` tập hợp màn hình, biểu mẫu và hành vi theo nghiệp vụ. `components` chứa hộp thoại HTML, bộ chọn kỳ, hệ thống biểu tượng và minh họa. React Hook Form quản lý form mục tiêu. Zod kiểm tra cấu trúc ở lớp lưu và nhập.
4. `database/db.ts` khai báo bảng, migration, dữ liệu khởi tạo và hàm truy vấn reactive. Dexie là nguồn dữ liệu lâu dài. Zustand trong `app/state.ts` giữ lựa chọn ngày, kỳ, thông báo và hộp thoại. Blob chỉ nằm trong IndexedDB và bộ nhớ tạm của thao tác đang dùng.
5. `services` giữ quy tắc tính toán và các thao tác nhiều bước. Khi thêm đồng bộ, có thể tách hàm lưu theo bảng thành repository riêng. Cần bổ sung lịch sử xóa và giải quyết xung đột trước khi đồng bộ nhiều thiết bị.

## Quy tắc tính toán

- Ghi thời lượng bằng một transaction đọc và ghi. Nếu có cùng ngày và hoạt động, người dùng chọn cộng thêm hoặc sửa tổng. Hơn 1.440 phút trong ngày cần xác nhận.
- Khoảng báo cáo gồm cả hai đầu. Tuần theo thiết lập người dùng, tháng theo tuần, năm theo tháng. Kỳ tùy chọn dùng ngày cho tối đa 15 ngày, tuần cho tối đa 66 ngày, sau đó dùng tháng. Kỳ so sánh là kỳ lịch liền trước hoặc cùng số ngày đối với khoảng tự chọn.
- Trung bình chỉ chia cho số ngày có log. Đổi nhóm của một hoạt động cũng đổi cách phân loại lịch sử. Lưu trữ chỉ ẩn khỏi danh sách chọn.
- Số dư ví lấy số dư đầu cộng thu, trừ chi, trừ chuyển đi và cộng chuyển đến trên toàn bộ lịch sử. Bộ lọc thời gian áp dụng cho báo cáo và danh sách giao dịch. Lọc ví, tìm kiếm và loại giao dịch chỉ thu hẹp danh sách.
- Nhật ký tự lưu sau thay đổi. Ảnh có bản xem trước WebP cạnh dài tối đa 360 px nếu trình duyệt giải mã được. Bản gốc không thay đổi. Lịch chỉ truy vấn khóa ngày có tệp, mở chi tiết mới truy vấn Blob và tạo URL tạm thời.

## Giới hạn

Dữ liệu không được mã hóa bởi ứng dụng. Người dùng cùng hồ sơ trình duyệt có thể đọc dữ liệu. Công cụ sao lưu đóng gói ZIP trong bộ nhớ. Nhiều video gần giới hạn có thể vượt bộ nhớ của thiết bị. Lịch sử thu chi và xếp hạng hoạt động thường dùng vẫn cần đọc toàn bộ giao dịch hoặc log tương ứng.
