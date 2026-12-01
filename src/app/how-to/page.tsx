"use client";

import Link from "next/link";
import AppShell from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";

export default function HowToPage() {
  const { t } = useI18n();

  return (
    <AppShell showAd showBack footerLinks="desktop">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 md:px-6">
        <h1 className="mb-4 text-2xl font-bold text-primary">{t("howToTitle")}</h1>
        <ol className="mb-8 list-decimal space-y-3 pl-5 text-foreground">
          <li>{t("howTo1")}</li>
          <li>{t("howTo2")}</li>
          <li>{t("howTo3")}</li>
          <li>{t("howTo4")}</li>
        </ol>

        <h2 className="mb-3 text-lg font-semibold text-primary">
          {t("howToScoringTitle")}
        </h2>
        <ul className="mb-6 list-disc space-y-2 pl-5 text-sm text-foreground">
          <li>{t("howToScoring1")}</li>
          <li>{t("howToScoring2")}</li>
          <li>{t("howToScoring3")}</li>
          <li>{t("howToChartNote")}</li>
        </ul>

        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-on-primary"
        >
          {t("play")}
        </Link>
      </main>
    </AppShell>
  );
}
