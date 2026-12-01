"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type LocaleCode = "en" | "es" | "zh" | "ja";

export const LOCALE_OPTIONS: { code: LocaleCode; label: string }[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "zh", label: "中文" },
  { code: "ja", label: "日本語" },
];

const STORAGE_KEY = "topoguessr_locale";

type Dict = Record<string, string>;

const en: Dict = {
  appName: "TopoGuessr",
  howToPlay: "How to play",
  language: "Language",
  settings: "Settings",
  privacy: "Privacy Policy",
  contact: "Contact",
  otherWorks: "Other works",
  history: "History",
  averageScore: "Average score",
  gamesPlayed: "Games",
  deleteHistory: "Delete all history",
  deleteConfirm: "Delete all saved history?",
  noHistory: "No games yet.",
  play: "Play",
  nextGame: "Next game",
  share: "Share",
  shareImage: "Share result",
  shareCopy: "Copy result (Share Text)",
  shareX: "Share on X",
  shareCardImage: "Save result card",
  copied: "Copied!",
  downloading: "Preparing image…",
  guess: "Guess",
  clear: "Clear line",
  giveUp: "Give up",
  random: "New random",
  turn: "Turn",
  length: "Length",
  bearing: "Bearing",
  region: "Region",
  locked: "Unlocks after a guess",
  correct: "Answer",
  yours: "Your line",
  score: "Score",
  startError: "Start error",
  endError: "End error",
  bearingError: "Bearing error",
  towardAnswer: "Toward answer",
  clickStart: "Click start point",
  clickEnd: "Click end point",
  reclick: "Click again to revise",
  result: "Result",
  loading: "Loading elevation…",
  generating: "Generating…",
  judging: "Checking guess…",
  continue: "Continue",
  close: "Close",
  adContinue: "Continue",
  firstVisitTitle: "Welcome to TopoGuessr",
  firstVisitBody:
    "Guess the path of a terrain cross-section on the world map.",
  howToTitle: "How to play",
  howTo1: "Look at the elevation profile, length, and bearing.",
  howTo2: "On the map, click a start point, then an end point to draw a line.",
  howTo3: "Submit your guess. You get feedback and up to 5 turns.",
  howTo4: "Compare your profile overlay with the answer, then share or play again.",
  howToScoringTitle: "How scoring works (0–5000)",
  howToScoring1:
    "Score uses start-point error (km), end-point error (km), and bearing error (°).",
  howToScoring2:
    "score ≈ 5000 × e^(−startError/scale) × e^(−endError/scale) × e^(−bearingError/45), where scale = max(50, lengthKm × 0.25).",
  howToScoring3:
    "Closer guesses score higher. A single guess always gets a score (shown after submit); very far guesses can show 0.",
  howToChartNote:
    "On the chart, both profiles are aligned by relative progress (0–100% along each line), not absolute km of your guess—so shape is comparable even if your line is longer or shorter.",
  footerNote: "",
  auto: "Auto",
  back: "Back",
  copyright: "© 2026 Haru Nakajima",
  "hemi.north": "Northern Hemisphere",
  "hemi.south": "Southern Hemisphere",
  "hemi.equator": "Near the equator",
  "band.tropical": "Tropics (low latitude)",
  "band.subtropical": "Subtropics",
  "band.mid": "Mid-latitudes",
  "band.high": "High latitudes",
  "band.polar": "Polar",
  "region.random": "Random worldwide land path",
  startErrLabel: "Start",
  endErrLabel: "End",
  bearingErrLabel: "Bearing",
  lastGuessTitle: "Last guess",
  errorVsAnswer: "Error vs the correct line",
  hintArrowExplain: "blue dashed arrow on map points toward the answer",
  viewResult: "View result",
  replayLoading: "Rebuilding result…",
  topoMap: "Topo",
};

