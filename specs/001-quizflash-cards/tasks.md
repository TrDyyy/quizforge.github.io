# Công việc · Đã duyệt

Người dùng đã duyệt [đặc tả](spec.md). Các mã kiểm thử dẫn tới [quickstart](quickstart.md). Mỗi nhóm hoàn tất khi có kết quả kiểm tra tương ứng.

## Nền tảng
- [ ] T01 Đọc hướng dẫn Next.js cục bộ. Ghi kết quả nền G01–G02, phiên bản và dữ liệu mẫu trước thay đổi.
- [x] T02 Tạo fixture tổng hợp từ mẫu hai thẻ và trường hợp lỗi. Không sao chép tài liệu cá nhân vào repo công khai.

## US1 · Nhập và lưu
- [x] T03 Viết test I01–I05 và E01 cho parser. Dùng file TVU cục bộ cho nghiệm thu, không phụ thuộc file riêng trong CI.
- [x] T04 Xây kiểu Deck, Chapter, Card, parser và chẩn đoán trong src/features/flashcards theo hợp đồng Markdown.
- [x] T05 Thêm bảng Dexie và repository theo chủ sở hữu. Kiểm tra E02 trước khi kết nối giao diện.
- [x] T06 Tạo thư viện, luồng nhập, xem trước an toàn và lưu nguyên bộ. Kiểm tra I01–I05 và E01 trên giao diện.

## US2 và US4 · Thiết lập, lật và khôi phục
- [x] T07 Sau T04–T05, viết test chọn chương, xáo trộn, chuyển trạng thái, lưu và phục hồi theo F01, E03–E05.
- [x] T08 Xây quản lý phiên, xử lý thay đổi danh tính, lỗi lưu và xác nhận thay phiên.
- [x] T09 Xây màn chọn chương, Lật thẻ, điều khiển bàn phím, tổng kết và học lại. Kiểm tra F01–F02, E03–E05.

## US3 và US4 · Tự trả lời
- [x] T10 Sau T08, viết test draft, revealed, skipped, quay lại, học lại và đổi chế độ theo R01–R04, E04.
- [x] T11 Xây ô nhập hỗ trợ bộ gõ, đối chiếu, xem lại, ôn câu chưa nhập và xóa phiên. Kiểm tra R01–R04, E03–E05.

## Tích hợp
- [x] T12 Sau T06, T09 và T11, thêm nút duy nhất ở src/app/page.tsx. Rà theme, mobile và trợ năng.
- [ ] T13 Chạy test, lint, build và kiểm tra bản xuất tĩnh. Chạy lại G01–G02, đối chiếu kết quả nền và ghi bằng chứng cho toàn bộ ca nghiệm thu.

T01 và T13 còn các môi trường chưa kiểm tra. Xem [kết quả](verification.md).
