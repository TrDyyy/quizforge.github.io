import { Suspense } from "react";
import { Workspace } from "@/components/flashcards/workspace";

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải…</p>}>
      <Workspace page="library" />
    </Suspense>
  );
}
