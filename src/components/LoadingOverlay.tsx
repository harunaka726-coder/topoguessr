"use client";

import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  visible: boolean;
  label: string;
  progress: number; // 0–1
}

export default function LoadingOverlay({
  visible,
  label,
  progress,
}: LoadingOverlayProps) {
  if (!visible) return null;

  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-sm rounded-[28px] border border-outline-variant bg-surface p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-center gap-2 text-primary">
          <Loader2 size={22} className="animate-spin" />
          <span className="text-sm font-semibold">{label}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-surface-container">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 text-center text-xs font-medium text-on-surface-variant">
          {pct}%
        </div>
      </div>
    </div>
  );
}