const ja: Dict = {
  ...en,
  howToPlay: "遊び方",
  language: "言語",
  settings: "設定",
  privacy: "プライバシーポリシー",
  contact: "お問い合わせ",
  otherWorks: "他の作品",
  history: "履歴",
  averageScore: "平均スコア",
  gamesPlayed: "プレイ数",
  deleteHistory: "履歴をすべて削除",
  deleteConfirm: "保存した履歴をすべて削除しますか？",
  noHistory: "まだ履歴がありません。",
  play: "プレイ",
  nextGame: "次のゲーム",
  share: "シェア",
  shareImage: "結果をシェア",
  shareCopy: "結果をコピー（Share Text）",
  shareX: "X でシェア",
  shareCardImage: "結果カードを画像保存",
  copied: "Copied!",
  downloading: "画像を準備中…",
  guess: "回答",
  clear: "クリア",
  giveUp: "ギブアップ",
  random: "新しい問題",
  turn: "ターン",
  length: "全長",
  bearing: "方角",
  region: "地域",
  locked: "回答後に解放",
  correct: "正解",
  yours: "回答",
  score: "スコア",
  startError: "始点誤差",
  endError: "終点誤差",
  bearingError: "方角ズレ",
  towardAnswer: "正解方向",
  clickStart: "始点をクリック",
  clickEnd: "終点をクリック",
  reclick: "再クリックで修正可",
  result: "結果",
  loading: "標高データ取得中…",
  generating: "問題を生成中…",
  judging: "判定中…",
  continue: "続ける",
  close: "閉じる",
  adContinue: "続ける",
  firstVisitTitle: "TopoGuessrへようこそ",
  firstVisitBody:
    "地形の断面図から、世界地図上のラインを当てるクイズです。",
  howToTitle: "遊び方",
  howTo1: "断面図・全長・方角を手がかりにします。",
  howTo2: "地図で始点→終点をクリックしてラインを引きます。",
  howTo3: "回答すると誤差フィードバックがあり、最大5ターンです。",
  howTo4: "断面の重ね合わせを見て、シェアや次のゲームへ進めます。",
  howToScoringTitle: "点数の算出（0〜5000）",
  howToScoring1:
    "始点誤差（km）・終点誤差（km）・方角ズレ（°）から計算します。",
  howToScoring2:
    "スコア ≈ 5000 × e^(−始点誤差/scale) × e^(−終点誤差/scale) × e^(−方角ズレ/45)。scale = max(50, 全長km × 0.25)。",
  howToScoring3:
    "近いほど高得点。1回の回答でもスコアは出ます（大きく外れると0点表示になります）。",
  howToChartNote:
    "断面図の横軸は、それぞれの線の相対位置（0〜100%）で重ねています。回答線が正解より長く／短くても形を比較できます。",
  auto: "自動",
  back: "戻る",
  copyright: "© 2026 Haru Nakajima",
  "hemi.north": "北半球",
  "hemi.south": "南半球",
  "hemi.equator": "赤道付近",
  "band.tropical": "熱帯（低緯度）",
  "band.subtropical": "亜熱帯〜低緯度",
  "band.mid": "中緯度",
  "band.high": "高緯度",
  "band.polar": "極圏",
  "region.random": "世界の陸地からランダム",
  startErrLabel: "始点",
  endErrLabel: "終点",
  bearingErrLabel: "方角",
  lastGuessTitle: "前回の回答",
  errorVsAnswer: "正解ラインとの誤差",
  hintArrowExplain: "地図の青の点線矢印＝正解の中心方向",
  viewResult: "結果を見る",
  replayLoading: "結果を再現中…",
  topoMap: "地形図",
};

