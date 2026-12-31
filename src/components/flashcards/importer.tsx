"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseDeck } from "@/features/flashcards/parser";
import { saveDeck } from "@/features/storage/repositories/deck.repository";
import {
  panel,
  input,
  row,
  heading,
  primary,
  outline,
  Rich,
  Solution,
  deckUrl,
} from "./common";

export function Importer({ owner }: { owner: string }) {
  const router = useRouter();
  const [source, setSource] = useState(""),
    [filename, setFilename] = useState(""),
    [name, setName] = useState<string | null>(null);
  const [preview, setPreview] = useState<ReturnType<typeof parseDeck> | null>(
    null,
  );
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const title = name ?? preview?.title ?? "";
  const errors = preview?.issues.filter((i) => !i.warning).length ?? 0;
  async function save() {
    if (!preview || errors || !title.trim() || saving.current) return;
    saving.current = true;
    setBusy(true);
    try {
      const id = crypto.randomUUID();
      await saveDeck({
        ownerKey: owner,
        id,
        title: title.trim(),
        createdAt: new Date().toISOString(),
        chapters: preview.chapters,
        cards: preview.cards,
      });
      router.push(deckUrl(id));
    } catch {
      setError(
        "Chưa lưu được bộ thẻ. Kiểm tra dung lượng và tài khoản rồi thử lại.",
      );
      saving.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <div className={row + " justify-between"}>
        <h1 className={heading}>Nhập bộ thẻ</h1>
        <a
          className={outline}
          download
          href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/quizforge-mau-flashcards.md`}
        >
          Tải file mẫu (.md)
        </a>
      </div>
      <section className={panel + " space-y-4"}>
        <label className="block font-semibold">
          Chọn tệp Markdown (.md)
          <input
            disabled={busy}
            type="file"
            accept=".md"
            className="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:bg-primary/10 file:px-3 file:py-2 file:text-primary"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              setBusy(true);
              setError("");
              try {
                if (!/\.md$/i.test(file.name)) throw Error();
                const raw = new TextDecoder("utf-8", { fatal: true }).decode(
                  await file.arrayBuffer(),
                );
                setSource(raw);
                setFilename(file.name);
                setName(null);
                setPreview(parseDeck(raw, file.name));
              } catch {
                setError("Không đọc được tệp. Hãy chọn tệp .md mã hóa UTF-8.");
                setPreview(null);
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
        <label className="block font-semibold">
          Hoặc dán và chỉnh sửa Markdown
          <textarea
            disabled={busy}
            className={input + " mt-2 min-h-56 font-mono text-sm"}
            value={source}
            onChange={(e) => {
              setSource(e.target.value);
              setPreview(null);
              setError("");
            }}
            placeholder={
              "# Tên bộ thẻ\n## Chương 1\nCâu 1. Câu hỏi của bạn?\nTrả lời: Nội dung đáp án\nVí dụ: …\nMẹo: …"
            }
          />
        </label>
        <div className={row}>
          <button
            className={primary}
            disabled={busy || !source.trim()}
            onClick={() => {
              setPreview(parseDeck(source, filename));
              setError("");
            }}
          >
            Kiểm tra và xem trước
          </button>
          <Link className={outline} href="/flashcards">
            Hủy
          </Link>
        </div>
      </section>
      {error && <p role="alert">{error}</p>}
      {preview && (
        <section className={panel + " space-y-5"}>
          <label className="block font-semibold">
            Tên bộ thẻ
            <input
              disabled={busy}
              className={input + " mt-2"}
              value={title}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          {!title.trim() && <p>Hãy nhập tên bộ thẻ trước khi lưu.</p>}
          <p role="status">
            {preview.chapters.length} chương · {preview.valid} thẻ hợp lệ ·{" "}
            {errors} lỗi · {preview.issues.length - errors} cảnh báo
          </p>
          {preview.quiz && (
            <Link className={outline} href="/import">
              Nhập trắc nghiệm
            </Link>
          )}
          {preview.issues.map((issue, i) => (
            <p
              key={i}
              className={
                issue.warning ? "text-muted-foreground" : "text-destructive"
              }
            >
              {issue.warning ? "Cảnh báo" : "Lỗi"} ·{" "}
              {preview.chapters.find((c) => c.id === issue.chapterId)?.title} ·
              Dòng {issue.line} · {issue.message}
            </p>
          ))}
          {!preview.quiz &&
            preview.chapters.map((ch) => {
              const cards = preview.cards.filter((c) => c.chapterId === ch.id);
              const issues = preview.issues.filter(
                (i) => i.chapterId === ch.id,
              );
              return (
                <details
                  key={ch.id}
                  className="border-t pt-4"
                  open={ch === preview.chapters[0]}
                >
                  <summary className="cursor-pointer font-semibold">
                    {ch.title} · {preview.validByChapter.get(ch.id) ?? 0} thẻ
                    hợp lệ · {issues.filter((i) => !i.warning).length} lỗi ·{" "}
                    {issues.filter((i) => i.warning).length} cảnh báo
                  </summary>
                  {cards.map((c, i) => (
                    <details
                      key={c.id}
                      className="mt-3 rounded-xl bg-muted/40 p-4"
                      open={i === 0}
                    >
                      <summary className="cursor-pointer">
                        Câu {c.sourceNumber}. <Rich text={c.question} />
                      </summary>
                      <div className="mt-4">
                        <Solution card={c} />
                      </div>
                    </details>
                  ))}
                </details>
              );
            })}
          <button
            className={primary}
            disabled={busy || !!errors || !title.trim()}
            onClick={save}
          >
            Lưu bộ thẻ
          </button>
        </section>
      )}
    </>
  );
}
