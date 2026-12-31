# QuizForge | Thẻ ghi nhớ và kiểm tra tự đối chiếu

**Đặc tả tính năng v1 · Bản đề xuất để triển khai**

Người học nhập một bộ Markdown một lần và dùng cùng nội dung theo hai cách. Khi ôn, họ lật thẻ để nhớ lại kiến thức. Khi muốn thử sức, họ gõ câu trả lời rồi mở đáp án để tự đối chiếu. QuizForge không quyết định câu trả lời tự viết đúng hay sai.

## 1. Phạm vi và tương thích

- Giữ nguyên trình nhập đề trắc nghiệm, màn hình làm bài, cách chấm, điểm, lịch sử, dữ liệu và liên kết cũ. Người dùng cũ vẫn vào thẳng các đường dẫn đã lưu được.
- Chỉ thêm lối vào tính năng mới trên `/home`. Có thể thu gọn khoảng trống hoặc nhóm lại nút nếu cần. Giữ tên, đích đến và độ nổi bật của các tác vụ hiện có. Không chuyển người dùng qua bước chọn chế độ mới trước khi làm trắc nghiệm.
- Dùng chung màu, phông chữ, điều hướng và thành phần giao diện của QuizForge. Tham khảo thao tác lật thẻ quen thuộc của Quizlet. Không cần đổi nhận diện sản phẩm.
- Tách bộ thẻ khỏi bộ đề trắc nghiệm. Không tạo đáp án A–D giả, không chuyển đổi dữ liệu cũ. Không gọi dịch vụ chấm bài, AI, so khớp từ khóa hoặc tính độ giống nhau.
- Bản đầu chưa cần lịch ôn cách quãng, điểm thưởng, bảng xếp hạng, chuyển tự động từ đề trắc nghiệm hay đồng bộ bài tự viết giữa các thiết bị.

Chưa có mã nguồn QuizForge để xác nhận kiến trúc. Các route mới, tên kiểu dữ liệu và phương án lưu bên dưới là đề xuất. Trước khi triển khai, kiểm tra router, cơ chế lưu, phân quyền và bộ kiểm thử hiện tại. Ưu tiên quy ước sẵn có của repo.

## 2. Luồng sử dụng

1. Từ `/home`, chọn **Thẻ ghi nhớ** để mở danh sách bộ thẻ. Khi chưa có bộ nào, hiển thị **Nhập bộ thẻ**.
2. Chọn tệp .md hoặc dán Markdown. Xem trước tên, số chương, số thẻ, nội dung mẫu và lỗi nếu có. Cho sửa tên trước khi lưu.
3. Mở bộ thẻ, chọn **Tất cả** hoặc một chương. Hiển thị số thẻ trong phạm vi đã chọn. Mặc định giữ thứ tự trong file, có tùy chọn **Xáo trộn**.
4. Chọn **Lật thẻ** hoặc **Tự trả lời**. Cả hai dùng chung bộ thẻ, nhưng có phiên học riêng. Không phải nhập lại file để đổi chế độ.
5. Hoàn thành phiên, người học có thể **Học lại**, **Đổi chế độ** hoặc **Về bộ thẻ**. Học lại tạo phiên mới, giữ bộ lọc chương, xóa trạng thái lật và câu trả lời trong phiên mới.

| Đường dẫn gợi ý | Nội dung |
|---|---|
| /home | Giữ màn hình hiện tại, thêm một lối vào |
| /flashcards | Danh sách bộ thẻ và thao tác nhập |
| /flashcards/:deckId | Chọn chương, thứ tự và chế độ |
| /flashcards/:deckId/study | Lật thẻ |
| /flashcards/:deckId/recall | Tự trả lời và đối chiếu |

Nếu không tìm thấy bộ thẻ hoặc người dùng không có quyền mở, hiển thị thông báo và nút về danh sách. Không tự chuyển sang trình làm bài cũ.

## 3. Hợp đồng nhập Markdown

### Mẫu hợp lệ có thể sao chép để thử

