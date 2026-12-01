"use client";

import { useI18n } from "@/lib/i18n";

interface InterstitialAdProps {
  open: boolean;
  onContinue: () => void;
}

/** Placeholder interstitial shown before the 2nd+ game. */
export default function InterstitialAd({ open, onContinue }: InterstitialAdProps) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-[28px] bg-surface shadow-xl">
        <div className="flex min-h-[280px] items-center justify-center bg-surface-container">
          <div className="h-[250px] w-[300px] rounded-xl bg-surface-container-high" />
        </div>
        <div className="p-4">
          <button
            type="button"
            onClick={onContinue}
            className="h-11 w-full rounded-full bg-primary text-sm font-semibold text-on-primary"
          >
            {t("adContinue")}
          </button>
        </div>
      </div>
    </div>
  );
}
