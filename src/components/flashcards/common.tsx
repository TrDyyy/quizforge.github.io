import type { Card } from "@/features/flashcards/parser";
import { buttonVariants } from "@/components/ui/button";
export const panel =
  "rounded-3xl border border-primary/15 bg-card p-5 shadow-sm sm:p-8";
export const input =
  "w-full rounded-xl border border-input bg-background px-4 py-3 text-base font-normal focus-visible:outline-primary";
export const primary = buttonVariants({ size: "lg", className: "h-11 px-4" });
export const outline = buttonVariants({
  size: "lg",
  variant: "outline",
  className: "h-11 px-4",
});
export const row = "flex flex-wrap items-center gap-3";
export const heading = "text-2xl font-bold tracking-tight sm:text-3xl";
export const deckUrl = (id: string) =>
  "/flashcards/deck?id=" + encodeURIComponent(id);

export function Rich({ text }: { text: string }) {
  return (
    <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
      {text
        .split(/(\*\*[^*]+\*\*)/g)
        .map((s, i) => (i % 2 ? <strong key={i}>{s.slice(2, -2)}</strong> : s))}
    </span>
  );
}
export function Solution({
  card,
  compare = false,
}: {
  card: Card;
  compare?: boolean;
}) {
  return (
    <div className="space-y-5 leading-relaxed">
      <div>
        <h3 className="mb-2 text-sm font-bold text-primary">
          {compare ? "Đáp án tham khảo" : "Trả lời"}
        </h3>
        <div className="text-lg font-medium">
          <Rich text={card.answer} />
        </div>
      </div>
      {card.example && (
        <div>
          <h3 className="font-semibold">Ví dụ</h3>
          <Rich text={card.example} />
        </div>
      )}
      {card.hint && (
        <div className="rounded-2xl bg-primary/6 p-4">
          <h3 className="mb-1 font-semibold text-primary">Mẹo</h3>
          <Rich text={card.hint} />
        </div>
      )}
    </div>
  );
}
