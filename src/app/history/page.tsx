"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import {
  clearHistory,
  historyStats,
  loadHistory,
  type HistoryEntry,
} from "@/lib/history";
import { useI18n } from "@/lib/i18n";

function MiniMap({ entry }: { entry: HistoryEntry }) {
  const w = 160;
  const h = 90;
  const project = (c: [number, number]) => {
    const x = ((c[0] + 180) / 360) * w;
    const y = ((90 - c[1]) / 180) * h;
    return `${x},${y}`;
  };
  const ans = `${project(entry.start)} ${project(entry.end)}`;
  const guess = `${project(entry.guessStart)} ${project(entry.guessEnd)}`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-[90px] w-[160px] rounded-xl bg-surface-container"
      aria-hidden
    >
      <polyline points={ans} fill="none" stroke="#0b6b4f" strokeWidth="2.5" />
      <polyline points={guess} fill="none" stroke="#c2410c" strokeWidth="2" />
    </svg>
  );
}

export default function HistoryPage() {
  const { t } = useI18n();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  const refresh = () => setEntries(loadHistory());

  useEffect(() => {
    refresh();
  }, []);

  const stats = useMemo(() => historyStats(entries), [entries]);

  return (
    <AppShell showAd footerLinks="desktop" stickyFooter>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 md:min-h-0 md:overflow-y-auto md:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-primary">{t("history")}</h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              {t("gamesPlayed")}: {stats.count} · {t("averageScore")}:{" "}
              <span className="font-semibold text-foreground">
                {stats.average}
              </span>
              {stats.count > 0 && (
                <>
                  {" "}
                  · Best {stats.best}
                </>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-on-primary"
            >
              {t("play")}
            </Link>
            {entries.length > 0 && (
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full bg-error-container px-4 text-sm font-medium text-error"
                onClick={() => {
                  if (confirm(t("deleteConfirm"))) {
                    clearHistory();
                    refresh();
                  }
                }}
              >
                {t("deleteHistory")}
              </button>
            )}
          </div>
        </div>

        {entries.length === 0 ? (
          <p className="text-sm text-on-surface-variant">{t("noHistory")}</p>
        ) : (
          <ul className="space-y-3">
            {entries.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/history/${e.id}`}
                  className="flex flex-wrap items-center gap-4 rounded-[20px] border border-outline-variant p-3 transition hover:border-primary/40 hover:bg-surface-container/50"
                >
                  <MiniMap entry={e} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xl font-bold tabular-nums text-primary">
                      {e.score}
                      <span className="text-sm font-normal text-on-surface-variant">
                        {" "}
                        / 5000
                      </span>
                    </div>
                    <div className="text-xs text-on-surface-variant">
                      {e.lengthKm.toFixed(0)} km · {e.bearingLabel}
                    </div>
                    <div className="text-xs text-on-surface-variant">
                      {new Date(e.timestamp).toLocaleString()}
                    </div>
                    <div className="mt-1 text-xs font-medium text-primary">
                      {t("viewResult")} →
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </AppShell>
  );
}
