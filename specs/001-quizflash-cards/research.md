# Căn cứ thiết kế

| Quan sát trong repo | Quyết định đề xuất |
|---|---|
| [Trang chủ](../../src/app/page.tsx) ở /, [StudySetup](../../src/components/study/study-setup.tsx) đọc tham số set | Giữ trang chủ và dùng tham số id cho bộ thẻ |
| [Next config](../../next.config.ts) xuất tĩnh, có trailingSlash và basePath. ID do trình duyệt tạo sau build | Trang tĩnh đọc query phía client. Theo hướng dẫn static-exports và use-search-params trong node_modules/next/dist/docs/01-app |
| [Dexie v2](../../src/features/storage/db.ts) và [đồng bộ](../../src/features/sync/sync-to-supabase.ts) đọc toàn bộ bảng quiz cục bộ | Thêm bảng riêng, kiểm tra chủ sở hữu khi đọc và ghi. Không đưa bộ thẻ vào questionSets |
| [SessionQuiz](../../src/components/quiz/session-quiz.tsx) ghi lịch sử và tiến độ khi nộp | Dùng bộ quản lý phiên Flashcards riêng, không gọi quiz engine |
| Mẫu TVU `docs/TVU_PPNCKH_On_nhanh_7_chuong.md` có nguồn cá nhân cuối file | Chỉ đọc cục bộ khi nghiệm thu. Không đóng gói vào public, log, snapshot hay fixture công khai |
| Lần chạy nền trước lập spec có 9 test đạt trong 6 file | Chưa chứng minh được hồi quy giao diện, dữ liệu hoặc phân quyền. Cần ghi kết quả trước và sau cùng kịch bản |

Giới hạn của lưu cục bộ là phân tách qua ứng dụng trên cùng trình duyệt. Người có quyền đọc trực tiếp bộ nhớ trình duyệt vẫn có thể xem dữ liệu. Khi cần đồng bộ nhiều thiết bị sẽ phải thiết kế quyền truy cập riêng.
