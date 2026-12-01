import Link from "next/link";
import AppShell from "@/components/AppShell";

export default function PrivacyJaPage() {
  return (
    <AppShell showAd={false}>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 md:px-6">
        <h1 className="mb-2 text-3xl font-bold text-primary">
          プライバシーポリシー
        </h1>
        <p className="mb-6 text-sm text-on-surface-variant">
          最終更新: 2026年12月1日 ·{" "}
          <Link href="/privacy" className="text-primary underline">
            English
          </Link>
        </p>

        <section className="mb-6 space-y-2 text-sm leading-relaxed text-foreground">
          <h2 className="text-lg font-semibold">1. はじめに</h2>
          <p>
            TopoGuessr（以下「本アプリ」）は、地形断面図をもとに地図上のラインを当てるブラウザ向けクイズです。本ポリシーは、Google AdSense
            等の広告表示を含む本アプリ利用時の情報の取り扱いについて説明します。
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">2. 取り扱う情報</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>端末内のゲームデータ</strong>
              ：スコア・回答履歴・言語設定・初回案内の表示状態などを
              localStorage に保存します。原則としてお使いのブラウザ内に留まります。
            </li>
            <li>
              <strong>技術情報</strong>
              ：配信・セキュリティのため、ホスティングや CDN
              等で IP アドレス、ブラウザ種別、アクセス時刻などが処理される場合があります。
            </li>
            <li>
              <strong>広告関連情報</strong>
              ：広告表示時、パートナーが Cookie
              等を用いて広告の配信・効果測定を行うことがあります。
            </li>
          </ul>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">3. 広告（Google AdSense）</h2>
          <p>
            本アプリは、フッター枠やゲーム間のインタースティシャル等で Google AdSense
            または類似ネットワークの広告を表示する場合があります。Google
            およびパートナーは、本アプリの利用に関する情報を取得し、ポリシーに従って広告のパーソナライズや測定に利用することがあります。
          </p>
          <p>
            詳細と広告のパーソナライズ設定は{" "}
            <a
              className="text-primary underline"
              href="https://policies.google.com/technologies/ads?hl=ja"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google の広告技術
            </a>
            、
            <a
              className="text-primary underline"
              href="https://adssettings.google.com/?hl=ja"
              target="_blank"
              rel="noopener noreferrer"
            >
              広告設定
            </a>
            をご覧ください。
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">4. 利用目的</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>ゲームプレイ（標高取得・採点・履歴）の提供</li>
            <li>言語・初回案内など設定の記憶</li>
            <li>広告の表示および効果測定（有効時）</li>
            <li>セキュリティ確保および不具合調査</li>
          </ul>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">5. お客様の選択</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>ブラウザのサイトデータを削除して端末内データを消去できます。</li>
            <li>アプリ内の履歴削除機能を利用できます。</li>
            <li>Google 広告設定でパーソナライズド広告を管理できます。</li>
            <li>対応ブラウザではサードパーティ Cookie を制限できます。</li>
          </ul>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">6. お子様について</h2>
          <p>
            本アプリは 13
            歳未満（またはお住まいの地域で定められる同等の年齢）のお子様を対象としていません。お子様から故意に個人情報を収集することはありません。
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">7. 改定</h2>
          <p>
            本ポリシーは必要に応じて改定することがあります。重要な変更がある場合は、ページ上部の「最終更新」日付を更新します。
          </p>
        </section>

        <section className="mb-6 space-y-2 text-sm leading-relaxed">
          <h2 className="text-lg font-semibold">8. お問い合わせ</h2>
          <p>
            本ポリシーに関するお問い合わせは{" "}
            <a
              className="text-primary underline"
              href="https://forms.gle/AsDq5k7DzLGjfCac9"
              target="_blank"
              rel="noopener noreferrer"
            >
              お問い合わせフォーム（日本語）
            </a>
            へご連絡ください。
          </p>
        </section>
      </main>
    </AppShell>
  );
}
