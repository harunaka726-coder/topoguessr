import type { ElevationProfile, LonLat } from "./types";

/** Instagram feed square 1080×1080 */
export async function renderShareImage(opts: {
  score: number;
  lengthKm: number;
  bearingLabel: string;
  start: LonLat;
  end: LonLat;
  guessStart: LonLat;
  guessEnd: LonLat;
  profile: ElevationProfile;
  guessProfile?: ElevationProfile | null;
  mapImageDataUrl?: string | null;
  labels?: { correct: string; yours: string; score: string };
}): Promise<Blob> {
  const size = 1080;
  const correctLabel = opts.labels?.correct ?? "Answer";
  const yoursLabel = opts.labels?.yours ?? "Your line";
  const scoreLabel = opts.labels?.score ?? "Score";

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "#0b6b4f";
  ctx.fillRect(0, 0, size, 12);

  ctx.fillStyle = "#0b6b4f";
  ctx.font = "bold 56px system-ui, sans-serif";
  ctx.fillText("TopoGuessr", 56, 88);

  ctx.fillStyle = "#3f4945";
  ctx.font = "28px system-ui, sans-serif";
  ctx.fillText(scoreLabel, 56, 140);

  ctx.fillStyle = "#1a1c1b";
  ctx.font = "bold 120px system-ui, sans-serif";
  ctx.fillText(String(opts.score), 56, 260);
  ctx.fillStyle = "#3f4945";
  ctx.font = "40px system-ui, sans-serif";
  const scoreW = ctx.measureText(String(opts.score)).width;
  ctx.fillText("/ 5000", 56 + scoreW + 20, 250);

  ctx.font = "32px system-ui, sans-serif";
  ctx.fillText(
    `${opts.lengthKm.toFixed(0)} km · ${opts.bearingLabel}`,
    56,
    310
  );

  // Legend
  ctx.fillStyle = "#0b6b4f";
  ctx.fillRect(56, 340, 28, 10);
  ctx.fillStyle = "#1a1c1b";
  ctx.font = "26px system-ui, sans-serif";
  ctx.fillText(correctLabel, 96, 350);
  ctx.fillStyle = "#c2410c";
  ctx.fillRect(280, 340, 28, 10);
  ctx.fillStyle = "#1a1c1b";
  ctx.fillText(yoursLabel, 320, 350);

  // Profile
  const chartX = 56;
  const chartY = 380;
  const chartW = size - 112;
  const chartH = 200;
  ctx.fillStyle = "#eef2f0";
  roundRect(ctx, chartX, chartY, chartW, chartH, 20);
  ctx.fill();
  drawProfile(
    ctx,
    opts.profile,
    chartX + 20,
    chartY + 16,
    chartW - 40,
    chartH - 32,
    "#0b6b4f",
    true
  );
  if (opts.guessProfile) {
    drawProfile(
      ctx,
      opts.guessProfile,
      chartX + 20,
      chartY + 16,
      chartW - 40,
      chartH - 32,
      "#c2410c",
      false
    );
  }

  // Map area
  const mapY = 610;
  const mapH = 380;
  ctx.fillStyle = "#eef2f0";
  roundRect(ctx, 56, mapY, size - 112, mapH, 20);
  ctx.fill();

  if (opts.mapImageDataUrl) {
    const img = await loadImage(opts.mapImageDataUrl);
    const pad = 12;
    const iw = size - 112 - pad * 2;
    const ih = mapH - pad * 2;
    ctx.save();
    roundRect(ctx, 56 + pad, mapY + pad, iw, ih, 12);
    ctx.clip();
    // cover
    const scale = Math.max(iw / img.width, ih / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(
      img,
      56 + pad + (iw - dw) / 2,
      mapY + pad + (ih - dh) / 2,
      dw,
      dh
    );
    ctx.restore();
  } else {
    drawSchematicMap(ctx, opts, 56 + 20, mapY + 20, size - 112 - 40, mapH - 40);
  }

  ctx.fillStyle = "#3f4945";
  ctx.font = "24px system-ui, sans-serif";
  ctx.fillText("topoguessr", 56, 1048);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      "image/png"
    );
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawSchematicMap(
  ctx: CanvasRenderingContext2D,
  opts: {
    start: LonLat;
    end: LonLat;
    guessStart: LonLat;
    guessEnd: LonLat;
  },
  x: number,
  y: number,
  w: number,
  h: number
) {
  const project = (c: LonLat): [number, number] => {
    const px = x + ((c[0] + 180) / 360) * w;
    const py = y + ((90 - c[1]) / 180) * h;
    return [px, py];
  };
  ctx.strokeStyle = "#0b6b4f";
  ctx.lineWidth = 6;
  ctx.beginPath();
  const [ax, ay] = project(opts.start);
  const [bx, by] = project(opts.end);
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.strokeStyle = "#c2410c";
  ctx.lineWidth = 5;
  ctx.beginPath();
  const [gx1, gy1] = project(opts.guessStart);
  const [gx2, gy2] = project(opts.guessEnd);
  ctx.moveTo(gx1, gy1);
  ctx.lineTo(gx2, gy2);
  ctx.stroke();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawProfile(
  ctx: CanvasRenderingContext2D,
  profile: ElevationProfile,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  fill: boolean
) {
  const samples = profile.samples;
  if (samples.length < 2) return;
  const elevs = samples.map((s) => s.elevationM);
  const min = Math.min(0, ...elevs);
  const max = Math.max(0, ...elevs);
  const span = max - min || 1;

  ctx.beginPath();
  samples.forEach((s, i) => {
    const px = x + (i / (samples.length - 1)) * w;
    const py = y + h - ((s.elevationM - min) / span) * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();

  if (fill) {
    ctx.lineTo(x + w, y + h - ((0 - min) / span) * h);
    ctx.lineTo(x, y + h - ((0 - min) / span) * h);
    ctx.closePath();
    ctx.fillStyle = color + "33";
    ctx.fill();
  }
}
