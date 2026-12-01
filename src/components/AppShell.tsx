"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  BookOpen,
  Globe2,
  History,
  Settings,
} from "lucide-react";
import AdSlot from "@/components/AdSlot";
import HowToModal from "@/components/HowToModal";
import { LOCALE_OPTIONS, useI18n, type LocaleCode } from "@/lib/i18n";

const SEEN_KEY = "topoguessr_seen_howto";

export default function AppShell({
  children,
  showAd = true,
  showBack = false,
  /** desktop = PC only; always = also mobile (settings); never = hide */
  footerLinks = "desktop",
  /** Lock to viewport height (home game). Off for scrollable pages like history. */
  fillViewport = false,
  /** PC: pin header/ad/footer; main content scrolls (history). */
  stickyFooter = false,
}: {
  children: ReactNode;
  showAd?: boolean;
  showBack?: boolean;
  footerLinks?: "desktop" | "always" | "never";
  fillViewport?: boolean;
  stickyFooter?: boolean;
}) {
  const { t, mode, setLocale, privacyPath, contactUrl, otherWorksUrl } =
    useI18n();
  const [howtoOpen, setHowtoOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (localStorage.getItem(SEEN_KEY) !== "1") {
      setHowtoOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!langOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!langRef.current?.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [langOpen]);

  const closeHowto = () => {
    localStorage.setItem(SEEN_KEY, "1");
    setHowtoOpen(false);
  };

  const applyLocale = (v: string) => {
    if (v === "auto") setLocale("auto");
    else setLocale(v as LocaleCode);
    setLangOpen(false);
  };

  const footerLinkClass =
    footerLinks === "never"
      ? "hidden"
      : footerLinks === "always"
        ? "flex"
        : "hidden md:flex";

  const shellClass = fillViewport
    ? "flex h-dvh max-h-dvh flex-col overflow-hidden bg-background text-foreground md:h-auto md:max-h-none md:min-h-full md:overflow-visible"
    : stickyFooter
      ? "flex min-h-dvh flex-col bg-background text-foreground md:h-dvh md:max-h-dvh md:min-h-0 md:overflow-hidden"
      : "flex min-h-dvh flex-col bg-background text-foreground md:min-h-full";

  const bodyClass = fillViewport
    ? "flex min-h-0 flex-1 flex-col overflow-hidden md:overflow-visible"
    : stickyFooter
      ? "flex min-h-0 flex-1 flex-col md:overflow-hidden"
      : "flex flex-1 flex-col";

  return (
    <div className={shellClass}>
      <header className="flex shrink-0 items-center justify-between gap-2 px-3 py-2 md:gap-3 md:px-6 md:py-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-1.5 md:gap-2.5"
          aria-label={t("appName")}
        >
          <img
            src="/logo-mountain.png"
            alt=""
            className="h-5 w-5 shrink-0 object-contain md:h-8 md:w-8"
          />
          <img
            src="/logo-wordmark.png"
            alt="TopoGusser"
            className="h-3.5 w-auto max-w-[38vw] object-contain object-left md:h-7 md:max-w-[min(52vw,220px)]"
          />
        </Link>

        <div className="flex shrink-0 items-center gap-1 md:gap-2">
          {showBack && (
            <Link
              href="/"
              title={t("back")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high md:h-10 md:w-10"
            >
              <ArrowLeft size={16} />
            </Link>
          )}

          <Link
            href="/how-to"
            title={t("howToPlay")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high md:h-10 md:w-auto md:gap-1.5 md:px-3 md:text-sm md:font-medium"
          >
            <BookOpen size={16} />
            <span className="hidden md:inline">{t("howToPlay")}</span>
          </Link>

          {/* Mobile: globe only → dropdown */}
          <div className="relative md:hidden" ref={langRef}>
            <button
              type="button"
              title={t("language")}
              aria-label={t("language")}
              aria-expanded={langOpen}
              onClick={() => setLangOpen((o) => !o)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-primary hover:bg-surface-container-high"
            >
              <Globe2 size={16} />
            </button>
            {langOpen && (
              <div className="absolute right-0 z-50 mt-1 min-w-[9.5rem] overflow-hidden rounded-2xl border border-outline-variant bg-white py-1 shadow-lg">
                <button
                  type="button"
                  className={`block w-full px-3 py-2 text-left text-sm hover:bg-surface-container ${
                    mode === "auto" ? "font-semibold text-primary" : ""
                  }`}
                  onClick={() => applyLocale("auto")}
                >
                  {t("auto")}
                </button>
                {LOCALE_OPTIONS.map((o) => (
                  <button
                    key={o.code}
                    type="button"
                    className={`block w-full px-3 py-2 text-left text-sm hover:bg-surface-container ${
                      mode === o.code ? "font-semibold text-primary" : ""
                    }`}
                    onClick={() => applyLocale(o.code)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* PC: labeled select (unchanged) */}
          <label
            className="hidden h-10 items-center gap-1.5 rounded-full bg-surface-container px-2.5 text-sm md:inline-flex"
            title={t("language")}
          >
            <Globe2 size={16} className="text-primary" />
            <select
              className="max-w-[9rem] border-0 bg-transparent py-1 pr-1 text-sm outline-none"
              value={mode}
              onChange={(e) => applyLocale(e.target.value)}
              aria-label={t("language")}
            >
              <option value="auto">{t("auto")}</option>
              {LOCALE_OPTIONS.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <Link
            href="/history"
            title={t("history")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high md:h-10 md:w-10"
          >
            <History size={16} />
          </Link>

          {/* Mobile only: settings */}
          <Link
            href="/settings"
            title={t("settings")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high md:hidden"
          >
            <Settings size={16} />
          </Link>
        </div>
      </header>

      <div className={bodyClass}>{children}</div>

      {showAd && <AdSlot className="shrink-0" />}

      <footer className="mt-auto flex shrink-0 flex-col items-center gap-2 px-4 py-3 text-xs text-on-surface-variant md:py-4">
        <div
          className={`${footerLinkClass} flex-wrap items-center justify-center gap-x-4 gap-y-2`}
        >
          <a
            href={privacyPath}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary"
          >
            {t("privacy")}
          </a>
          <a
            href={contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary"
          >
            {t("contact")}
          </a>
          <a
            href={otherWorksUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary"
          >
            {t("otherWorks")}
          </a>
        </div>
        <div>{t("copyright")}</div>
      </footer>

      <HowToModal open={howtoOpen} onClose={closeHowto} />
    </div>
  );
}
