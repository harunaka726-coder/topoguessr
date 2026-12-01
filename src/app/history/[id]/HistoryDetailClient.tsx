"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import ElevationChart from "@/components/ElevationChart";
import GameMap from "@/components/GameMap";
import { buildElevationProfile } from "@/lib/elevation";
import { getHistoryById, type HistoryEntry } from "@/lib/history";
import { useI18n } from "@/lib/i18n";
import type { ElevationProfile } from "@/lib/types";

export default function HistoryDetailClient() {
  const { t } = useI18n();
  const params = useParams();
  const id = String(params.id ?? "");
  const [entry, setEntry] = useState<HistoryEntry | null>(null);
  const [answerProfile, setAnswerProfile] = useState<ElevationProfile | null>(
    null
  );
  const [guessProfile, setGuessProfile] = useState<ElevationProfile | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const found = getHistoryById(id);
    setEntry(found);
    if (!found) {
      setLoading(false);
      setError("Not found");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [a, g] = await Promise.all([
          buildElevationProfile(found.start, found.end),
          buildElevationProfile(found.guessStart, found.guessEnd),
        ]);
        if (cancelled) return;
        setAnswerProfile(a);
        setGuessProfile(g);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Error");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <AppShell showAd showBack footerLinks="desktop" stickyFooter>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 overflow-y-auto px-4 py-6 md:min-h-0 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-primary">{t("history")}</h1>
          <Link
            href="/history"
            className="text-sm font-medium text-on-surface-variant hover:text-primary"
          >
            ← {t("history")}
          </Link>
        </div>

        {loading && (
          <p className="text-sm text-on-surface-variant">{t("replayLoading")}</p>
        )}
        {error && <p className="text-sm text-error">{error}</p>}

        {entry && !loading && answerProfile && (
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-[28px] border border-outline-variant p-4">
              <div className="mb-2 text-3xl font-bold tabular-nums text-primary">
                {entry.score}
                <span className="text-base font-normal text-on-surface-variant">
                  {" "}
                  / 5000
                </span>
              </div>
              <div className="mb-3 text-xs text-on-surface-variant">
                {entry.lengthKm.toFixed(0)} km · {entry.bearingLabel} ·{" "}
                {new Date(entry.timestamp).toLocaleString()}
              </div>
              <div className="h-[240px] rounded-[20px] bg-surface-container p-2">
                <ElevationChart
                  correct={answerProfile}
                  guess={guessProfile}
                  className="h-full"
                />
              </div>
            </section>
            <section className="min-h-[360px]">
              <GameMap
                question={{
                  id: entry.id,
                  name: "",
                  description: "",
                  start: entry.start,
                  end: entry.end,
                  regionHint: "region.random",
                  hemisphereHint: "hemi.north",
                  latitudeBand: "band.mid",
                  isPreset: false,
                  profile: answerProfile,
                }}
                guessStart={entry.guessStart}
                guessEnd={entry.guessEnd}
                onPick={() => {}}
                revealed
                interactive={false}
                useTopoStyle
                showLineDistance
                labels={{
                  clickStart: "",
                  clickEnd: "",
                  reclick: "",
                }}
              />
            </section>
          </div>
        )}
      </main>
    </AppShell>
  );
}
