"use client";

import { useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check, Copy, ImageDown } from "lucide-react";
import ElevationChart from "@/components/ElevationChart";
import { useI18n } from "@/lib/i18n";
import {
  averageErrorKm,
  bearingToArrow,
  buildShareText,
  errorToColorEmoji,
  puzzleLabelFromId,
} from "@/lib/shareText";
import type { GuessResult, QuizQuestion } from "@/lib/types";

const TURN_NUMBERS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"];

interface ResultSharePanelProps {
  question: QuizQuestion;
  guesses: GuessResult[];
  finalScore: number;
  solved: boolean;
  maxTurns: number;
  /** Mobile: icon-only buttons (for inline score row). PC unchanged via default. */
  iconOnly?: boolean;
}

export default function ResultSharePanel({
  question,
  guesses,
  finalScore,
  solved,
  maxTurns,
  iconOnly = false,
}: ResultSharePanelProps) {
  const { t } = useI18n();
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);

  const puzzleLabel = useMemo(
    () => puzzleLabelFromId(question.id),
    [question.id]
  );

  const playUrl =
    typeof window !== "undefined"
      ? window.location.origin + "/"
      : "https://topoguessr.app/";

  const shareText = useMemo(
    () =>
      buildShareText({
        puzzleLabel,
        score: finalScore,
        maxTurns,
        guesses,
        solved,
        playUrl,
      }),
    [puzzleLabel, finalScore, maxTurns, guesses, solved, playUrl]
  );

  const copyText = async () => {
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const shareTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const shareImage = async () => {
    if (!cardRef.current) return;
    setImageBusy(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], "topoguesser-result.png", {
        type: "image/png",
      });

      if (
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: "TopoGuessr",
          text: shareText,
        });
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = "topoguesser-result.png";
        a.click();
      }
    } finally {
      setImageBusy(false);
    }
  };

  const lastGuess = guesses[guesses.length - 1] ?? null;

  return (
    <div className={iconOnly ? "" : "space-y-3"}>
      {/* Off-screen card for PNG capture only */}
      <div
        aria-hidden
        className="pointer-events-none fixed top-0 left-[-9999px] w-[360px]"
      >
        <div ref={cardRef} className="rounded-[24px] bg-white p-4 text-foreground">
          <div className="mb-1 text-lg font-bold text-primary">
            TopoGuessr #{puzzleLabel} 🏔️
          </div>
          <div className="mb-3 text-2xl font-bold tabular-nums">
            {finalScore.toLocaleString("en-US")}
            <span className="text-base font-normal text-on-surface-variant">
              {" "}
              / 5,000
            </span>
            <span className="ml-2 text-sm font-medium text-on-surface-variant">
              ({Math.max(1, guesses.length)}/{maxTurns})
              {solved ? " 🎯" : ""}
            </span>
          </div>
          <ul className="mb-3 space-y-1 font-mono text-sm">
            {guesses.length === 0 ? (
              <li>🏳️</li>
            ) : (
              guesses.map((g, i) => {
                const avg = averageErrorKm(g);
                return (
                  <li key={i}>
                    {TURN_NUMBERS[i]} {errorToColorEmoji(avg)}{" "}
                    {Math.round(avg)}km{" "}
                    {bearingToArrow(g.directionToCenter.bearingDeg)}
                    {solved && i === guesses.length - 1 ? " 🎯" : ""}
                  </li>
                );
              })
            )}
          </ul>
          <div className="h-[180px] rounded-2xl bg-[#eef2f0] p-2">
            <div className="mb-1 flex justify-end gap-3 px-1 text-[10px] font-medium">
              <span className="text-primary">■ {t("correct")}</span>
              {lastGuess && (
                <span className="text-secondary">■ {t("yours")}</span>
              )}
            </div>
            <ElevationChart
              correct={question.profile}
              guess={lastGuess?.guessProfile ?? null}
              className="h-[150px]"
            />
          </div>
        </div>
      </div>

      <div
        className={
          iconOnly
            ? "flex items-center gap-1"
            : "grid gap-2 sm:grid-cols-3"
        }
      >
        <button
          type="button"
          title={copied ? t("copied") : t("shareCopy")}
          onClick={() => void copyText()}
          className={
            iconOnly
              ? "inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-foreground"
              : "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-surface-container text-sm font-semibold hover:bg-surface-container-high"
          }
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {!iconOnly && (copied ? t("copied") : t("shareCopy"))}
        </button>
        <button
          type="button"
          title={t("shareX")}
          onClick={shareTwitter}
          className={
            iconOnly
              ? "inline-flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-white"
              : "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-white hover:opacity-90"
          }
        >
          <span className="text-base font-bold leading-none">𝕏</span>
          {!iconOnly && t("shareX")}
        </button>
        <button
          type="button"
          title={imageBusy ? t("downloading") : t("shareCardImage")}
          disabled={imageBusy}
          onClick={() => void shareImage()}
          className={
            iconOnly
              ? "inline-flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-white disabled:opacity-50"
              : "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-secondary text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          }
        >
          <ImageDown size={16} />
          {!iconOnly && (imageBusy ? t("downloading") : t("shareCardImage"))}
        </button>
      </div>
    </div>
  );
}