```markdown
# Ôn nhanh PPNCKH trong kinh tế · TVU

## 1 · Nền tảng và lý thuyết khoa học

**Câu 1.** Nghiên cứu khoa học là gì?
**Trả lời:** Tìm hiểu có hệ thống để tạo ra hoặc kiểm tra tri thức bằng chứng cứ.
**Mẹo:** Nghe một khách chê rạp, bạn mới có manh mối. Muốn biết khách thường chê điều gì, bạn cần thu thập và phân tích phản hồi một cách có hệ thống.

**Câu 2.** Hàn lâm nhằm mục đích gì?
**Trả lời:** Mở rộng tri thức, xây dựng và kiểm định lý thuyết.
**Ví dụ:** Nghiên cứu cách hình thành lòng trung thành với thương hiệu.
**Mẹo:** Hãy xem kết quả nghiên cứu có giúp giải thích một quy luật chung không.
```

### Quy tắc phân tích

- Đọc UTF-8, loại BOM đầu file, chuẩn hóa CRLF/LF. Không phụ thuộc hai khoảng trắng cuối dòng của Markdown. Giữ tiếng Việt, dấu toán học, nội dung in đậm và xuống dòng trong từng trường.
- Lấy tiêu đề H1 đầu tiên làm tên bộ. Nếu thiếu, dùng tên file bỏ đuôi hoặc yêu cầu nhập tên khi dán văn bản. H2 mở chương mới. Các thẻ trước H2 đầu tiên thuộc nhóm “Chưa phân chương”. Không tạo nhóm trống.
- Nhận thẻ từ nhãn đầu dòng `**Câu 1.**` hoặc `Câu 1.` với số nguyên dương. Chấp nhận dấu hai chấm thay dấu chấm. Nhận các nhãn `**Trả lời:**`, `**Mẹo:**`, `**Ví dụ:**` và dạng chữ thường không có ký hiệu in đậm. Nhận cả `Đáp án:` làm tên thay thế cho trường trả lời trong trình nhập thẻ. Không tự nhận file A–D là bộ thẻ.
- Câu hỏi và trả lời bắt buộc có nội dung sau khi bỏ khoảng trắng. Ví dụ và mẹo độc lập, tùy chọn. Nếu chỉ có Mẹo như file TVU, giữ nguyên toàn bộ đoạn đó, không tự tách hoặc tạo thêm ví dụ.
- Nhãn đứng riêng một dòng vẫn hợp lệ nếu nội dung ở các dòng tiếp theo. Dòng tiếp nối thuộc trường đang đọc cho tới nhãn tiếp theo, câu mới, tiêu đề chương hoặc cuối tệp. Chỉ nhận nhãn ở đầu dòng sau khi bỏ khoảng trắng đầu dòng. Không tách giữa câu vì có chữ “mẹo” hay “ví dụ”.
- Bỏ qua lời giới thiệu và chú thích nguồn trước câu đầu của từng chương. Khi gặp H2 **Tài liệu đối chiếu** hoặc **Tài liệu tham khảo**, chốt thẻ trước đó và bỏ qua phần nguồn. Không nối đường dẫn vào mẹo cuối, không tạo chương tài liệu.
- Giữ số câu gốc để tra cứu. Dùng ID nội bộ riêng cho từng thẻ, cho phép chương khác đánh số lại. Nếu trùng số trong cùng chương, cảnh báo kèm số dòng và giữ cả hai bản trong xem trước.
- Nếu phát hiện cấu trúc A–D kèm khóa đáp án kiểu đề cũ, hướng người dùng sang chức năng nhập trắc nghiệm. Không tự ghi dữ liệu, không thay đổi cách nhận file ở luồng cũ.
- Hiển thị Markdown bằng trình render đã lọc an toàn. Không thực thi HTML, script hoặc tải ảnh ngoài từ file. Nội dung người học gõ luôn được hiển thị dưới dạng văn bản.

### Xem trước và xử lý lỗi

