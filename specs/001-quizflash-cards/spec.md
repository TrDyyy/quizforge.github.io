# 001 · QuizFlash Card — Thẻ ghi nhớ

**Bản 1 · Đã duyệt · 30/12/2026**  
[Đặc tả gốc](../../docs/QuizForge_Flashcards_SPEC.md) là căn cứ cho các hành vi chi tiết. Các quyết định dưới đây là đề xuất để áp dụng vào QuizForge.

## Mục tiêu

Người học nhập một tài liệu Markdown một lần, chọn chương rồi dùng cùng bộ thẻ để ôn bằng cách lật thẻ hoặc tự viết và đối chiếu. Có thể học khi chưa đăng nhập. Thành công được đo bằng số thẻ đã mở và số câu đã đối chiếu. Người học tự đánh giá nội dung.

## Các quyết định đã duyệt

| Mã | Đề xuất v1 | Tác động |
|---|---|---|
| D1 | Thêm một nút **Thẻ ghi nhớ** cạnh **Bắt đầu học** và **Tạo bộ câu hỏi** tại trang chủ thực tế `/` | Giữ tên, đích đến và độ nổi bật của hai nút cũ. Trên mobile cho phép xuống hàng |
| D2 | Lưu bộ thẻ trên trình duyệt, tách khách và từng tài khoản | Không đồng bộ bộ thẻ lên Supabase. Đăng nhập sẽ chuyển thư viện, không tự chuyển bộ thẻ của khách. Xóa dữ liệu trình duyệt sẽ mất bộ thẻ |
| D3 | Mỗi bộ có một phiên cho mỗi chế độ trong mỗi tab | Đổi chế độ giữ chương và tùy chọn xáo trộn. Nếu đích có phiên dở, cho tiếp tục phiên đó hoặc xác nhận bắt đầu lại |
| D4 | Có **Chưa nhớ**, **Ôn lại câu chưa nhập** và **Xóa phiên** | Ôn lại tạo phiên tự trả lời mới chỉ gồm các câu bỏ trống. Báo trước khi thay phần đối chiếu cũ. Xóa phiên vẫn giữ bộ thẻ |
| D5 | Nhập trùng tên tạo bộ mới với ID mới | Hiện ngày giờ nhập để phân biệt. V1 chưa có sửa, xóa hoặc chia sẻ bộ đã lưu |

## Hành trình người học

```mermaid
flowchart TD
  H[Trang chủ] --> L[Thẻ ghi nhớ]
  L --> I[Chọn file .md hoặc dán Markdown]
  I --> P[Xem trước và sửa tên]
  P -->|Có lỗi| I
  P -->|Xác nhận lưu| D[Chọn chương và thứ tự]
  L -->|Mở bộ đã lưu| D
  D --> F[Lật thẻ]
  D --> R[Tự trả lời]
  F --> S[Tổng kết]
  R --> S
  S -->|Về bộ thẻ| D
  S -->|Học lại hoặc đổi chế độ| M[Giữ phạm vi đã chọn]
  M --> F
  M --> R
```

### US1 · P1 · Nhập và mở bộ học

- **FR01** Từ trang chủ mở thư viện. Thư viện trống có nút **Nhập bộ thẻ**. Mỗi bộ đã lưu hiện tên, số chương, số thẻ và thời điểm nhập. Hiện rõ phạm vi lưu trên thiết bị.
- **FR02** Chọn file hoặc dán văn bản đều cho phép chỉnh nguồn, kiểm tra lại và đổi tên. Xem tổng số thẻ hợp lệ, lỗi, cảnh báo theo chương và xem từng thẻ. Tuân theo [hợp đồng nhập](contracts/markdown.md).
- **FR03** Chỉ lưu sau xác nhận khi hợp lệ. Hủy không ghi gì. Nếu ghi lỗi, giữ nội dung để thử lại. Lưu thành công mở màn chọn chương. Bộ không tồn tại hoặc ngoài quyền truy cập có thông báo chung và nút về danh sách.
- **Nghiệm thu độc lập** Nhập mẫu TVU qua từng cách, mở lại sau tải trang và kiểm tra 7 chương, 96 thẻ, 96 mẹo. Nhập đề A–D chỉ hiện hướng dẫn sang nhập trắc nghiệm.

### US2 · P1 · Ôn bằng lật thẻ

