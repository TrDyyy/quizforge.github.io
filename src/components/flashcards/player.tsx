import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { changeDeck } from "@/features/storage/repositories/deck.repository";
import { RotateCw, Star } from "lucide-react";
import type { Deck, Card } from "@/features/flashcards/parser";
import {
  rate,
  reviewCounts,
  answer,
  createSession,
  flip,
  move,
  type Session,
} from "@/features/flashcards/session";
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

function Compare({ card, text }: { card: Card; text: string }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="rounded-xl bg-muted/60 p-4">
        <h3 className="mb-2 text-sm font-semibold">Bạn đã viết</h3>
        <p className="whitespace-pre-wrap">
          {text || "Bạn chưa nhập câu trả lời"}
        </p>
      </div>
      <Solution card={card} compare />
    </div>
  );
}
function FlipCard({
  card,
  back,
  toggle,
}: {
  card: Card;
  back: boolean;
  toggle: () => void;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const [visibleBack, setVisibleBack] = useState(back);

  useLayoutEffect(() => {
    const node = surface.current;
    if (!node || visibleBack === back) return;
    if (
      !node.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      // Keep the initial render and reduced-motion flips instantaneous.
      const frame = requestAnimationFrame(() => setVisibleBack(back));
      return () => cancelAnimationFrame(frame);
    }

    // Swap content edge-on so the hidden face is never pre-rendered.
    const direction = back ? 1 : -1;
    const face = {
      transform: "perspective(1600px) rotateY(0deg) scale(1)",
      filter: "brightness(1)",
    };
    const edge = (sign: number) => ({
      transform: `perspective(1600px) rotateY(${sign * 90}deg) scale(.96)`,
      filter: "brightness(.82)",
    });
    const outgoing = node.animate([face, edge(direction)], {
      duration: 180,
      easing: "ease-in",
      fill: "forwards",
    });
    outgoing.onfinish = () => {
      setVisibleBack(back);
    };
    return () => {
      outgoing.onfinish = null;
      outgoing.cancel();
    };
  }, [back, visibleBack]);

  const previousFace = useRef(visibleBack);
  useLayoutEffect(() => {
    if (previousFace.current === visibleBack) return;
    previousFace.current = visibleBack;
    const node = surface.current;
    if (
      !node?.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const incoming = node.animate(
      [
        {
          transform: `perspective(1600px) rotateY(${visibleBack ? -90 : 90}deg) scale(.96)`,
          filter: "brightness(.82)",
        },
        {
          transform: "perspective(1600px) rotateY(0deg) scale(1)",
          filter: "brightness(1)",
        },
      ],
      { duration: 230, easing: "ease-out" },
    );
    return () => incoming.cancel();
  }, [visibleBack, back]);

  const origin = useRef<{ x: number; y: number; scroll: number } | null>(null);
  return (
    <div
      ref={surface}
      role="button"
      tabIndex={0}
      className={
        panel +
        " flex min-h-72 cursor-pointer flex-col justify-center border-2 focus-visible:outline-primary hover:border-primary/40"
      }
      onPointerDown={(e) => {
        origin.current = { x: e.clientX, y: e.clientY, scroll: window.scrollY };
      }}
      onPointerCancel={() => {
        origin.current = null;
      }}
      onClick={(e) => {
        const p = origin.current;
        if (
          e.detail &&
          (!p ||
            Math.hypot(e.clientX - p.x, e.clientY - p.y) > 7 ||
            p.scroll !== window.scrollY ||
            window.getSelection()?.toString())
        )
          return;
        toggle();
      }}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) toggle();
        }
      }}
    >
      <div>
        {visibleBack ? (
          <Solution card={card} />
        ) : (
          <div className="text-center text-2xl font-semibold leading-relaxed">
            <Rich text={card.question} />
          </div>
        )}
      </div>
    </div>
  );
}