Hiển thị số thẻ hợp lệ, số lỗi và cảnh báo theo chương. Cho xem từng thẻ ở dạng câu hỏi, trả lời, ví dụ, mẹo. Báo rõ vị trí, chẳng hạn “Dòng 42 · Câu 8 thiếu phần Trả lời”. Thiếu nội dung bắt buộc, nhãn lặp trong cùng thẻ, trường sai thứ tự hoặc không có thẻ hợp lệ đều chặn lưu. Ví dụ và mẹo có thể đổi thứ tự sau trả lời. Cho chỉnh văn bản rồi kiểm tra lại mà không mất nội dung. Hủy nhập không ghi dữ liệu. Chỉ lưu trọn bộ khi người dùng xác nhận. Nhập lại file cùng tên phải tạo bộ mới hoặc yêu cầu đổi tên, không âm thầm ghi đè.

## 4. Chế độ Lật thẻ

**Mặt trước** chỉ hiện câu hỏi trong thẻ. Chương và vị trí, ví dụ “Thẻ 3/14”, nằm ngoài thẻ. Không để lộ đáp án qua bản xem trước, tooltip hoặc trình đọc màn hình.

**Mặt sau** hiện lần lượt Trả lời, Ví dụ và Mẹo. Ẩn hoàn toàn mục thiếu nội dung. Phần trả lời nổi bật nhất. Nội dung dài tự giãn theo chiều cao và có thể cuộn trang, không cắt chữ hay thu nhỏ chữ để ép vừa thẻ.

- Chạm vào thẻ hoặc bấm **Lật thẻ** để đổi mặt. Lật lại để xem câu hỏi. Khi chọn văn bản hoặc cuộn, không tự lật.
- **Trước** và **Tiếp** chuyển thẻ, luôn bắt đầu ở mặt câu hỏi. Không bắt buộc lật mới được đi tiếp. Ở thẻ đầu vô hiệu hóa Trước. Ở thẻ cuối đổi Tiếp thành **Kết thúc**.
- Phím Space hoặc Enter khi thẻ có focus dùng để lật. Mũi tên trái/phải chuyển thẻ khi không nhập liệu. Không xử lý một lần bấm hai lần. Hỗ trợ giảm chuyển động theo cài đặt thiết bị.
- Cuối phiên hiển thị số thẻ khác nhau đã mở mặt sau, ví dụ “Bạn đã lật 10/14 thẻ”. Lật lại một thẻ nhiều lần chỉ tính một lần. Đây là tiến độ, không phải mức độ thuộc bài.

## 5. Chế độ Tự trả lời

**Quyết định UX đề xuất:** Người học bấm **Xem đáp án** để xác nhận đã nhập xong. Không tự hiện khi ngừng gõ, mất focus hoặc nhấn Enter xuống dòng. Mở đáp án ngay từng câu, không đợi hết bộ.

### Trước khi xem đáp án

> **Câu 2/14 · Hàn lâm nhằm mục đích gì?**
>
> [Nhập câu trả lời của bạn…]
>
> **Xem đáp án** · **Chưa nhớ**

- Dùng ô văn bản nhiều dòng, hỗ trợ tiếng Việt, dán văn bản và xuống dòng. Enter để xuống dòng. Ctrl/Cmd + Enter tương đương Xem đáp án, trừ khi bộ gõ đang ghép ký tự.
- Xem đáp án chỉ bật khi có ký tự ngoài khoảng trắng. Nút **Chưa nhớ** là lối tắt đề xuất cho người đang bí, chỉ hiện khi ô trống. Nút này mở đáp án và ghi nhận chưa nhập, không tính sai.
- Không hiển thị câu trả lời mẫu, ví dụ hoặc mẹo trước khi người học chủ động mở. Không tự chuyển câu. Có thể quay về câu trước, giữ nguyên nháp.

### Sau khi xem đáp án

