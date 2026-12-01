import Link from "next/link";
import AppShell from "@/components/AppShell";

export default function PrivacyEnPage() {
  return (
    <AppShell showAd={false}>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 prose prose-neutral md:px-6">
        <h1 className="mb-2 text-3xl font-bold text-primary">Privacy Policy</h1>
        <p className="mb-6 text-sm text-on-surface-variant">
          Last updated: December 1, 2026 ·{" "}
          <Link href="/privacy/ja" className="text-primary underline">
            日本語
          </Link>
        </p>

        <section className="mb-6 space-y-2 text-sm leading-relaxed text-foreground">
          <h2 className="text-lg font-semibold">1. Introduction</h2>
          <p>
            TopoGuessr (“we”, “the App”) is a browser-based geography quiz that
            uses elevation profiles. This Privacy Policy explains how information
            is handled when you use the App, including when advertising (such as
            Google AdSense) is shown.
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">2. Information we process</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Local game data</strong> stored on your device via
              localStorage (scores, guess history, language preference, first-visit
              flags). This data stays in your browser unless you clear site data.
            </li>
            <li>
              <strong>Technical data</strong> typically processed by hosting and
              CDN providers (IP address, browser type, timestamps) for delivery and
              security.
            </li>
            <li>
              <strong>Advertising data</strong> when ads are enabled: ad partners
              may use cookies or similar technologies to serve and measure ads.
            </li>
          </ul>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">3. Advertising (Google AdSense)</h2>
          <p>
            The App may display ads provided by Google AdSense or similar networks,
            including footer units and interstitial placements between games.
            Google and its partners may collect or receive information about your
            use of the App and use cookies to personalize or measure ads, subject
            to Google’s policies.
          </p>
          <p>
            You can learn more and manage ad personalization at{" "}
            <a
              className="text-primary underline"
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Advertising
            </a>{" "}
            and{" "}
            <a
              className="text-primary underline"
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ads Settings
            </a>
            .
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">4. How we use information</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>To run gameplay (elevation fetch, scoring, history).</li>
            <li>To remember language and onboarding preferences.</li>
            <li>To show and measure advertising where enabled.</li>
            <li>To maintain security and diagnose technical issues.</li>
          </ul>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">5. Your choices</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Clear browser storage to remove local history and preferences.</li>
            <li>Use the in-app history delete control where available.</li>
            <li>Adjust ad personalization via Google Ads Settings.</li>
            <li>Use browser controls to block third-party cookies where supported.</li>
          </ul>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">6. Children</h2>
          <p>
            The App is not directed at children under 13 (or the equivalent minimum
            age in your jurisdiction). We do not knowingly collect personal
            information from children.
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">7. Changes</h2>
          <p>
            We may update this Policy from time to time. The “Last updated” date
            at the top will change when we do.
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">8. Contact</h2>
          <p>
            Questions about this Policy:{" "}
            <a
              className="text-primary underline"
              href="https://forms.gle/b8867vFHwh3vheQw7"
              target="_blank"
              rel="noopener noreferrer"
            >
              Contact form (English)
            </a>
            .
          </p>
        </section>
      </main>
    </AppShell>
  );
}
