# Hệ thống bán hàng đa kênh – bản thiết kế (cập nhật 08/12/2026)

Đây là bản **thiết kế + mô phỏng bấm thử** để trao đổi với dev, chưa phải phần mềm chạy thật.
Mọi số liệu, tên khách, giá hãng vận chuyển trong mô phỏng là **dữ liệu mẫu**.

## Xem ở đâu
- Link chia sẻ hệ thống: https://claude.ai/artifact/VAinkSQud16YB4aRBWo3nj
- Link tài liệu cho dev: https://claude.ai/artifact/Hzuk353dUSePYTYYisqvBi
  (bấm **Share** trên trang để người khác xem được)
- Xem trên máy: nhấp đúp `chay-xem-thu.bat` rồi mở http://localhost:5077
  - Tài liệu cho dev: http://localhost:5077/kenh-ban-hang.html

## Các file
| File | Là gì |
|---|---|
| `kenh-ban-hang.html` | Trang tài liệu cho dev. Phần `<script>` chứa **toàn bộ code mô phỏng dùng chung** (5 kênh, khung chốt đơn, vận chuyển, label…) |
| `shell.js` | Khung hệ thống: menu trái, bảng điều khiển, trang chờ, Sàn thương mại |
| `van-hanh.js` | Menu Vận hành: Gói thường, Gói cao (dữ liệu mẫu và các màn hình) |
| `shell.tpl.html` | Khuôn trang hệ thống (thanh trên, menu, CSS khung) |
| `build.js` | Ghép thành `he-thong.html`: chạy `node build.js` sau mỗi lần sửa |
| `he-thong.html` | Trang hệ thống hoàn chỉnh (file được ghép ra, không sửa tay) |
| `serve.js` | Máy chủ xem thử ở cổng 5077 |
| `contrast.js` | Đo độ tương phản bảng màu (`node contrast.js -v`) |

## Đã làm xong
- Menu trái: Bảng điều khiển · Bán hàng · Vận hành · Quản lí kho · Quản lí sản phẩm · Cấu hình · Tài chính · Quản lí và phân quyền nhân viên · Báo cáo · Phiên xuất dữ liệu.
- **Bán hàng**: Facebook, TikTok (IB + gom bình luận live theo khách, khách cũ/mới, spam, lịch sử nhắn), Landing page (lead, gọi, hủy bắt buộc lý do), Web (đơn đủ thông tin, cấu hình kết nối), Zalo OA (+ ZNS), **Sàn thương mại** (đơn kéo/đồng bộ từ Shopee, Lazada, TikTok Shop, Tiki), Chờ đẩy vận chuyển.
- **Khung chốt đơn chung** cho 5 kênh ngoài sàn + live TikTok: địa chỉ 3 cấp (tự tách khi dán), nhiều sản phẩm, sửa giá, chọn hãng vận chuyển theo bước giá, tạo đơn đẩy sang hãng, **In label**. Bản gọn: thẻ tóm tắt người nhận, mỗi hãng 1 dòng, cột tự cuộn.
- Bảng màu mới đã đo tương phản (sáng và tối).
- Landing page (06/11): 6 kết quả cuộc gọi nằm cạnh nút Gọi: Đồng ý chốt đơn, Hẹn gọi lại (chọn giờ), Không nghe máy, Thuê bao, Từ chối đơn (bắt buộc lý do), Số sai. Thêm bộ lọc "Thuê bao". Đơn Web dùng chung thanh kết quả gọi này, cạnh nút "Gọi xác nhận".
- Menu để trống chờ cấu hình: Xuất hóa đơn điện tử, Quản lí và phân quyền nhân viên.
- **Vận hành › Đơn hàng (08/12)**, nút đổi gói ở đầu menu trái. Cả hai gói: **Đơn hàng** dạng bảng (in bill, đếm số lần in, thẻ Chưa in, lọc SKU kết hợp trạng thái, sao chép, đơn nháp; Gói thường xuất đi tại đây). Gói cao thêm: Xử lí hàng xuất, Xử lí đơn hàng giao, Xử lí hàng hoàn, Quản lí video đóng gói. Thay cho 5 mục cũ.
- Tài chính: Đối soát COD (chuyển từ Vận hành), Công nợ COD, Thu chi, Phí vận chuyển, Xuất hóa đơn điện tử.