> **Hàn lâm nhằm mục đích gì?**
>
> **Bạn đã viết**  
> Tìm hiểu thêm kiến thức và kiểm tra các lý thuyết.
>
> **Đáp án tham khảo**  
> Mở rộng tri thức, xây dựng và kiểm định lý thuyết.
>
> **Ví dụ**  
> Nghiên cứu cách hình thành lòng trung thành với thương hiệu.
>
> **Mẹo**  
> Hãy xem kết quả nghiên cứu có giúp giải thích một quy luật chung không.
>
> **Trước** · **Câu tiếp theo**

- Đóng băng nguyên văn bản đã nhập ở lần mở đáp án để người học đối chiếu. Khi chọn Chưa nhớ, hiển thị “Bạn chưa nhập câu trả lời”. Đặt hai nội dung sát nhau, xếp dọc trên điện thoại. Trên màn hình rộng có thể đặt cạnh nhau.
- Giữ câu hỏi trong tầm nhìn khi đối chiếu. Không tô màu đúng/sai, gạch lỗi chính tả, tính điểm, suy luận mức độ nhớ, yêu cầu tự chấm hay ghi kết quả vào lịch sử trắc nghiệm.
- Chỉ bật **Câu tiếp theo** sau khi mở đáp án. Quay lại câu đã mở thì hiển thị nguyên phần đối chiếu, không yêu cầu nhập lại. Ở câu cuối hiển thị **Hoàn thành**.
- Cuối phiên chỉ báo số câu đã xem đáp án và số câu chưa nhập. Cho xem lại từng cặp câu tự viết và đáp án trong phiên. Không hiện điểm, phần trăm đúng hay xếp loại. Đề xuất cho phép **Ôn lại câu chưa nhập** nếu có.

## 6. Dữ liệu và vòng đời phiên

Mô hình logic tham khảo, không yêu cầu đổi stack hay cấu trúc đề trắc nghiệm hiện tại.

```ts
type Card = {
  id: string
  chapterId: string
  sourceNumber: number
  question: string
  answer: string
  example?: string
  hint?: string
}
type Deck = {
  id: string
  title: string
  chapters: { id: string, title: string }[]
  cards: Card[]
}
type RecallEntry =
  | { state: "draft", text: string }
  | { state: "revealed", text: string }
  | { state: "skipped", text: "" }
type SessionBase = {
  deckId: string
  orderedCardIds: string[]
  index: number
  completed: boolean
}
type StudySession = SessionBase & {
  mode: "study"
  side: "front" | "back"
  flippedIds: string[]
}
type RecallSession = SessionBase & {
  mode: "recall"
  entries: Record<string, RecallEntry>
}
```

- Lưu bộ thẻ theo cơ chế lưu nội dung hiện tại, tách loại dữ liệu và phạm vi người dùng. Nếu app chỉ chạy cục bộ, có thể dùng IndexedDB cho bộ thẻ. Không sửa khóa lưu trữ của quiz cũ.
- Tạo danh sách ID sau khi lọc chương. Nếu xáo trộn, thực hiện đúng một lần khi tạo phiên. Quay lại hoặc tải lại không đổi thứ tự. Với một thẻ vẫn lật, mở đáp án và hoàn thành bình thường.
- Đề xuất giữ phiên trong sessionStorage theo người dùng, bộ thẻ và chế độ. Lưu nháp khi nhập, lưu ngay khi đổi câu hoặc mở đáp án. Khi tải lại cùng tab, khôi phục đúng câu, mặt thẻ, nháp và trạng thái đã mở. Nếu dữ liệu bộ thẻ đã thay đổi khiến ID mất hiệu lực, báo phiên cũ không còn khớp và cho bắt đầu lại.
- Giữ câu tự viết trong tab để xem lại tới khi học lại, xóa phiên, đăng xuất hoặc đóng tab. Không gửi nội dung này tới máy chủ chấm bài hay công cụ phân tích. Trước khi thay thế phiên còn nháp, cho chọn tiếp tục hoặc bắt đầu lại. Nếu trình duyệt không cho lưu phiên, cho học trong bộ nhớ và báo rõ tải lại sẽ mất nháp.

## 7. Kiểm thử nghiệm thu

