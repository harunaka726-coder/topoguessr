"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Compass, Globe2, Lock, Ruler, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { GuessResult, QuizQuestion } from "@/lib/types";

interface HintPanelProps {
  question: QuizQuestion;
  unlockedHints: number;
  turn: number;
  maxTurns: number;
  lastGuess: GuessResult | null;
}

type HintPopup = "length" | "bearing" | "region" | null;

function Chip({
  icon,
  value,
  title,
  className = "",
  center = false,
  onClick,
}: {
  icon: ReactNode;
  value: string;
  title: string;
  className?: string;
  center?: boolean;
  onClick?: () => void;
}) {
  if (onClick) {
    return (
      <button
        type="button"
        title={title}
        onClick={onClick}
        className={`flex min-w-0 items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-2 text-left active:opacity-80 ${
          center ? "justify-center" : ""
        } ${className}`}
      >
        <span className="inline-flex min-w-0 items-center justify-center gap-1.5">
          <span className="shrink-0 text-primary">{icon}</span>
          <span className="truncate text-xs font-semibold tabular-nums sm:text-sm">
            {value}
          </span>
        </span>
      </button>
    );
  }

  return (
    <div
      title={title}
      className={`flex min-w-0 items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-2 ${
        center ? "justify-center" : ""
      } ${className}`}
    >
      <span className="inline-flex min-w-0 items-center justify-center gap-1.5">
        <span className="shrink-0 text-primary">{icon}</span>
        <span className="truncate text-xs font-semibold tabular-nums sm:text-sm">
          {value}
        </span>
      </span>
    </div>
  );
}

function LastGuessBody({ lastGuess }: { lastGuess: GuessResult }) {
  const { t } = useI18n();
  return (
    <>
      <p className="mb-2 text-[11px] text-on-surface-variant">
        {t("errorVsAnswer")}
      </p>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <div className="text-[10px] text-on-surface-variant">
            {t("startErrLabel")}
          </div>
          <div className="font-bold tabular-nums">
            {lastGuess.startErrorKm.toFixed(0)} km
          </div>
        </div>
        <div>
          <div className="text-[10px] text-on-surface-variant">
            {t("endErrLabel")}
          </div>
          <div className="font-bold tabular-nums">
            {lastGuess.endErrorKm.toFixed(0)} km
          </div>
        </div>
        <div>
          <div className="text-[10px] text-on-surface-variant">
            {t("bearingErrLabel")}
          </div>
          <div className="font-bold tabular-nums">
            {lastGuess.bearingErrorDeg.toFixed(0)}°
          </div>
        </div>
      </div>
      <div className="mt-2 text-[11px] text-on-surface-variant">
        {t("towardAnswer")}: {lastGuess.directionToCenter.bearingLabel}（
        {t("hintArrowExplain")}）
      </div>
    </>
  );
}

function HintPopupSheet({
  title,
  icon,
  body,
  detail,
  onClose,
}: {
  title: string;
  icon: ReactNode;
  body: string;
  detail?: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/35 p-4 md:hidden"
      role="dialog"
      aria-modal
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-[24px] bg-white p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            {icon}
            {title}
          </div>
          <button
            type="button"
            aria-label={t("close")}
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface-container"
          >
            <X size={16} />
          </button>
        </div>
        <p className="text-base font-semibold leading-snug text-foreground">
          {body}
        </p>
        {detail && (
          <p className="mt-2 text-xs text-on-surface-variant">{detail}</p>
        )}
      </div>
    </div>
  );
}

export default function HintPanel({
  question,
  unlockedHints,
  turn,
  maxTurns,
  lastGuess,
}: HintPanelProps) {
  const { t } = useI18n();
  const { profile } = question;
  const regionUnlocked = unlockedHints >= 1;
  const lengthText = `${profile.lengthKm.toFixed(0)} km`;
  const bearingText = `${profile.bearingLabel}`;
  const regionText = `${t(question.hemisphereHint)} · ${t(question.latitudeBand)}`;
  const [popup, setPopup] = useState<HintPopup>(null);
  const [lastOpen, setLastOpen] = useState(false);

  const small = regionUnlocked ? "flex-[0.7]" : "flex-1";
  const large = "flex-[2.2]";
  // Mobile: chips open popup (PC ignores via md:pointer-events-none)
  const mobileTap = "md:pointer-events-none";

  return (
    <div className="space-y-2 md:space-y-3">
      <div className="flex gap-2">
        <Chip
          className={`${small} ${mobileTap}`}
          center
          icon={<Ruler size={14} />}
          value={lengthText}
          title={t("length")}
          onClick={() => setPopup("length")}
        />
        <Chip
          className={`${small} ${mobileTap}`}
          center
          icon={<Compass size={14} />}
          value={bearingText}
          title={t("bearing")}
          onClick={() => setPopup("bearing")}
        />
        {regionUnlocked ? (
          <Chip
            className={`${large} ${mobileTap}`}
            icon={<Globe2 size={14} />}
            value={regionText}
            title={t(question.regionHint)}
            onClick={() => setPopup("region")}
          />
        ) : (
          <div
            title={t("locked")}
            className="flex flex-1 items-center justify-center gap-1 rounded-full border border-dashed border-outline px-2 py-2 text-on-surface-variant"
          >
            <Lock size={14} />
            <Globe2 size={14} />
          </div>
        )}
      </div>

      {popup === "length" && (
        <HintPopupSheet
          title={t("length")}
          icon={<Ruler size={16} />}
          body={lengthText}
          onClose={() => setPopup(null)}
        />
      )}
      {popup === "bearing" && (
        <HintPopupSheet
          title={t("bearing")}
          icon={<Compass size={16} />}
          body={bearingText}
          onClose={() => setPopup(null)}
        />
      )}
      {popup === "region" && (
        <HintPopupSheet
          title={t("region")}
          icon={<Globe2 size={16} />}
          body={regionText}
          detail={t(question.regionHint)}
          onClose={() => setPopup(null)}
        />
      )}

      <div className="flex items-center gap-2 px-1">
        <div className="text-sm font-semibold tabular-nums">
          {t("turn")} {turn}/{maxTurns}
        </div>
        {lastGuess && (
          <button
            type="button"
            onClick={() => setLastOpen((o) => !o)}
            className="ml-auto inline-flex items-center gap-1 rounded-full bg-secondary-container/80 px-2.5 py-1 text-[11px] font-semibold text-secondary md:hidden"
            aria-expanded={lastOpen}
          >
            {t("lastGuessTitle")}
            <ChevronDown
              size={14}
              className={`transition-transform ${lastOpen ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {lastGuess && lastOpen && (
        <div className="rounded-[20px] bg-secondary-container/60 px-3.5 py-3 text-sm md:hidden">
          <LastGuessBody lastGuess={lastGuess} />
        </div>
      )}

      {lastGuess && (
        <div className="hidden rounded-[20px] bg-secondary-container/60 px-3.5 py-3 text-sm md:block">
          <div className="mb-1 text-xs font-semibold text-secondary">
            {t("lastGuessTitle")}
          </div>
          <LastGuessBody lastGuess={lastGuess} />
        </div>
      )}
    </div>
  );
}