const es: Dict = {
  ...en,
  howToPlay: "Cómo jugar",
  language: "Idioma",
  settings: "Ajustes",
  privacy: "Política de privacidad",
  contact: "Contacto",
  otherWorks: "Otros trabajos",
  history: "Historial",
  averageScore: "Puntuación media",
  gamesPlayed: "Partidas",
  deleteHistory: "Borrar historial",
  deleteConfirm: "¿Borrar todo el historial?",
  noHistory: "Aún no hay partidas.",
  play: "Jugar",
  nextGame: "Siguiente",
  share: "Compartir",
  shareImage: "Compartir resultado",
  shareCopy: "Copiar resultado",
  shareX: "Compartir en X",
  shareCardImage: "Guardar tarjeta",
  copied: "¡Copiado!",
  downloading: "Preparando imagen…",
  guess: "Adivinar",
  clear: "Borrar línea",
  giveUp: "Rendirse",
  random: "Nueva partida",
  turn: "Turno",
  length: "Longitud",
  bearing: "Rumbo",
  region: "Región",
  locked: "Se desbloquea tras una respuesta",
  correct: "Correcta",
  yours: "Tu línea",
  score: "Puntos",
  startError: "Error inicio",
  endError: "Error final",
  bearingError: "Error de rumbo",
  towardAnswer: "Hacia la respuesta",
  clickStart: "Clic en el inicio",
  clickEnd: "Clic en el final",
  reclick: "Clic de nuevo para corregir",
  result: "Resultado",
  loading: "Cargando elevación…",
  generating: "Generando…",
  judging: "Comprobando…",
  continue: "Continuar",
  close: "Cerrar",
  adContinue: "Continuar",
  firstVisitTitle: "Bienvenido a TopoGuessr",
  firstVisitBody:
    "Adivina la línea del perfil topográfico en el mapa. Consulta Cómo jugar.",
  howToTitle: "Cómo jugar",
  howTo1: "Mira el perfil, la longitud y el rumbo.",
  howTo2: "En el mapa, elige inicio y fin para dibujar la línea.",
  howTo3: "Envía tu respuesta. Hasta 5 turnos con pistas.",
  howTo4: "Compara perfiles, comparte o juega otra vez.",
  howToScoringTitle: "Puntuación (0–5000)",
  howToScoring1:
    "Usa el error del inicio (km), del final (km) y del rumbo (°).",
  howToScoring2:
    "puntos ≈ 5000 × e^(−errInicio/scale) × e^(−errFinal/scale) × e^(−errRumbo/45), scale = max(50, longitudKm × 0.25).",
  howToScoring3:
    "Cuanto más cerca, más puntos. Cada respuesta muestra puntuación; si está muy lejos puede ser 0.",
  howToChartNote:
    "En el gráfico, ambos perfiles se alinean por progreso relativo (0–100%), no por km absolutos de tu línea.",
  auto: "Auto",
  back: "Volver",
  copyright: "© 2026 Haru Nakajima",
  "hemi.north": "Hemisferio norte",
  "hemi.south": "Hemisferio sur",
  "hemi.equator": "Cerca del ecuador",
  "band.tropical": "Trópicos",
  "band.subtropical": "Subtrópicos",
  "band.mid": "Latitudes medias",
  "band.high": "Latitudes altas",
  "band.polar": "Polar",
  "region.random": "Ruta aleatoria terrestre",
  startErrLabel: "Inicio",
  endErrLabel: "Final",
  bearingErrLabel: "Rumbo",
  lastGuessTitle: "Última respuesta",
  errorVsAnswer: "Error frente a la línea correcta",
  hintArrowExplain: "la flecha azul discontinua apunta al centro de la respuesta",
  viewResult: "Ver resultado",
  replayLoading: "Reconstruyendo…",
  topoMap: "Topo",
};

