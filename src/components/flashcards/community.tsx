"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Globe2, ArrowRight } from "lucide-react";
import { browseDecks } from "@/features/sync/public-flashcards";
import { publicPrefix, type Publication } from "@/features/sync/public-content";
import { panel, outline, row, deckUrl } from "./common";

export function Community() {
  const [items, setItems] = useState<Publication[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    browseDecks().then(
      (list) => {
        if (active) setItems(list);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [reload]);
  return (
    <section className="space-y-4">
      <div className={row + " justify-between"}>
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Globe2 className="size-5 text-primary" />
          Bộ thẻ cộng đồng
        </h2>
        <button
          className={outline}
          disabled={!failed && !items}
          onClick={() => {
            setItems(null);
            setFailed(false);
            setReload((x) => x + 1);
          }}
        >
          Làm mới
        </button>
      </div>
      {failed ? (
        <p role="status" className="text-sm text-muted-foreground">
          Chưa tải được thư viện chung. Bạn vẫn có thể học các bộ thẻ riêng.
        </p>
      ) : !items ? (
        <p>Đang tải bộ thẻ…</p>
      ) : !items.length ? (
        <p className="text-sm text-muted-foreground">
          Chưa có bộ thẻ công khai.
        </p>
      ) : (
        items.map((item) => (
          <Link
            key={item.id}
            className={
              panel +
              " flex items-center justify-between gap-3 hover:border-primary"
            }
            href={deckUrl(publicPrefix + item.id)}
          >
            <div>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.chapter_count} chương · {item.card_count} thẻ
              </p>
            </div>
            <ArrowRight className="shrink-0 text-primary" />
          </Link>
        ))
      )}
    </section>
  );
}
