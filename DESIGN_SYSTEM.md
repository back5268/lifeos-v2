# Ngôn ngữ thiết kế

Life OS gợi một cuốn nhật ký phong cảnh. Minh họa giữ cùng đường chân trời, hướng sáng và hình dáng rừng thông. Ở trang chủ, người ngồi trên mỏm đá nhìn ra hồ. Ba trang còn lại lần lượt có đường xe đạp, nhà giữa đồi và cờ trên đỉnh núi.

## Thành phần

- `src/styles/main.css` dùng Tailwind và biến CSS. Nền kem #F8F4ED, giấy #FFFDF9, chữ #26344E, nút chính #253451. Thẻ tổng quan phối mơ, xanh lá, san hô và tím. Có giao diện Kem, Hồng đào, Xanh lá và Tối.
- Plus Jakarta Sans cho tiêu đề và số lớn. Be Vietnam Pro cho nội dung, nhãn và ô nhập. Font đóng gói từ Fontsource. Biểu tượng thao tác dùng Lucide.
- Chiều rộng nội dung tối đa 1216 px. Thẻ bo khoảng 21–25 px, hero 30 px, bóng hai lớp. Dưới 901 px, tổng quan chuyển thành hai cột. Từ 740 px trở xuống, màn hình chuyển sang thanh tab nổi phía dưới, hộp thoại dạng bảng trượt và nội dung một cột.
- Nút thêm nhanh cạnh bốn tab dùng ngữ cảnh trang hiện tại. Trên desktop dùng nút chính trong minh họa. Trong hộp thoại, Escape đóng và Tab di chuyển giữa các điều khiển.
- Biểu tượng, nhãn, dấu cộng trừ và nét đứt bổ sung cho màu sắc biểu đồ. Trạng thái trống hiển thị số 0. Vòng màu trống chỉ dùng để minh họa. Khi đã ghi thời gian, Recharts vẽ phân bổ theo nhóm.

## Phong cảnh

`components/Landscape.tsx` vẽ các lớp SVG gồm bầu trời, mây, đỉnh núi, rừng, hồ, phản chiếu và tiền cảnh. `components/Vignette.tsx` dùng cùng phong cách cho các cảnh nhỏ. Ảnh hạt phủ nhẹ và logo nằm trong public.

| Giờ thiết bị | Ánh sáng |
| --- | --- |
| 05:00–10:59 | Bình minh màu đào |
| 11:00–16:59 | Ban ngày xanh dịu |
| 17:00–18:59 | Hoàng hôn cam tím |
| 19:00–04:59 | Đêm xanh với trăng và sao |

Chế độ tự động cập nhật khi quay lại trang và kiểm tra giờ mỗi 30 giây. Chọn ánh sáng thủ công trong Cài đặt chỉ thay phong cảnh trang chủ. Chuyển động mây, chim, ánh sao, gợn nước, thị sai và chuyển tab tuân theo prefers-reduced-motion cùng tùy chọn chuyển động.
