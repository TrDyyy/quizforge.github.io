# Hợp đồng nhập Markdown · FR02–FR03

Đầu vào là văn bản dán hoặc file .md UTF-8 và tên file tùy chọn. Loại BOM, chuẩn hóa CRLF/LF, giữ số dòng tính từ 1. Không phụ thuộc hai khoảng trắng cuối dòng.

1. H1 đầu tiên đặt tên. Nếu thiếu, dùng tên file bỏ đuôi. Khi dán không có H1, yêu cầu nhập tên trước khi lưu. Giữ tên người dùng đã sửa khi kiểm tra lại.
2. Mỗi H2 mở một chương. Chỉ tạo chương có thẻ. Thẻ trước H2 thuộc “Chưa phân chương”. Bỏ lời dẫn trước câu đầu từng chương. Gặp H2 “Tài liệu đối chiếu” hoặc “Tài liệu tham khảo” thì chốt thẻ và dừng đọc.
3. Nhãn chỉ ở đầu dòng sau khoảng trắng, có hoặc không in đậm, không phân biệt hoa thường. Câu bắt đầu bằng Câu và số nguyên dương kèm dấu chấm hoặc hai chấm. Nhận Trả lời:, Đáp án:, Ví dụ:, Mẹo:. Trả lời và Đáp án cùng một trường.
4. Nhãn đứng riêng hợp lệ. Nối dòng cho đến nhãn, câu, chương hoặc cuối nguồn. Giữ tiếng Việt, ký hiệu toán, in đậm và xuống dòng. Không tự tách ví dụ khỏi mẹo.
5. Đầu ra xem trước gồm tên gợi ý, danh sách chương và thẻ theo thứ tự, số hợp lệ, lỗi và cảnh báo theo chương. Mỗi chẩn đoán có mức độ, dòng, chương và số câu nếu có. Lỗi thiếu trường trỏ dòng mở câu. Lỗi lặp hoặc sai thứ tự trỏ dòng nhãn.
6. Chặn lưu khi thiếu tên, thiếu câu hỏi hoặc trả lời sau khi bỏ khoảng trắng, số không hợp lệ, nhãn lặp, ví dụ hoặc mẹo trước trả lời, không có thẻ hợp lệ hoặc file trắc nghiệm A–D kèm khóa. Trường hợp cuối gợi ý /import, không chuyển tự động. Không nhận nhầm chỉ vì có chữ A–D trong nội dung.
7. Ví dụ và mẹo tùy chọn, được đổi chỗ sau trả lời. Trùng số cùng chương cảnh báo kèm dòng và giữ cả hai. Chương khác được đánh số lại.
8. Chỉ hiển thị định dạng an toàn bằng văn bản và phần tử in đậm, giữ xuống dòng. Không chèn HTML thô, thực thi script hoặc tải ảnh ngoài. Bài tự viết luôn là văn bản thuần.
9. Sửa nguồn làm mất hiệu lực kết quả cũ đến khi kiểm tra lại. Không lưu một phần. Chống nhấn lưu hai lần. Hủy không ghi dữ liệu.

Mẫu tối thiểu và kết quả mong đợi có trong mục 3 và 7 của [đặc tả gốc](../../../docs/QuizForge_Flashcards_SPEC.md).
