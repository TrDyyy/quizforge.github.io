# Dữ liệu và vòng đời

## Lưu bền

QuizForgeDB v3 bổ sung flashcardDecks với khóa id và chỉ mục theo ownerKey, createdAt. Giữ nguyên các bảng và khóa v2. Một lần thêm nguyên bộ sau xác nhận, không ghi đè ID cũ.

| Đối tượng | Trường |
|---|---|
| Deck | id, ownerKey, title, createdAt, chapters, cards |
| Chapter | id, title, thứ tự theo mảng |
| Card | id, chapterId, sourceNumber, question, answer, example?, hint? |

ID riêng biệt, không lấy số câu làm khóa. Mỗi thẻ thuộc đúng một chương của bộ. Chỉ lưu nội dung đã tách, không lưu file nguồn. ownerKey lấy từ danh tính hiện tại, dùng guest cho khách trên trình duyệt này hoặc user/UID cho tài khoản. Lọc theo ownerKey khi liệt kê, xác minh lại khi truy cập bằng ID và trước khi ghi. Không nhận ownerKey từ URL. Khi đổi danh tính, bỏ kết quả đọc bất đồng bộ của danh tính cũ.

## Phiên theo tab

Khóa sessionStorage đề xuất `quizforge-flashcards:v1:{ownerKey}:{deckId}:{mode}`. Không dùng khóa import, quiz hoặc theme hiện có.

| Phạm vi | Trạng thái |
|---|---|
| Chung | version, ownerKey, deckId, mode, chapterId hoặc tất cả, shuffle, phạm vi ôn lại nếu có, orderedCardIds, index, completed |
| study | side là front hoặc back, flippedIds duy nhất |
| recall | entries theo cardId, mỗi mục là draft với text, revealed với text cố định hoặc skipped với text rỗng |

- Lọc theo chương hoặc tập ôn lại, xáo một lần khi tạo nếu bật. Khi tiếp tục, dùng nguyên danh sách đã lưu. Kiểm tra phiên bản, chủ sở hữu, chế độ, phạm vi, ID tồn tại và duy nhất, chỉ số và trạng thái hợp lệ. Không khôi phục một phần nếu lỗi.
- Lật sang mặt sau thêm ID đúng một lần. Chuyển thẻ đặt lại mặt trước. Tổng kết đếm ID duy nhất.
- Tự trả lời bắt đầu ở draft. Chỉ dùng trim để xét rỗng. Mở đáp án chuyển sang revealed hoặc skipped và không cho sửa tiếp. Lùi từ draft giữ nội dung. Tổng đã mở gồm revealed và skipped. Tổng chưa nhập chỉ đếm skipped.
- Ghi khi tạo phiên, mỗi lần nhập, lật, mở, chuyển câu và hoàn thành. Gặp lỗi đọc/ghi thì giữ bộ nhớ trong tab, báo nguy cơ mất nháp khi tải lại. Không gửi nội dung lỗi kèm nháp.
- Tiếp tục dùng cấu hình phiên đang lưu. Bắt đầu lại dùng lựa chọn mới. Học lại giữ phạm vi hiện tại. Ôn câu chưa nhập dùng tập ID skipped. Đổi chế độ giữ chương và tùy chọn xáo trộn, kiểm tra phiên đích trước khi thay. Hủy không đổi dữ liệu.
- Xóa phiên sau xác nhận chỉ xóa khóa tương ứng. Đăng xuất xóa phiên Flashcards của tài khoản trong bộ nhớ và sessionStorage ở các tab nhận sự kiện, kể cả khi đang ở /profile. Không xóa bộ đã lưu. Không lưu nháp sang IndexedDB hoặc localStorage.
