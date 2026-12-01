"use client";

import { useI18n } from "@/lib/i18n";

interface HowToModalProps {
  open: boolean;
  onClose: () => void;
}

export default function HowToModal({ open, onClose }: HowToModalProps) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center bg-black/35 p-4">
      <div className="w-full max-w-md rounded-[28px] bg-surface p-6 shadow-xl">
        <h2 className="mb-3 text-xl font-bold text-primary">
          {t("firstVisitTitle")}
        </h2>
        <p className="mb-6 text-sm text-on-surface-variant">
          {t("firstVisitBody")}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary"
        >
          {t("play")}
        </button>
      </div>
    </div>
  );
}