Dùng file **TVU_PPNCKH_On_nhanh_7_chuong.md** làm mẫu chính. Đã đếm trực tiếp số cụm Câu hỏi / Trả lời / Mẹo trong bản Markdown hiện tại. Các con số dưới đây là kết quả mong đợi khi triển khai.

| Chương | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Thẻ | 14 | 13 | 26 | 7 | 15 | 12 | 9 | **96** |

| ID | Thao tác | Kết quả bắt buộc |
|---|---|---|
| I01 | Nhập file TVU bằng cả hai cách | 7 chương, 96 thẻ, 96 mẹo. Không có thẻ từ lời dẫn hoặc tài liệu đối chiếu. Câu 96 không dính URL. |
| I02 | Nhập mẫu ở mục 3 | 2 thẻ. Thẻ đầu chỉ có mẹo, thẻ sau có cả ví dụ và mẹo. Không tạo nhãn rỗng. |
| I03 | Dùng CRLF, bỏ khoảng trắng cuối dòng, thêm trả lời nhiều dòng và dấu in đậm | Nội dung, tiếng Việt và số thẻ không đổi ngoài phần vừa thêm. |
| I04 | Xóa trả lời một câu rồi nhập | Nêu đúng câu và dòng, không lưu bộ thiếu. Sửa lại có thể lưu. |
| I05 | Nhập thẻ chỉ có câu hỏi và trả lời, sau đó thử file A–D | Thẻ hợp lệ hiển thị gọn. File đề cũ được hướng về luồng trắc nghiệm. |
| F01 | Chọn chương 4, xáo trộn, lật đi lật lại, chuyển thẻ | Chỉ có 7 thẻ duy nhất, thẻ mới ở mặt trước, không đếm lặp. |
| F02 | Xem câu 59 trên màn hình rộng 360 px, tăng cỡ chữ và cuộn | Đọc đủ 13 mục, không tràn ngang, cuộn không kích hoạt lật. |
| R01 | Gõ nhiều dòng, dừng gõ, đổi focus rồi bấm Xem đáp án | Chỉ lúc bấm mới mở đáp án. Bản tự viết giữ dấu và xuống dòng. |
| R02 | Thử câu trùng nguyên văn, câu khác hoàn toàn, câu chỉ có khoảng trắng | Hai câu đầu có cùng cách hiển thị trung tính. Câu trắng chỉ mở được bằng Chưa nhớ. |
| R03 | Quay lại, tải lại giữa phiên và hoàn thành | Khôi phục đúng nháp và câu đã mở. Tổng kết không có điểm hoặc tỷ lệ đúng. |
| R04 | Theo dõi request, sự kiện và lịch sử khi kết thúc phiên | Không gọi chấm bài, không gửi văn bản tự viết, không phát sinh lượt thi trắc nghiệm. |
| G01 | Dùng một bộ QuizForge A–D cũ trước và sau cập nhật với cùng lựa chọn | Nhập đề, làm bài, chấm điểm, xem kết quả và lịch sử cho kết quả như bản cũ. |
| G02 | Mở liên kết cũ và kiểm tra /home trên điện thoại lẫn máy tính | Đường dẫn cũ còn hoạt động. Không thêm bước bắt buộc cho người dùng trắc nghiệm. |

## 8. Thứ tự triển khai đề xuất

1. Ghi nhận hành vi quiz cũ bằng kiểm thử hồi quy. Tạo dữ liệu thử tối giản từ mục 3, tránh đưa liên kết tài liệu cá nhân vào repo công khai.
2. Viết bộ phân tích Markdown độc lập, kiểm thử số lượng và nội dung, sau đó làm màn nhập và lưu bộ thẻ.
3. Xây màn chọn chương, quản lý phiên và hiển thị đáp án dùng chung. Hoàn thiện Lật thẻ trước, tiếp theo là Tự trả lời.
4. Thêm lối vào trên /home, chạy các ca nghiệm thu và kiểm thử hồi quy. Chỉ coi là hoàn thành khi cả hai chế độ hoạt động trên cùng một bộ thẻ và trắc nghiệm cũ vẫn cho kết quả như trước.