- **FR04** Mặc định chọn **Tất cả**, theo thứ tự file. Chọn một chương cập nhật số thẻ. Xáo trộn một lần lúc bắt đầu. Cả hai chế độ hỗ trợ bộ chỉ có một thẻ.
- **FR05** Chương và vị trí ở ngoài thẻ. Mặt trước chỉ có câu hỏi. Mặt sau ưu tiên trả lời, sau đó ví dụ và mẹo nếu có. Chạm hoặc bấm **Lật thẻ** để đổi mặt. Cuộn và chọn chữ không lật.
- **FR06** Khi focus thẻ, Space/Enter lật một lần. Mũi tên trái/phải chuyển thẻ ngoài ô nhập. Trước bị khóa ở đầu. Cho đi tiếp dù chưa lật. Chuyển thẻ luôn về mặt trước. Kết thúc ở thẻ cuối bằng nút **Kết thúc**.
- **Nghiệm thu độc lập** Chọn chương 4, xáo trộn, lật một thẻ ba lần, bỏ qua sáu thẻ khác. Tổng kết ghi “Bạn đã lật 1/7 thẻ”.

### US3 · P1 · Tự trả lời và đối chiếu

- **FR07** Ô nhiều dòng giữ nguyên dấu, khoảng trắng và xuống dòng. Enter xuống dòng. Khi có chữ ngoài khoảng trắng, bật **Xem đáp án** và Ctrl/Cmd + Enter, trừ lúc bộ gõ đang ghép ký tự. Khi trống chỉ **Chưa nhớ** cho phép mở. Dừng gõ hoặc mất focus không mở đáp án.
- **FR08** Sau khi mở, khóa bản viết, giữ câu hỏi, đặt **Bạn đã viết** sát **Đáp án tham khảo**. Nếu bỏ trống hiện “Bạn chưa nhập câu trả lời”. Xếp dọc trên mobile. Không đánh dấu đúng sai. Trước giữ nháp. Chỉ đi tiếp hoặc **Hoàn thành** khi đã mở câu hiện tại. Quay lại câu đã mở giữ nguyên đối chiếu.
- **FR09** Tổng kết số câu đã mở và số câu chưa nhập. Xem lại từng cặp. Chỉ đề xuất ôn câu chưa nhập khi có câu bỏ trống.
- **Nghiệm thu độc lập** Với hai thẻ, nhập câu đầu nhiều dòng và chọn Chưa nhớ ở câu sau. Tổng kết 2 câu đã xem, 1 câu chưa nhập. Ôn lại chỉ có câu thứ hai.

### US4 · P1 · Tiếp tục hoặc kết thúc phiên

- **FR10** Tải lại cùng tab khôi phục thứ tự, vị trí, mặt thẻ, tiến độ, nháp và phần đã mở. Nếu phiên không còn khớp, báo và cho bắt đầu lại. Nếu không lưu được phiên, cảnh báo rõ tải lại sẽ mất nháp và vẫn học được trong bộ nhớ.
- **FR11** Cả hai tổng kết có **Học lại**, **Đổi chế độ**, **Về bộ thẻ**. Học lại giữ phạm vi và tùy chọn thứ tự, đặt lại trạng thái. Khi có nguy cơ mất câu đã viết, hiện lựa chọn giữ phiên hoặc xác nhận thay thế. Hủy giữ nguyên phiên.
- **FR12** Không gửi bài tự viết qua mạng, phân tích hay lịch sử quiz. Xóa phiên, đăng xuất hoặc đóng tab kết thúc lưu nháp tương ứng. Không hiển thị đáp án ẩn trong DOM, tooltip hay cây trợ năng trước khi mở.
- **Nghiệm thu độc lập** Đang viết thì tải lại, đổi chế độ rồi quay lại. Nháp còn nguyên. Đăng xuất và đổi tài khoản không thấy nội dung trước đó.

## Điều kiện phát hành

Cả bốn câu chuyện đều bắt buộc. Đạt toàn bộ [ca nghiệm thu](quickstart.md), giữ nguyên đường dẫn và kết quả trắc nghiệm. Màn 360 px đọc đủ câu 59 khi tăng chữ, không tràn ngang. Dùng theme hiện có, hỗ trợ bàn phím và giảm chuyển động.

Ngoài v1 gồm tự chấm, AI, so khớp, điểm thưởng, xếp hạng, lịch ôn cách quãng, chuyển đề trắc nghiệm thành thẻ và đồng bộ đám mây cho Flashcards.

## Hồ sơ duyệt

[Phân tích hiện trạng](research.md) · [Kế hoạch kỹ thuật](plan.md) · [Dữ liệu và phiên](data-model.md) · [Công việc](tasks.md) · [Kiểm thử](quickstart.md)
