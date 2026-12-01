"use client";

/** Reserved AdSense footer slot (link TBD). Full browser width. */
export default function AdSlot({ className = "" }: { className?: string }) {
  return (
    <div
      className={`w-full border-t border-outline-variant bg-surface-container ${className}`}
      aria-hidden
    >
      <div className="mx-auto flex min-h-[50px] w-full max-w-[970px] items-center justify-center px-2 py-1.5">
        <div className="h-[50px] w-full max-w-[728px] rounded-md bg-surface-container-high/80" />
      </div>
    </div>
  );
}