## Việc còn lại (mai làm tiếp)
Vòng rà soát nhiều agent (4 góc nhìn, mỗi lỗi được kiểm chéo lại) đã chạy xong: **cả 17 lỗi dưới đây đều được xác nhận là có thật**, chưa sửa. Chi tiết từng lỗi (cách tái hiện, cách sửa đề xuất) nằm trong `ra-soat-khung-chot-don.json`.

**Ưu tiên cao**
1. Sửa một ô số/chữ rồi bấm ngay vào hãng vận chuyển hoặc "Tạo đơn": cú bấm đầu bị mất (khung vận chuyển bị vẽ lại khi rời ô). → Trong `ofChange`, ô chữ/số không vẽ lại khung vận chuyển nữa.
2. Đơn web đã thanh toán trước: thêm sản phẩm thì "khách đã trả" tự tăng theo, COD vẫn 0 → hàng thêm bị giao không thu tiền. → Lưu số tiền đã trả cố định, COD = tổng mới − đã trả.
3. Dán địa chỉ mới: bị trộn với địa chỉ cũ, dòng nhắc báo sai. → Tách lại từ đầu mỗi lần dán.
4. Tên đường trùng tên phường có thể lấn phường khách ghi; ưu tiên phường có chữ "P./Phường".

**Trung bình**
5. "Nguyễn Huệ" bị hiểu thành Huế; ưu tiên tỉnh ở cuối địa chỉ.
6. Đang bật bộ lọc trong danh sách, tạo đơn xong thì nhảy sang khách khác → không thấy nút In label.
7. Combo chưa bắt buộc nhập phân loại; phí ship âm vẫn qua; số lượng lẻ (1.5) vẫn qua.
8. Rời ô "Dán địa chỉ" thì con trỏ bị kéo về ô đó.
9. Tách tên đường khi gõ không dấu / không có dấu phẩy chưa tốt.

**Nhỏ**
10. Tab "Thông tin khách" ghi sai đơn nhiều sản phẩm.
11. Thẻ khách trong live vẫn ghi "nằm trong Chờ đẩy vận chuyển" dù đã đẩy sang hãng.
12. Bỏ tích ZNS cho một đơn nhưng nhật ký ZNS vẫn ghi đã gửi.
13. Đóng hộp label: trả con trỏ về nút đã bấm; khóa phím Tab trong hộp.
14. Label tự ghi "Cho xem hàng, không cho thử" khi shop không nhập ghi chú.
15. Xóa dòng sản phẩm làm mất vị trí con trỏ.
16. Dòng nhắc địa chỉ không cập nhật sau khi chọn tay.
17. Thẻ khách cũ trong live hiện địa chỉ lưu sẵn, không phải địa chỉ vừa sửa.

Kết quả rà soát đầy đủ: `ra-soat-khung-chot-don.json` trong thư mục này.

## Câu hỏi đang chờ chủ shop chốt
- Địa chỉ: giữ 3 cấp (tỉnh, quận, phường) hay theo chuẩn 2 cấp từ 01/07/2025, hay lưu cả hai?
- Vận hành: có bắt buộc video mới cho xuất? (Đã chốt 09/12: quét hoặc nhập mã, Enter hoặc Xác nhận quay thì ghi hình.) Quay bằng thiết bị gì? Lưu video bao lâu? CSKH tự đổi COD hay cần duyệt?
- Kho lấy hàng ở đâu, mấy kho? Dùng hãng vận chuyển nào, đã có tài khoản kết nối chưa?
- Giới hạn giảm giá cho nhân viên? Phí ship mặc định thu khách? Khổ label A6/A7/A5?
- Facebook: mấy Fanpage, cú pháp chốt live, thẻ hội thoại đủ chưa, có bước Xác nhận đơn không?
- TikTok: cú pháp bình luận live, khách mới không trả lời bao lâu thì hủy, mấy tài khoản?
- Landing page: làm bằng công cụ gì, form có ô nào, gọi bằng tổng đài hay điện thoại?
- Web: nền tảng gì, thanh toán online không, SKU đã khớp chưa, ngưỡng bắt buộc gọi xác nhận?
- Zalo OA: đã có và đã xác thực chưa, có dùng ZNS, ngân sách bao nhiêu?

