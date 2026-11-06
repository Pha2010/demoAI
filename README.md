# Hệ thống bán hàng đa kênh – bản thiết kế bấm thử

Bản **thiết kế + mô phỏng bấm thử** của hệ thống quản lý bán hàng đa kênh, dùng để trao đổi với đội dev.
Đây chưa phải phần mềm chạy thật: mọi tên khách, số điện thoại, giá, đơn hàng đều là **dữ liệu mẫu**.

## Xem trực tuyến
- Hệ thống (menu trái, bảng điều khiển, 5 kênh bán hàng, sàn thương mại, khung chốt đơn, vận chuyển, in label):
  **https://pha2010.github.io/demoAI/**
- Tài liệu cho dev (đặc tả từng kênh, luồng, dữ liệu, câu hỏi cần chốt):
  **https://pha2010.github.io/demoAI/tai-lieu.html**

Mọi thao tác trên trang chỉ chạy trong trình duyệt của người xem, tải lại trang là về dữ liệu mẫu ban đầu.

## Có gì trong bản thiết kế
- Menu: Bảng điều khiển · Bán hàng · Vận hành · Quản lí kho · Quản lí sản phẩm · Cấu hình · Tài chính · Quản lí và phân quyền nhân viên · Báo cáo · Phiên xuất dữ liệu.
- Bán hàng: Facebook, TikTok (tin nhắn + gom bình luận live), Landing page (lead, gọi, kết quả cuộc gọi), Web, Zalo OA (+ ZNS), Sàn thương mại, Chờ đẩy vận chuyển.
- Khung chốt đơn chung: địa chỉ 3 cấp, nhiều sản phẩm, sửa giá, chọn đơn vị vận chuyển theo bước giá, tạo đơn và in label.

## Cấu trúc thư mục
| Đường dẫn | Là gì |
|---|---|
| `index.html` | Trang hệ thống (được tạo tự động, không sửa tay) |
| `tai-lieu.html` | Trang tài liệu cho dev (được tạo tự động) |
| `src/kenh-ban-hang.html` | Nguồn: tài liệu + toàn bộ code mô phỏng dùng chung |
| `src/shell.js`, `src/shell.tpl.html` | Nguồn: khung hệ thống (menu, bảng điều khiển, sàn thương mại) |
| `src/build.js` | Ghép nguồn thành trang hệ thống |
| `src/build-site.js` | Tạo `index.html`, `tai-lieu.html` để đăng lên GitHub Pages |
| `src/serve.js`, `src/chay-xem-thu.bat` | Xem thử trên máy tại http://localhost:5077 |
| `src/TINH-TRANG.md` | Việc đã làm, lỗi còn sửa, câu hỏi chờ chốt |

## Cập nhật trang
Sửa nguồn trong thư mục làm việc, chạy `node build.js` rồi `node build-site.js`, sau đó đẩy thư mục `github/` lên repo này. GitHub Pages tự cập nhật sau 1–2 phút.
