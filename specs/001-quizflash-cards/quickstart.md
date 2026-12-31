# Kịch bản nghiệm thu · [Kết quả thực tế](verification.md)

Dùng hồ sơ trình duyệt thử riêng. Chuẩn bị khách, hai tài khoản thử, bộ A–D cũ, mẫu hai thẻ ở mục 3 [SPEC](../../docs/QuizForge_Flashcards_SPEC.md) và file TVU cục bộ `docs/TVU_PPNCKH_On_nhanh_7_chuong.md`. Không dùng dữ liệu cá nhân làm bằng chứng.

Sau khi triển khai, chạy npm run dev. Từ / mở Thẻ ghi nhớ, nhập mẫu hai thẻ, lưu, học hết bằng Lật thẻ rồi Đổi chế độ. Tự trả lời một câu và chọn Chưa nhớ ở câu còn lại. Kiểm tra tổng kết trước khi chạy ma trận dưới đây.

| ID | Thao tác và kết quả cần đạt |
|---|---|
| I01 | Dùng file và dán cùng nguồn TVU. Mỗi lần có 7 chương với 14, 13, 26, 7, 15, 12, 9 thẻ. Đủ 96 trả lời và 96 mẹo. Câu 96 không dính URL. Không có chương nguồn |
| I02 | Mẫu hai thẻ có một thẻ chỉ có mẹo ngoài trả lời, một thẻ có cả ví dụ và mẹo. Không hiện trường trống |
| I03 | Thử BOM, CRLF, bỏ khoảng trắng cuối dòng, nhãn đứng riêng, trả lời nhiều dòng và in đậm. Giữ nội dung và số lượng |
| I04 | Xóa trả lời, lặp nhãn hoặc đặt mẹo trước trả lời. Báo đúng câu và dòng, chặn lưu. Sửa lại lưu được |
| I05 | Thẻ chỉ có hỏi và trả lời hợp lệ. Đề A–D có khóa được hướng sang /import, không ghi bộ |
| F01 | Chương 4 xáo trộn có đúng 7 ID. Lật lặp chỉ tính một lần, chuyển thẻ luôn về mặt trước. Tải lại giữ thứ tự |
| F02 | 360 px, tăng cỡ chữ, cuộn câu 59 đọc đủ 13 mục. Chọn chữ không lật, không tràn ngang |
| R01 | Gõ tiếng Việt nhiều dòng, dừng và mất focus. Chỉ mở khi chủ động. Ctrl/Cmd + Enter không kích hoạt lúc ghép ký tự |
| R02 | Câu giống mẫu và khác mẫu hiển thị trung tính như nhau. Chỉ khoảng trắng phải chọn Chưa nhớ |
| R03 | Viết nháp, lùi, tiến, tải lại, hoàn thành, xem lại. Nháp và câu đã mở không đổi. Đếm đúng câu bỏ trống, không có điểm |
| R04 | Dùng chuỗi thử duy nhất, kiểm tra Network, sự kiện, kho lưu và lịch sử sau khi hoàn thành và đồng bộ quiz. Không truyền chuỗi, gọi chấm bài hoặc tạo lượt thi |
| G01 | Trước và sau thay đổi, nhập cùng bộ A–D và chọn cùng đáp án ở cả luyện tập và thi thử. So kết quả, lịch sử, ghi chú, đánh dấu và ôn sai |
| G02 | Mở lại /, /import, /library, /study?set=… và /quiz trên mobile và desktop. Đích cũ hoạt động, không thêm bước. Kiểm tra tải thẳng route mới với basePath khi xuất tĩnh |
| E01 | Thiếu H1, trước H2, chương trống, trùng số cùng hoặc khác chương, tên trùng, hủy, lưu lỗi, HTML và ảnh ngoài. Đối chiếu từng quy tắc hợp đồng nhập |
| E02 | Thử DB mới và nâng v2 có dữ liệu. Giữ nguyên bản ghi cũ. Khách và hai tài khoản không mở được bộ của nhau kể cả qua ID. Đăng xuất từ /profile khi tab khác đang học phải xóa nháp |
| E03 | Bộ một thẻ ở hai chế độ. Kiểm tra Trước, Kết thúc, Hoàn thành, Space/Enter, mũi tên, giảm chuyển động và cây trợ năng không lộ đáp án |
| E04 | Đổi chế độ khi đích có nháp. Thử hủy, tiếp tục, bắt đầu lại, học lại, ôn câu chưa nhập và xóa phiên. Không ảnh hưởng chế độ còn lại hoặc bộ đã lưu |
| E05 | Thử ID thiếu, phiên hỏng, mất ID thẻ, chặn sessionStorage và hết dung lượng. Có lối về hoặc bắt đầu lại, học trong bộ nhớ khi không lưu được phiên, cảnh báo mất nháp |

Chạy npm test, npm run lint và npm run build. Phục vụ thư mục out bằng máy chủ tĩnh để kiểm tra tải lại trực tiếp. Ghi từng mã, môi trường, kết quả thực tế, trạng thái đạt/chưa đạt/chưa chạy và lỗi còn lại. Chỉ nghiệm thu khi các ca bắt buộc đều đạt.