- 08/12/2026: hàng mẫu ngoài dép: nồi chiên, máy xay, bộ dao, áo thun A015 (size S–XL), túi T08 (chỉ chọn màu), kem chống nắng, bình giữ nhiệt. Khai báo ở PRODUCTS trong kenh-ban-hang.html. Phiên live vẫn chỉ tự đọc bình luận đặt dép H002.
- 09/12/2026: Xử lí hàng xuất có ô quét mã, quay video, tải video (mô phỏng); danh sách đơn ở giữa. Xử lí đơn hàng giao là bảng, chỉ đơn thất bại (lần 1, lần 2, từ 3 lần) + Khiếu nại ĐVVC. Kết quả xử lí: Đồng ý chuyển hoàn (hoàn là hợp lí) / Yêu cầu giao tiếp (khách nhận là hợp lí; thất bại hoặc hoàn thì hiện tick khiếu nại).
- 09/12/2026: Yêu cầu giao tiếp bắt buộc lí do (fake fail, sai SĐT, khác), gửi Allship qua tin nhắn liên kết hoặc Zalo (mô phỏng). Thêm thanh hiệu quả Yêu cầu giao tiếp và Khiếu nại ĐVVC (số đơn, thành công, thất bại, đang chờ, %), lọc theo hãng; tick khiếu nại xong chọn kết quả khiếu nại. Chưa chốt: tính theo kỳ nào (tuần, tháng).
- 09/12/2026: bấm vào từng số trên thanh hiệu quả thì bảng lọc ra đúng các đơn đó.
- 09/12/2026: Xử lí đơn hàng giao có cột NV xử lí (s.xl), tách riêng với sales tạo đơn; tự ghi người xử lí đầu tiên, đổi được trong khung xử lí.
- 09/12/2026: đơn đã Đồng ý chuyển hoàn không đưa vào thanh hiệu quả (cả số đếm lẫn danh sách).
- 09/12/2026: Xử lí hàng hoàn làm lại bố cục giống Xử lí hàng xuất (trái quét + camera + kiểm hàng, giữa danh sách, phải khiếu nại + thông tin đơn). Quét mã tự nhận về kho và quay, quét lại để kết thúc.
- 09/12/2026: Xử lí hàng hoàn có thanh tab (Chờ khui, Đang hoàn về, Khiếu nại, Đã xong). Khiếu nại là bảng, có ô số lượng bán được để nhập kho trước (s.nk); không còn tự nhập kho món nguyên vẹn khi gửi khiếu nại.
- 09/12/2026: hàng hoàn tách combo thành món lẻ (vhRL), 1 combo 2 đôi nhập kho là 2 đôi.
- 09/12/2026: đổi giao diện sang trắng sáng, xanh dương (biến màu ở đầu kenh-ban-hang.html, phần chỉnh ở cuối CSS shell.tpl.html). Bỏ chế độ tối.
- 09/12/2026: icon copy cạnh SĐT, mã đơn, mã vận đơn, SKU ở mọi màn hình (cuối van-hanh.js). GitHub Pages đã bật: https://pha2010.github.io/demoAI/
- 09/12/2026: kết quả khiếu nại tách Hãng giao lại (đơn về Chờ giao lại) và Hãng đền bù (hàng vẫn về kho).
- 09/12/2026: thêm kết quả khiếu nại Hãng miễn cước (cả bảng Khiếu nại hàng hoàn).