const zh: Dict = {
  ...en,
  howToPlay: "玩法",
  language: "语言",
  settings: "设置",
  privacy: "隐私政策",
  contact: "联系我们",
  otherWorks: "其他作品",
  history: "历史",
  averageScore: "平均分",
  gamesPlayed: "对局数",
  deleteHistory: "删除全部历史",
  deleteConfirm: "确定删除全部历史记录？",
  noHistory: "暂无记录。",
  play: "开始",
  nextGame: "下一局",
  share: "分享",
  shareImage: "分享结果",
  shareCopy: "复制结果文本",
  shareX: "分享到 X",
  shareCardImage: "保存结果卡片",
  copied: "已复制!",
  downloading: "正在生成图片…",
  guess: "提交",
  clear: "清除",
  giveUp: "放弃",
  random: "新题目",
  turn: "回合",
  length: "全长",
  bearing: "方位",
  region: "地区",
  locked: "答题后解锁",
  correct: "正确答案",
  yours: "你的线",
  score: "分数",
  startError: "起点误差",
  endError: "终点误差",
  bearingError: "方位误差",
  towardAnswer: "朝向答案",
  clickStart: "点击起点",
  clickEnd: "点击终点",
  reclick: "再次点击可修改",
  result: "结果",
  loading: "正在获取高程…",
  generating: "正在生成…",
  judging: "判定中…",
  continue: "继续",
  close: "关闭",
  adContinue: "继续",
  firstVisitTitle: "欢迎来到 TopoGuessr",
  firstVisitBody: "根据地形剖面猜测地图上的线路。请查看玩法说明。",
  howToTitle: "玩法",
  howTo1: "查看剖面图、全长与方位。",
  howTo2: "在地图上依次点击起点和终点画线。",
  howTo3: "提交答案，最多 5 回合。",
  howTo4: "对比剖面后可分享或再玩一局。",
  howToScoringTitle: "计分方式（0–5000）",
  howToScoring1: "根据起点误差（km）、终点误差（km）与方位误差（°）计算。",
  howToScoring2:
    "分数 ≈ 5000 × e^(−起点误差/scale) × e^(−终点误差/scale) × e^(−方位误差/45)，scale = max(50, 全长km × 0.25)。",
  howToScoring3: "越近分越高。每次提交都会显示分数；太远可能显示 0。",
  howToChartNote:
    "剖面图横轴按各自线路的相对进度（0–100%）对齐，便于比较形状。",
  auto: "自动",
  back: "返回",
  copyright: "© 2026 Haru Nakajima",
  "hemi.north": "北半球",
  "hemi.south": "南半球",
  "hemi.equator": "赤道附近",
  "band.tropical": "热带（低纬）",
  "band.subtropical": "亚热带",
  "band.mid": "中纬度",
  "band.high": "高纬度",
  "band.polar": "极地",
  "region.random": "全球陆地随机线路",
  startErrLabel: "起点",
  endErrLabel: "终点",
  bearingErrLabel: "方位",
  lastGuessTitle: "上次回答",
  errorVsAnswer: "与正确线路的误差",
  hintArrowExplain: "地图上蓝色虚线箭头指向正确答案中心",
  viewResult: "查看结果",
  replayLoading: "正在重现结果…",
  topoMap: "地形图",
};

const DICTS: Record<LocaleCode, Dict> = { en, es, zh, ja };

function detectLocale(): LocaleCode {
  if (typeof navigator === "undefined") return "en";
  const lang = (navigator.language || "en").toLowerCase();
  if (lang.startsWith("ja")) return "ja";
  if (lang.startsWith("es")) return "es";
  if (lang.startsWith("zh")) return "zh";
  return "en";
}

type I18nContextValue = {
  locale: LocaleCode;
  setLocale: (code: LocaleCode | "auto") => void;
  mode: "auto" | LocaleCode;
  t: (key: string) => string;
  privacyPath: string;
  contactUrl: string;
  otherWorksUrl: string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<"auto" | LocaleCode>("auto");
  const [locale, setLocaleState] = useState<LocaleCode>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as
      | LocaleCode
      | "auto"
      | null;
    if (saved === "en" || saved === "es" || saved === "zh" || saved === "ja") {
      setMode(saved);
      setLocaleState(saved);
    } else {
      setMode("auto");
      setLocaleState(detectLocale());
    }
  }, []);

  const setLocale = useCallback((code: LocaleCode | "auto") => {
    if (code === "auto") {
      localStorage.setItem(STORAGE_KEY, "auto");
      setMode("auto");
      setLocaleState(detectLocale());
      return;
    }
    localStorage.setItem(STORAGE_KEY, code);
    setMode(code);
    setLocaleState(code);
  }, []);

  const t = useCallback(
    (key: string) => DICTS[locale][key] ?? DICTS.en[key] ?? key,
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      mode,
      t,
      // Public GitHub Pages URLs (also mirrored at /privacy and /privacy/ja in-app)
      privacyPath:
        locale === "ja"
          ? "https://harunaka726-coder.github.io/topoguessr-privacy/ja.html"
          : "https://harunaka726-coder.github.io/topoguessr-privacy/",
      contactUrl:
        locale === "ja"
          ? "https://forms.gle/AsDq5k7DzLGjfCac9"
          : "https://forms.gle/b8867vFHwh3vheQw7",
      otherWorksUrl:
        locale === "ja"
          ? "https://harunakajima.com/jp"
          : locale === "es"
            ? "https://harunakajima.com/es"
            : locale === "zh"
              ? "https://harunakajima.com/zh"
              : "https://harunakajima.com/en/",
    }),
    [locale, mode, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
