"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Globe2 } from "lucide-react";
import { liveQuery } from "dexie";
import { listDecks } from "@/features/storage/repositories/deck.repository";
import {
  ownPublications,
  publish,
  unpublish,
  type Listing,
} from "@/features/sync/public-flashcards";
import { publicPrefix } from "@/features/sync/public-content";
import type { Deck } from "@/features/flashcards/parser";
import { primary, outline, row, deckUrl } from "../flashcards/common";

export function PublicDecks({ owner }: { owner: string }) {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [published, setPublished] = useState<Listing[] | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const sub = liveQuery(() => listDecks(owner)).subscribe({
      next: setDecks,
      error: () => setNotice("Không mở được thư viện trên máy."),
    });
    return () => sub.unsubscribe();
  }, [owner]);
  useEffect(() => {
    let active = true;
    ownPublications(owner).then(
      (items) => {
        if (active) setPublished(items);
      },
      () => {
        if (active)
          setNotice(
            "Không tải được danh sách đã đăng. Kiểm tra mạng và migration published_flashcards.",
          );
      },
    );
    return () => {
      active = false;
    };
  }, [owner, refresh]);
  async function act(deck?: Deck, old?: Listing) {
    const action = deck
      ? old
        ? "Cập nhật bản công khai"
        : "Đăng công khai"
      : "Gỡ công khai";
    if (
      !confirm(
        action +
          " “" +
          (deck?.title ?? old?.title) +
          "”? " +
          (deck
            ? "Mọi người đều có thể xem câu hỏi, đáp án, ví dụ và mẹo."
            : "Bản riêng vẫn được giữ."),
      )
    )
      return;
    setBusy(true);
    try {
      if (deck) await publish(owner, deck, old);
      else if (old) await unpublish(owner, old);
      setNotice(action + " thành công.");
    } catch {
      setNotice(
        "Không thể thực hiện. Kiểm tra quyền admin, kết nối và phiên bản mới nhất.",
      );
    } finally {
      setBusy(false);
      setPublished(null);
      setRefresh((x) => x + 1);
    }
  }
  const local = new Map(decks.map((d) => [d.id, d]));
  const shared = new Map(published?.map((d) => [d.id, d]));
  const ids = new Set([...shared.keys(), ...local.keys()]);
  return (
    <section className="mt-10 space-y-4 border-t border-border pt-8 [overflow-wrap:anywhere]">
      <div className={row + " justify-between"}>
        <h2 className="text-2xl font-bold">Đăng bộ thẻ cho mọi người</h2>
        <Link href="/flashcards/import" className={outline}>
          Nhập bộ thẻ mới
        </Link>
      </div>
      <p className="text-sm text-muted-foreground">
        Chỉ bản bạn đăng mới hiện trong thư viện cộng đồng. Sau khi chỉnh sửa bộ
        riêng, chọn Cập nhật bản công khai. Dấu sao và bài tự viết luôn riêng
        tư.
      </p>
      {notice && <p role="status">{notice}</p>}
      {!published ? (
        notice && (
          <button
            className={outline}
            onClick={() => {
              setNotice("");
              setRefresh((x) => x + 1);
            }}
          >
            Tải lại danh sách
          </button>
        )
      ) : !ids.size ? (
        <p>Chưa có bộ thẻ. Nhập bộ mới hoặc tải bộ riêng từ cloud.</p>
      ) : (
        Array.from(ids, (id) => {
          const deck = local.get(id),
            old = shared.get(id);
          return (
            <article
              key={id}
              className="space-y-3 rounded-xl border bg-card p-4"
            >
              <h3 className="font-semibold">{deck?.title ?? old?.title}</h3>
              {old ? (
                <Link
                  className="block text-sm font-medium text-primary underline"
                  href={deckUrl(publicPrefix + id)}
                >
                  Đang công khai · {old.title}
                </Link>
              ) : (
                <p className="text-sm text-muted-foreground">Chưa công khai</p>
              )}
              <div className={row}>
                {deck && (
                  <>
                    <Link className={outline} href={deckUrl(id)}>
                      Mở bản riêng
                    </Link>
                    <button
                      className={primary}
                      disabled={busy}
                      onClick={() => act(deck, old)}
                    >
                      <Globe2 />
                      {old ? "Cập nhật bản công khai" : "Đăng công khai"}
                    </button>
                  </>
                )}
                {old && (
                  <button
                    className={outline}
                    disabled={busy}
                    onClick={() => act(undefined, old)}
                  >
                    Gỡ công khai
                  </button>
                )}
              </div>
            </article>
          );
        })
      )}
    </section>
  );
}
