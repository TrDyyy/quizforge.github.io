# Kiểm tra triển khai

Môi trường Chrome headless, hồ sơ tạm, máy chủ localhost phục vụ thư mục out. Dữ liệu thử cục bộ, phản hồi danh sách đề công khai được giả lập rỗng. Không dùng tài khoản thật.

| Nhóm | Bằng chứng |
|---|---|
| I01–I05 | Vitest kiểm tra parser, dòng lỗi, nhãn, chương, CRLF, cảnh báo và đề A–D. Chrome kiểm tra file và dán TVU, 96 thẻ. File đề 240 câu bị chặn lưu |
| F01–F02 | Unit test giữ thứ tự sau xáo trộn, không đếm trùng. Chrome 360 px dùng chương 4 theo thứ tự, xem câu 59 ở cỡ chữ gốc 21 px không tràn ngang, kết thúc 2/7 |
| R01–R04 | Kiểm tra nháp nhiều dòng sau reload, lùi và tiến, mở, bỏ trắng, tổng kết và ôn lại 6 câu. Chuỗi đánh dấu trong nháp không xuất hiện trong URL hoặc body request quan sát được. Lịch sử quiz trống sau phiên |
| E01–E05 | Thử nội dung HTML hiển thị dạng chữ, nâng DB từ v2 với bản ghi mẫu ở cả bốn bảng, Space, Ctrl+Enter, bộ một thẻ và chặn sessionStorage. Unit test loại phiên sai chủ, thiếu ID và dọn dữ liệu khác tài khoản |
| G01–G02 | Bản out trước và sau thay đổi cho cùng một câu A–D luyện tập, chọn Four, đạt 1/1. Kiểm tra đường dẫn trang chủ, nhập, editor, study và quiz |

Chưa kiểm chứng đầy đủ đăng nhập và đăng xuất nhiều tab với Supabase thật, bộ gõ IME trên điện thoại thật, trình đọc màn hình, đầy dung lượng ổ đĩa và triển khai dưới basePath khác. Các kết quả trên chỉ bao gồm thao tác đã nêu.

Bản cuối đạt 19/19 test, ESLint và xuất tĩnh 20 trang qua `npm run build -- --webpack`. Turbopack mặc định gặp lỗi quyền mở cổng cho PostCSS trong môi trường chạy. Đã chạy lại ba kịch bản Chrome trên bản xuất cuối. Thi thử chọn Five cho kết quả 0/1, lịch sử có hai lượt 1/1 và 0/1, một câu cần ôn, ghi chú và đánh dấu còn nguyên.

## Flashcards v1.1 · 31/12/2026

- Đạt 23/23 test Vitest, TypeScript, ESLint và build tĩnh Webpack. Các kịch bản Chrome sau dùng hồ sơ thử riêng và dữ liệu cục bộ.
- Màn hình 360 và 1280 px đều tải được file mẫu đúng nội dung, nhập lại 4 thẻ, đánh dấu, lọc kết hợp chương và chặn học phạm vi rỗng. Tự đánh giá 1 đã nhớ, 1 chưa nhớ, 2 chưa đánh giá. Tải lại giữ lựa chọn, ôn lại chỉ lấy 1 thẻ và đặt lại đánh giá.
- Đổi tên giữ nháp. Chặn lưu trả lời trắng. Hủy rồi xác nhận sửa, thêm thẻ, kiểm tra nội dung mới, giữ dấu sao và xóa phiên cũ. Hủy rồi xác nhận xóa bộ và kiểm tra liên kết cũ.
- Hai tab khách cùng trình duyệt nhận cập nhật đánh dấu, bỏ thẻ cuối của chương, loại chương trống và dấu sao liên quan. Tab đang học báo phiên không khớp sau sửa và báo bộ không tồn tại sau xóa.
- Chạy lại ca TVU 96 thẻ, khôi phục nháp, ôn lại câu bỏ trống, lật 3D, giảm chuyển động, nâng DB, chặn sessionStorage, quiz luyện tập và thi thử, lịch sử, ghi chú, đánh dấu. Chưa thử trên thiết bị di động vật lý hoặc tài khoản Supabase thật.
