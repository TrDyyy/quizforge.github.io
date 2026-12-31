import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Deck, Card } from "@/features/flashcards/parser";
import { changeDeck } from "@/features/storage/repositories/deck.repository";
import { persist, keyFor } from "@/features/flashcards/storage";
import { input, panel, row, outline, primary } from "./common";

export function DeckEditor({ deck }: { deck: Deck }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(deck.title);
  const [cards, setCards] = useState(deck.cards);
  const [chapters, setChapters] = useState(deck.chapters);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const card = cards[index];
  const chapter = chapters.find((c) => c.id === card.chapterId)!;
  const invalid = cards.findIndex(
    (c) => !c.question.trim() || !c.answer.trim(),
  );
  const changed =
    JSON.stringify([cards, chapters]) !==
    JSON.stringify([deck.cards, deck.chapters]);
  function patch(fields: Partial<Card>) {
    setCards(cards.map((c) => (c === card ? { ...c, ...fields } : c)));
  }
  async function commit(remove = false) {
    if (
      remove &&
      !confirm(
        "Xóa bộ “" +
          deck.title +
          "” cùng mọi thẻ, đánh dấu và phiên học? Không thể hoàn tác." +
          (deck.ownerKey === "guest"
            ? ""
            : " Thao tác xóa sẽ áp dụng cho các thiết bị khác khi đồng bộ."),
      )
    )
      return;
    if (
      !remove &&
      changed &&
      !confirm(
        "Sửa nội dung sẽ xóa phiên học và nháp của bộ này. Lưu thay đổi?",
      )
    )
      return;
    setBusy(true);
    try {
      await changeDeck(
        deck,
        remove
          ? { type: "delete" }
          : {
              type: "edit",
              title,
              cards: changed ? cards : deck.cards,
              chapters: changed ? chapters : deck.chapters,
            },
      );
      if (remove || changed)
        for (const mode of ["study", "recall"] as const)
          persist(keyFor(deck.ownerKey, deck.id, mode), null);
      if (remove) router.replace("/flashcards");
      else setEditing(false);
    } catch {
      setError(
        "Không thể cập nhật. Kiểm tra dung lượng hoặc tải lại nếu bộ thẻ đã thay đổi ở tab khác.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {error && <p role="alert">{error}</p>}
      {editing ? (
        <fieldset disabled={busy} className={panel + " min-w-0 space-y-4"}>
          <label className="block font-medium">
            Tên bộ thẻ
            <input
              className={input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="block font-medium">
            Chọn thẻ để sửa
            <select
              className={input}
              value={index}
              onChange={(e) => setIndex(Number(e.target.value))}
            >
              {cards.map((c, i) => (
                <option key={c.id} value={i}>
                  {i + 1}. {c.question.slice(0, 65)}
                </option>
              ))}
            </select>
          </label>
          <label className="block font-medium">
            Tên chương
            <input
              className={input}
              value={chapter.title}
              onChange={(e) =>
                setChapters(
                  chapters.map((c) =>
                    c === chapter ? { ...c, title: e.target.value } : c,
                  ),
                )
              }
            />
          </label>
          {(
            [
              ["question", "Câu hỏi"],
              ["answer", "Trả lời"],
              ["example", "Ví dụ"],
              ["hint", "Mẹo"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block font-medium">
              {label}
              <textarea
                className={input}
                value={card[key]}
                onChange={(e) => patch({ [key]: e.target.value })}
              />
            </label>
          ))}
          <div className={row}>
            <button
              className={outline}
              onClick={() => {
                const position =
                  cards.findLastIndex((c) => c.chapterId === chapter.id) + 1;
                const sourceNumber =
                  Math.max(
                    ...cards
                      .filter((c) => c.chapterId === chapter.id)
                      .map((c) => c.sourceNumber),
                  ) + 1;
                setCards([
                  ...cards.slice(0, position),
                  {
                    id: crypto.randomUUID(),
                    chapterId: chapter.id,
                    sourceNumber,
                    question: "",
                    answer: "",
                    hint: "",
                    example: "",
                  },
                  ...cards.slice(position),
                ]);
                setIndex(position);
              }}
            >
              Thêm thẻ
            </button>
            <button
              className={outline}
              disabled={cards.length === 1}
              onClick={() => {
                if (!confirm("Bỏ thẻ này khỏi bộ khi lưu?")) return;
                const rest = cards.filter((c) => c !== card);
                setCards(rest);
                setIndex(Math.min(index, rest.length - 1));
                setChapters(
                  chapters.filter((ch) =>
                    rest.some((c) => c.chapterId === ch.id),
                  ),
                );
              }}
            >
              Bỏ thẻ này
            </button>
          </div>
          {invalid >= 0 && (
            <button
              className="text-destructive underline"
              onClick={() => setIndex(invalid)}
            >
              Thẻ {invalid + 1} cần đủ câu hỏi và trả lời
            </button>
          )}
          {(!title.trim() || chapters.some((c) => !c.title.trim())) && (
            <p>Hãy nhập đủ tên bộ thẻ và tên chương.</p>
          )}
          <div className={row}>
            <button
              className={primary}
              disabled={
                !title.trim() ||
                chapters.some((c) => !c.title.trim()) ||
                invalid >= 0
              }
              onClick={() => commit()}
            >
              Lưu thay đổi
            </button>
            <button className={outline} onClick={() => setEditing(false)}>
              Hủy
            </button>
          </div>
        </fieldset>
      ) : (
        <div className={row}>
          <button
            disabled={busy}
            className={outline}
            onClick={() => {
              setTitle(deck.title);
              setCards(deck.cards);
              setChapters(deck.chapters);
              setIndex(0);
              setEditing(true);
            }}
          >
            Chỉnh sửa bộ thẻ
          </button>
          <button
            disabled={busy}
            className="px-2 py-2 text-sm font-medium text-destructive"
            onClick={() => commit(true)}
          >
            Xóa bộ thẻ
          </button>
        </div>
      )}
    </>
  );
}
