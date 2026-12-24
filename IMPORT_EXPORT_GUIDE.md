# Hướng dẫn sao lưu và khôi phục

Mở **Cài đặt → Dữ liệu & sao lưu**. Dữ liệu nằm trong IndexedDB của hồ sơ trình duyệt đang sử dụng. Xóa dữ liệu trang web có thể xóa cả nhật ký.

## Chọn định dạng

| Lựa chọn | Nội dung và cách dùng |
| --- | --- |
| ZIP | Toàn bộ dữ liệu, gồm bản gốc ảnh và video. Nên chọn để đổi máy hoặc lưu dài hạn. |
| JSON | Tất cả bảng văn bản và thiết lập. Danh sách tệp trống. |
| CSV hoạt động | Ngày, tên, số phút và ghi chú. Dùng để phân tích ngoài ứng dụng. |
| CSV giao dịch | Ngày, loại, VND, ví gửi, ví nhận, danh mục và ghi chú. |

Giữ tệp tải xuống ở nơi riêng tư. Các bản xuất không có mật khẩu. ZIP gồm `life.json` với `schemaVersion` bằng 2, đối tượng `data` và thư mục `media/`. Mỗi bản gốc được đặt tên theo UUID. Tên ban đầu, MIME và ngày nằm trong JSON. Thumbnail được tạo lại khi nhập. CSV dùng UTF-8 và chỉ hỗ trợ xuất.

## Nhập bản sao

1. Chọn **Nhập hoặc khôi phục**, sau đó chọn ZIP hoặc JSON do ứng dụng tạo.
2. Ứng dụng kiểm tra phiên bản, các bảng, kiểu dữ liệu, UUID, tham chiếu, khóa duy nhất và tệp. ZIP được kiểm tra CRC. Kiểm tra số lượng hiển thị trong phần xem trước.
3. Chọn **Hợp nhất** để giữ các hàng riêng của hai bên. Các bản ghi cùng ID lấy bản có updatedAt mới hơn. Nhật ký đối chiếu theo ngày, hoạt động theo ngày và ID hoạt động. Nếu thời điểm bằng nhau thì ưu tiên bản nhập. Thao tác này không đồng bộ lịch sử xóa.
4. Chọn **Thay thế** để khôi phục chính xác bản nhập. Xác nhận lần nữa khi được hỏi. Ứng dụng tạo và yêu cầu trình duyệt tải ZIP hiện tại với tên bắt đầu bằng `life-before-`. Nếu ước tính dung lượng không đủ để sao lưu hoặc dữ liệu đã thay đổi trong lúc sao lưu, thao tác dừng.
5. Sau khi xác nhận, các thay đổi được ghi trong một transaction. Nếu ghi lỗi, Dexie hủy transaction. Đối chiếu nhật ký, tệp và số dư sau khi hoàn tất.

**Thay thế bằng JSON sẽ loại bỏ toàn bộ tệp đang lưu.** Hãy xuất ZIP và kiểm tra tệp đã tải xong trước thao tác này. Ứng dụng không thể xác nhận trình duyệt đã cho phép ghi tệp vào thư mục tải xuống.

## Dung lượng

Mỗi tệp ảnh hoặc video có giới hạn 100 MiB, ghi gọn là 100 MB trong giao diện. Khả năng giải mã phụ thuộc trình duyệt. Ước tính dung lượng còn lại là hạn mức trình duyệt báo. ZIP lớn có thể cần nhiều RAM. Khi lưu lỗi, giữ nguyên tệp gốc, kiểm tra dung lượng và thử từng tệp nhỏ hơn.

Để bắt đầu lại, chọn **Đặt lại dữ liệu**, gõ **XÓA** và xác nhận. Thao tác này tạo lại danh mục mặc định và không thể hoàn tác trong ứng dụng.
