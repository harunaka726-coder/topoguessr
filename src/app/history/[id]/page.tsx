import { Suspense } from "react";
import HistoryDetailClient from "./HistoryDetailClient";

export default function HistoryDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center p-8 text-sm text-on-surface-variant">
          …
        </div>
      }
    >
      <HistoryDetailClient />
    </Suspense>
  );
}
