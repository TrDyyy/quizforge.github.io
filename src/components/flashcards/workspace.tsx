"use client";
import { deckSyncMessage } from "@/features/sync/flashcards";
import { Community } from "./community";
import { fetchPublished } from "@/features/sync/public-flashcards";
import { publicPrefix } from "@/features/sync/public-content";
import { withPersonalStars } from "@/features/storage/repositories/deck.repository";
import { liveQuery } from "dexie";
import { DeckEditor } from "./editor";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useState } from "react";
import { Layers, Plus, ArrowRight } from "lucide-react";
import { ThemeControls } from "@/components/theme-controls";
import { Identity } from "./identity";
import { Importer } from "./importer";
import { Player } from "./player";
import {
  listDecks,
  getDeck,
} from "@/features/storage/repositories/deck.repository";
import type { Deck } from "@/features/flashcards/parser";
import {
  createSession,
  scope,
  type Mode,
  type Session,
} from "@/features/flashcards/session";
import { keyFor, persist, readSession } from "@/features/flashcards/storage";
import {
  panel,
  input,
  row,
  heading,
  primary,
  outline,
  deckUrl,
} from "./common";

type Page = "library" | "import" | "deck" | Mode;
export function Workspace({ page }: { page: Page }) {
  const owner = useContext(Identity),
    id = useSearchParams().get("id") ?? "";
  return (
    <main className="learning-canvas min-h-dvh px-4 py-6 [overflow-wrap:anywhere]">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-xl font-bold">
            Quiz<span className="text-primary">Forge</span>
          </Link>
          <ThemeControls />
        </header>
        <nav className="flex flex-wrap gap-3 text-sm font-semibold text-primary">
          <Link href={page === "library" ? "/" : "/flashcards"}>
            ← {page === "library" ? "Trang chủ" : "Thẻ ghi nhớ"}
          </Link>
          {(page === "study" || page === "recall") && id && (
            <Link href={deckUrl(id)}>Về bộ thẻ</Link>
          )}
        </nav>
        {!owner ? (
          <p>Đang tải…</p>
        ) : page === "import" ? (
          <Importer key={owner} owner={owner} />
        ) : (
          <Library
            key={JSON.stringify([owner, id, page])}
            owner={owner}
            id={id}
            page={page}
          />
        )}
      </div>
    </main>
  );
}
function Library({
  owner,
  id,
  page,
}: {
  owner: string;
  id: string;
  page: Exclude<Page, "import">;
}) {
  const [decks, setDecks] = useState<Deck[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    let sub: { unsubscribe: () => void } | undefined;
    async function load() {
      const shared = page !== "library" && id.startsWith(publicPrefix);
      const published = shared ? await fetchPublished(id, owner) : undefined;
      if (!active) return;
      sub = liveQuery(async (): Promise<(Deck | undefined)[]> => {
        if (page === "library") return listDecks(owner);
        if (shared)
          return [published ? await withPersonalStars(published) : undefined];
        return [await getDeck(owner, id)];
      }).subscribe({
        next: (result) => setDecks(result.filter((d): d is Deck => !!d)),
        error: () => setFailed(true),
      });
    }
    load().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
      sub?.unsubscribe();
    };
  }, [owner, id, page]);
  if (failed && id.startsWith(publicPrefix))
    return (
      <p role="alert">
        Không tải được bộ thẻ công khai. Kiểm tra kết nối rồi thử lại.{" "}
        <Link className={outline} href="/flashcards">
          Về danh sách
        </Link>
      </p>
    );
  if (failed)
    return (
      <p role="alert">
        Không mở được bộ nhớ trình duyệt. Hãy kiểm tra quyền lưu dữ liệu rồi tải
        lại.
      </p>
    );
  if (!decks) return <p>Đang mở thư viện…</p>;
  if (page === "library")
    return (
      <>
        <div className={row + " justify-between"}>
          <h1 className={heading}>Thẻ ghi nhớ</h1>
          <Link className={primary} href="/flashcards/import">
            <Plus />
            Nhập bộ thẻ
          </Link>
        </div>
        {owner === "guest" ? (
          <p className="text-sm text-muted-foreground">
            Bộ thẻ khách chỉ lưu trên trình duyệt này.{" "}
            <Link
              className="font-medium text-primary underline"
              href="/profile"
            >
              Đăng nhập
            </Link>{" "}
            trước khi nhập bộ thẻ cần đồng bộ.
          </p>
        ) : (
          <CloudSync owner={owner} />
        )}
        <Community />
        <h2 className="text-xl font-bold">Bộ thẻ của tôi</h2>
        {!decks.length && (
          <div className={panel + " py-14 text-center"}>
            <Layers className="mx-auto mb-4 size-12 text-primary" />
            <h2 className="text-xl font-bold">Chưa có bộ thẻ nào</h2>
            <p className="mt-2 text-muted-foreground">
              Nhập một tệp Markdown để lật thẻ hoặc tự viết câu trả lời.
            </p>
          </div>
        )}
        {decks.map((d) => (
          <Link
            className={
              panel +
              " flex items-center justify-between gap-3 hover:border-primary"
            }
            href={deckUrl(d.id)}
            key={d.id}
          >
            <div>
              <h2 className="text-xl font-semibold">{d.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {d.chapters.length} chương · {d.cards.length} thẻ ·{" "}
                {new Date(d.createdAt).toLocaleString("vi-VN")}
              </p>
            </div>
            <ArrowRight className="shrink-0 text-primary" />
          </Link>
        ))}
      </>
    );
  const deck = decks[0];
  if (!deck)
    return (
      <p>
        Không tìm thấy bộ thẻ hoặc bạn không có quyền truy cập.{" "}
        <Link className={outline} href="/flashcards">
          Về danh sách
        </Link>
      </p>
    );
  return <DeckView key={deck.revision ?? 0} deck={deck} page={page} />;
}
function DeckView({ deck, page }: { deck: Deck; page: "deck" | Mode }) {
  const router = useRouter();
  const [chapter, setChapter] = useState(""),
    [shuffle, setShuffle] = useState(false);
  const [saved, setSaved] = useState(() => ({
    study: readSession(deck, "study"),
    recall: readSession(deck, "recall"),
  }));
  const [pending, setPending] = useState<Session | null>(null);
  function update(mode: Mode, s: Session | null) {
    const ok = persist(keyFor(deck.ownerKey, deck.id, mode), s);
    setSaved((prev) => ({
      ...prev,
      [mode]: { session: s, volatile: !ok, invalid: false },
    }));
  }
  function open(mode: Mode) {
    if (mode !== page)
      router.push("/flashcards/" + mode + "?id=" + encodeURIComponent(deck.id));
    setPending(null);
  }
  function start(next: Session, replace = false) {
    const old = saved[next.mode];
    if (
      !replace &&
      (old.invalid ||
        (old.session && (!old.session.done || next.mode === "recall")))
    ) {
      setPending(next);
      return;
    }
    update(next.mode, next);
    open(next.mode);
    window.scrollTo(0, 0);
  }
  function remove(mode: Mode) {
    if (
      window.confirm(
        "Xóa phiên và nội dung trong phiên này? Bộ thẻ vẫn được giữ.",
      )
    ) {
      update(mode, null);
      if (page !== "deck") router.replace(deckUrl(deck.id));
    }
  }
  const active = page === "deck" ? null : saved[page].session;
  const [onlyStars, setOnlyStars] = useState(false);
  const ids = scope(deck, chapter);
  const stars = new Set(deck.stars);
  const marked = ids.filter((id) => stars.has(id));
  const count = onlyStars ? marked.length : ids.length;
  return (
    <>
      {(saved.study.volatile || saved.recall.volatile) && (
        <p role="alert" className="rounded-xl bg-muted p-4">
          Không lưu được phiên. Bạn vẫn có thể học, nhưng tải lại sẽ mất tiến độ
          và nháp.
        </p>
      )}
      {pending ? (
        <section className={panel + " space-y-4"}>
          <h2 className={heading}>
            {saved[pending.mode].invalid
              ? "Phiên cũ không còn khớp"
              : "Đã có phiên " +
                (pending.mode === "study" ? "lật thẻ" : "tự trả lời")}
          </h2>
          <p>Bắt đầu lại sẽ thay thế tiến độ và câu trả lời của phiên này.</p>
          <div className={row}>
            {saved[pending.mode].session && (
              <button className={primary} onClick={() => open(pending.mode)}>
                {saved[pending.mode].session?.done ? "Xem lại" : "Tiếp tục"}
              </button>
            )}
            <button className={outline} onClick={() => start(pending, true)}>
              Bắt đầu lại
            </button>
            <button className={outline} onClick={() => setPending(null)}>
              Hủy
            </button>
          </div>
        </section>
      ) : active ? (
        <Player
          deck={deck}
          session={active}
          update={(s) => update(s.mode, s)}
          start={start}
          remove={() => remove(active.mode)}
        />
      ) : (
        <>
          <h1 className={heading}>{deck.title}</h1>
          {deck.publication && (
            <p className="text-sm text-muted-foreground">
              Bộ thẻ cộng đồng · Dấu sao của bạn chỉ lưu trên trình duyệt này.
            </p>
          )}
          {page === "deck" && !deck.publication && (
            <DeckEditor key={deck.title} deck={deck} />
          )}
          {page !== "deck" && (
            <p>
              {saved[page].invalid
                ? "Phiên cũ không còn khớp."
                : "Chưa có phiên học."}{" "}
              Chọn cấu hình để bắt đầu.
            </p>
          )}
          <section className={panel + " space-y-6"}>
            <label className="block font-semibold">
              Chọn chương
              <select
                className={input + " mt-2"}
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
              >
                <option value="">Tất cả</option>
                {deck.chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <div className={row + " justify-between"}>
              <strong>{count} thẻ</strong>
              <label className={row}>
                <input
                  type="checkbox"
                  className="size-5 accent-primary"
                  checked={onlyStars}
                  onChange={(e) => setOnlyStars(e.target.checked)}
                />
                Đã đánh dấu ({marked.length})
              </label>
              <label className={row}>
                <input
                  type="checkbox"
                  className="size-5 accent-primary"
                  checked={shuffle}
                  onChange={(e) => setShuffle(e.target.checked)}
                />
                Xáo trộn
              </label>
            </div>
            <div className={row}>
              <button
                className={primary}
                disabled={!count}
                onClick={() =>
                  start(
                    createSession(
                      deck,
                      "study",
                      chapter,
                      shuffle,
                      onlyStars ? marked : undefined,
                    ),
                  )
                }
              >
                Lật thẻ
              </button>
              <button
                className={outline}
                disabled={!count}
                onClick={() =>
                  start(
                    createSession(
                      deck,
                      "recall",
                      chapter,
                      shuffle,
                      onlyStars ? marked : undefined,
                    ),
                  )
                }
              >
                Tự trả lời
              </button>
            </div>
          </section>
          {(["study", "recall"] as const).map((mode) => {
            const s = saved[mode].session;
            return (
              s && (
                <div className={row} key={mode}>
                  <button className={outline} onClick={() => open(mode)}>
                    {s.done ? "Xem lại" : "Tiếp tục"} ·{" "}
                    {mode === "study" ? "Lật thẻ" : "Tự trả lời"} ·{" "}
                    {s.index + 1}/{s.ids.length}
                  </button>
                  <button
                    className="text-sm underline"
                    onClick={() => remove(mode)}
                  >
                    Xóa phiên
                  </button>
                </div>
              )
            );
          })}
        </>
      )}
    </>
  );
}

function CloudSync({ owner }: { owner: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <section className="space-y-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
      <div className={row + " justify-between"}>
        <p className="text-sm font-medium">Thư viện riêng của tài khoản</p>
        <button
          className={outline}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setMessage("");
            try {
              setMessage(await deckSyncMessage("both", owner));
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Đang đồng bộ…" : "Đồng bộ thẻ"}
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        Nhận và gửi bộ thẻ, dấu sao và thao tác xóa. Bài tự viết chỉ nằm trong
        tab. Bấm đồng bộ trên từng thiết bị sau khi thay đổi.
      </p>
      {message && (
        <p role="status" className="text-sm font-medium">
          {message}
        </p>
      )}
    </section>
  );
}
