"use client";

import AppShell from "@/components/AppShell";
import { useI18n } from "@/lib/i18n";

export default function SettingsPage() {
  const { t, privacyPath, contactUrl, otherWorksUrl } = useI18n();

  return (
    <AppShell showAd showBack footerLinks="never">
      <main className="mx-auto w-full max-w-lg flex-1 overflow-auto px-4 py-6 md:px-6">
        <h1 className="mb-5 text-2xl font-bold text-primary">{t("settings")}</h1>
        <nav className="flex flex-col gap-2">
          <a
            href={privacyPath}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-[20px] bg-surface-container px-4 py-3.5 text-sm font-semibold hover:bg-surface-container-high"
          >
            {t("privacy")}
          </a>
          <a
            href={contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-[20px] bg-surface-container px-4 py-3.5 text-sm font-semibold hover:bg-surface-container-high"
          >
            {t("contact")}
          </a>
          <a
            href={otherWorksUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-[20px] bg-surface-container px-4 py-3.5 text-sm font-semibold hover:bg-surface-container-high"
          >
            {t("otherWorks")}
          </a>
        </nav>
      </main>
    </AppShell>
  );
}
