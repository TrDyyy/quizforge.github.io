# Kế hoạch kỹ thuật · Đã duyệt

Giữ Next.js App Router, TypeScript, React, Dexie, Vitest, giao diện và Supabase Auth hiện có. Không thêm API hay thay đổi schema Supabase. Trước khi viết code đọc lại hướng dẫn Next.js liên quan theo AGENTS.md.

## Điều hướng

| Đường dẫn | Trách nhiệm |
|---|---|
| / | Thêm duy nhất lối vào Thẻ ghi nhớ |
| /flashcards | Thư viện theo người dùng |
| /flashcards/import | Nhập, kiểm tra và xác nhận |
| /flashcards/deck?id=… | Chọn chương, xáo trộn, chế độ và xử lý phiên dở |
| /flashcards/study?id=… | Lật thẻ và tổng kết |
| /flashcards/recall?id=… | Tự trả lời, tổng kết và xem lại |

Dùng Link và điều hướng client tương thích basePath. Đọc query dưới Suspense. Chỉ dùng API trình duyệt sau khi mount. Chờ xác định danh tính trước khi đọc dữ liệu. Thiếu ID hoặc sai quyền thì về danh sách qua nút. Có bộ nhưng mở trực tiếp trang học chưa có phiên thì mời chọn cấu hình. Không đưa nháp vào URL.

## Thành phần và thứ tự tích hợp

1. Ghi kết quả quiz nền. Dùng dữ liệu tổng hợp kiểm tra parser và trạng thái phiên độc lập với React.
2. Tạo kiểu dữ liệu và logic thuần trong src/types và src/features/flashcards. Tách phân tích Markdown, chọn thẻ, chuyển trạng thái và truy cập bộ nhớ.
3. Nâng Dexie và thêm repository theo [mô hình dữ liệu](data-model.md). Kiểm tra cả nâng cấp từ v2 và cài mới.
4. Tạo màn hình trong src/app/flashcards, thành phần trong src/components/flashcards. Dùng chung phần hiển thị đáp án an toàn giữa xem trước, lật và đối chiếu. Không render nội dung ẩn trước khi mở.
5. Giữ phiên trong bộ nhớ dùng chung qua điều hướng client. Theo dõi đăng xuất và đổi tài khoản ở cấp ứng dụng ngay cả khi rời màn thẻ. Không sửa luồng chấm hay đồng bộ quiz.
6. Tích hợp nút trang chủ sau khi cả hai chế độ hoạt động. Kiểm tra bản xuất tĩnh, giao diện và hồi quy theo [kịch bản](quickstart.md).

## Xử lý rủi ro

- Ghi IndexedDB thất bại phải cho thử lại, không chuyển sang màn thành công. Khi nâng cấp bị tab cũ chặn, hướng dẫn đóng tab cũ và thử lại.
- Hỏng dữ liệu phiên hoặc hết dung lượng không được làm mất quyền truy cập bộ đã lưu. Khóa phiên cũ không hợp lệ để tránh phục hồi nháp lỗi thời.
- Nếu cần tạm ẩn tính năng, gỡ lối vào và vô hiệu hóa trang mới, giữ schema Dexie đã nâng cấp. Không hạ version hay xóa database người học.