export function Player({
  deck,
  session: s,
  update,
  start,
  remove,
}: {
  deck: Deck;
  session: Session;
  update: (s: Session) => void;
  start: (s: Session) => void;
  remove: () => void;
}) {
  const cards = new Map(deck.cards.map((c) => [c.id, c]));
  const id = s.ids[s.index],
    card = cards.get(id)!,
    entry = s.entries[id],
    text = entry?.text ?? "";
  const study = s.mode === "study",
    last = s.index === s.ids.length - 1,
    opened = entry && entry.state !== "draft";
  const [starError, setStarError] = useState(false);
  const starred = deck.stars?.includes(id) ?? false;
  function go(delta: 1 | -1) {
    const next = move(s, delta);
    if (next !== s) {
      update(next);
      window.scrollTo(0, 0);
    }
  }
  useEffect(() => {
    if (!study || s.done) return;
    const handle = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.isComposing ||
        e.defaultPrevented ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,textarea,select,[contenteditable]"))
      )
        return;
      if (e.key === "ArrowLeft" || (e.key === "ArrowRight" && !last)) {
        e.preventDefault();
        const next = move(s, e.key === "ArrowLeft" ? -1 : 1);
        if (next !== s) {
          update(next);
          window.scrollTo(0, 0);
        }
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, [study, last, s, update]);
  if (s.done) {
    const { known, again, unrated } = reviewCounts(s);
    const skipped = s.ids.filter((key) => s.entries[key]?.state === "skipped");
    return (
      <>
        <section className={panel + " space-y-5"}>
          <h1 className={heading}>Hoàn thành phiên học</h1>
          <p>
            {study
              ? "Bạn đã lật " + s.flipped.length + "/" + s.ids.length + " thẻ"
              : "Đã xem đáp án " +
                s.ids.length +
                " câu · " +
                skipped.length +
                " câu chưa nhập"}
          </p>
          {study && (
            <div className="space-y-4">
              <div className={row}>
                <span>Đã nhớ: {known}</span>
                <span>Chưa nhớ: {again.length}</span>
                <span>Chưa đánh giá: {unrated}</span>
              </div>
              {!!again.length && (
                <button
                  className={primary}
                  onClick={() =>
                    start(
                      createSession(deck, "study", s.chapter, s.shuffle, again),
                    )
                  }
                >
                  Ôn lại {again.length} thẻ chưa nhớ
                </button>
              )}
            </div>
          )}
          <div className={row}>
            <button
              className={primary}
              onClick={() =>
                start(
                  createSession(deck, s.mode, s.chapter, s.shuffle, s.subset),
                )
              }
            >
              Học lại
            </button>
            <button
              className={outline}
              onClick={() =>
                start(
                  createSession(
                    deck,
                    study ? "recall" : "study",
                    s.chapter,
                    s.shuffle,
                    s.subset,
                  ),
                )
              }
            >
              Đổi chế độ
            </button>
            {!!skipped.length && (
              <button
                className={outline}
                onClick={() =>
                  start(
                    createSession(
                      deck,
                      "recall",
                      s.chapter,
                      s.shuffle,
                      skipped,
                    ),
                  )
                }
              >
                Ôn lại câu chưa nhập
              </button>
            )}
            <Link className={outline} href={deckUrl(deck.id)}>
              Về bộ thẻ
            </Link>
            <button className="text-sm underline" onClick={remove}>
              Xóa phiên
            </button>
          </div>
        </section>
        {!study &&
          s.ids.map((key, i) => {
            const c = cards.get(key)!;
            return (
              <details className={panel} key={key}>
                <summary className="cursor-pointer font-semibold">
                  Câu {i + 1}. <Rich text={c.question} />
                </summary>
                <div className="mt-5">
                  <Compare card={c} text={s.entries[key].text} />
                </div>
              </details>
            );
          })}
      </>
    );
  }
  const reveal = () => update(answer(s, "revealed", text));
  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{deck.title}</h1>
          <button
            className={outline}
            aria-label="Đánh dấu thẻ"
            aria-pressed={starred}
            onClick={async () => {
              setStarError(false);
              try {
                await changeDeck(deck, { type: "star", id });
              } catch {
                setStarError(true);
              }
            }}
          >
            <Star className={starred ? "fill-current" : ""} />
          </button>
        </div>
        {starError && <p role="alert">Không lưu được đánh dấu. Hãy thử lại.</p>}
        <div className={row + " justify-between text-sm"}>
          <span>
            {deck.chapters.find((ch) => ch.id === card.chapterId)?.title}
          </span>
          <strong aria-live="polite">
            {study ? "Thẻ" : "Câu"} {s.index + 1}/{s.ids.length}
          </strong>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-primary/10">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: ((s.index + 1) * 100) / s.ids.length + "%" }}
          />
        </div>
      </div>
      {study ? (
        <FlipCard
          key={id}
          card={card}
          back={s.back}
          toggle={() => update(flip(s))}
        />
      ) : (
        <section className={panel + " space-y-6"} key={id}>
          <h2 className="text-xl font-semibold leading-relaxed">
            <Rich text={card.question} />
          </h2>
          {opened ? (
            <Compare card={card} text={text} />
          ) : (
            <>
              <textarea
                className={input + " min-h-40"}
                aria-label="Câu trả lời của bạn"
                placeholder="Nhập câu trả lời của bạn…"
                value={text}
                onChange={(e) => update(answer(s, "draft", e.target.value))}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    (e.ctrlKey || e.metaKey) &&
                    !e.nativeEvent.isComposing &&
                    !e.repeat &&
                    text.trim()
                  ) {
                    e.preventDefault();
                    reveal();
                  }
                }}
              />
              <div className={row}>
                <button
                  className={primary}
                  disabled={!text.trim()}
                  onClick={reveal}
                >
                  Xem đáp án
                </button>
                {!text.trim() && (
                  <button
                    className={outline}
                    onClick={() => update(answer(s, "skipped", ""))}
                  >
                    Chưa nhớ
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      )}
      {study && s.back && (
        <div className="grid grid-cols-2 gap-3">
          {(["again", "known"] as const).map((value) => (
            <button
              key={value}
              aria-pressed={s.ratings[id] === value}
              className={s.ratings[id] === value ? primary : outline}
              onClick={() => update(rate(s, value))}
            >
              {value === "again" ? "Chưa nhớ" : "Đã nhớ"}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button className={outline} disabled={!s.index} onClick={() => go(-1)}>
          Trước
        </button>
        {study && (
          <button className={primary} onClick={() => update(flip(s))}>
            <RotateCw />
            Lật thẻ
          </button>
        )}
        <button
          className={study ? outline : primary}
          disabled={!study && !opened}
          onClick={() => go(1)}
        >
          {study
            ? last
              ? "Kết thúc"
              : "Tiếp"
            : last
              ? "Hoàn thành"
              : "Câu tiếp theo"}
        </button>
      </div>
    </>
  );
}
