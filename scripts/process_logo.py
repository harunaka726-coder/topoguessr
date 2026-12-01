from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "icon3.png"
OUT = ROOT / "public"

im = Image.open(SRC).convert("RGBA")
arr = np.array(im)
rgb = arr[:, :, :3].astype(int)
alpha = arr[:, :, 3]
# Near-white / near-black empty → treat as background for bbox
bg = ((rgb[:, :, 0] > 245) & (rgb[:, :, 1] > 245) & (rgb[:, :, 2] > 245)) | (
    (rgb[:, :, 0] < 8) & (rgb[:, :, 1] < 8) & (rgb[:, :, 2] < 8) & (alpha < 5)
)
content = (~bg) & (alpha > 10)
row_density = content.sum(axis=1)

ys = np.where(np.any(content, axis=1))[0]
xs = np.where(np.any(content, axis=0))[0]
print("size", im.size, "bbox", int(ys[0]), int(ys[-1]), int(xs[0]), int(xs[-1]))

# icon3: solid mountain then thin gap before wordmark (~354)
split = 354
for y in range(320, int(ys[-1])):
    if row_density[y] < 150 and row_density[y + 1 : y + 8].sum() > 400:
        split = y + 1
        break
print("split_y", split)


def crop_region(mask: np.ndarray) -> Image.Image:
    rys = np.where(np.any(mask, axis=1))[0]
    rxs = np.where(np.any(mask, axis=0))[0]
    piece = im.crop(
        (int(rxs[0]), int(rys[0]), int(rxs[-1]) + 1, int(rys[-1]) + 1)
    )
    p = np.array(piece)
    p_rgb = p[:, :, :3].astype(int)
    p_bg = (p_rgb[:, :, 0] > 245) & (p_rgb[:, :, 1] > 245) & (p_rgb[:, :, 2] > 245)
    p[p_bg, 3] = 0
    return Image.fromarray(p)


m_mask = content.copy()
m_mask[split:, :] = False
mountain = crop_region(m_mask)

w_mask = content.copy()
w_mask[:split, :] = False
wordmark = crop_region(w_mask)

mw, mh = mountain.size
side = max(mw, mh)
sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
sq.paste(mountain, ((side - mw) // 2, (side - mh) // 2), mountain)

mountain_path = OUT / "logo-mountain.png"
wordmark_path = OUT / "logo-wordmark.png"
sq.save(mountain_path)
wordmark.save(wordmark_path)

# Favicon / app icon: icon3 as-is
app_icon = ROOT / "src" / "app" / "icon.png"
Image.open(SRC).convert("RGBA").save(app_icon)

print("wrote", mountain_path, sq.size)
print("wrote", wordmark_path, wordmark.size)
print("wrote", app_icon)
