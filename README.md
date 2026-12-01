# TopoGuessr

世界の地形断面図（標高プロファイル）と距離・方角から、地図上のどこを通るラインかを当てる GeoGuessr 風 Web クイズ（プロトタイプ）。

フロントエンド完結・完全無料のオープンデータのみを使用。将来的な Capacitor / React Native 化を見据えた構成です。

## 技術スタック

- Next.js (App Router) + TypeScript + Tailwind CSS
- `maplibre-gl` — Carto Dark Matter（APIキー不要）
- `recharts` — 標高断面図
- `lucide-react` — アイコン
- `@turf/turf` — 距離・方角・中間点
- AWS Open Data Terrain Tiles（Terrarium）— 標高

## セットアップ

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

## ディレクトリ構成

```
src/
  app/
    api/terrain/[z]/[x]/[y]/route.ts  # Terrarium タイルプロキシ
    layout.tsx
    page.tsx
    globals.css
  components/
    ElevationChart.tsx   # 正解/推測の断面重ね合わせ
    GameMap.tsx          # MapLibre 回答マップ
    GameApp.tsx          # 画面統合
    HintPanel.tsx        # 段階的ヒント
  hooks/
    useGame.ts           # ゲーム状態
  lib/
    elevation.ts         # タイル取得・プロファイル・ランダム生成
    geo.ts               # Turf ラッパ
    presets.ts           # プリセット5問
    scoring.ts           # 誤差・スコア判定
    types.ts
```

## ゲームルール（MVP）

1. 断面図・全長・方角を手がかりに、地図上で始点→終点をクリックしてラインを引く
2. 「回答する」で誤差（始点km / 終点km / 方角°）と断面オーバーレイを表示
3. 回答ごとにヒントが解放（最高最低標高 → 水域・起伏 → 緯度帯）
4. 5ターン以内に両端が許容範囲に入るか、ギブアップで正解表示・スコア（0–5000）

## 標高データ

- Upstream: `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`
- プロキシ: `/api/terrain/{z}/{x}/{y}`
- 計算式: `(R * 256 + G + B / 256) - 32768`

## 品質フィルタ（ランダム生成）

- 高低差 ≥ 300 m
- 陸地率（標高 > 0 m）≥ 50 %
- 満たさない場合は自動再抽選（最大25回）
