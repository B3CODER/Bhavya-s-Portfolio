import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageEnhance
from scipy.ndimage import gaussian_filter, gaussian_filter1d

src = sys.argv[1]; outdir = sys.argv[2]; T = float(sys.argv[3]); seed = int(sys.argv[4]) if len(sys.argv) > 4 else 7
rng = np.random.default_rng(seed)
im = Image.open(src).convert("RGBA")
W, H = im.size
A = np.asarray(im.split()[3], dtype=np.float32) / 255.0
g = ImageOps.autocontrast(im.convert("L"), cutoff=1).filter(ImageFilter.GaussianBlur(2.2))
L = np.asarray(g, dtype=np.float32) / 255.0

# ---- ink stencil: global dark + local-contrast features ----
from scipy.ndimage import binary_opening, binary_closing
SUIT = int(sys.argv[5]) if len(sys.argv) > 5 else 1   # 1 = suit black, 0 = suit painted
K = float(sys.argv[6]) if len(sys.argv) > 6 else 0.06
RGB = np.asarray(im.convert("RGB"), dtype=np.float32)
suit = ((RGB[..., 2] - RGB[..., 0]) > 18) & (L < 0.5)
suit = binary_closing(binary_opening(suit, iterations=2), iterations=3)
glob = (L < T)
if not SUIT: glob = glob & ~suit
local = (L - gaussian_filter(L, 9)) < -K
local &= ~suit if not SUIT else np.ones_like(local)
ink = (glob | local) & (A > 0.5)
ink[int(H*0.55):, :] = False   # no ink on the lower torso / hands
ink[:, :] &= gaussian_filter(A, 3) > 0.9   # keep ink off the silhouette edge
ink = binary_opening(ink, iterations=1)
ink = gaussian_filter(ink.astype(np.float32), 1.3)
ink = np.clip((ink - 0.5) * 6 + 0.5, 0, 1)
PAL = [((126, 190, 192), .30), ((236, 184, 62), .26), ((242, 174, 156), .22), ((216, 58, 46), .10), ((248, 210, 200), .12)]
cols = np.array([c for c, _ in PAL], dtype=np.float32); wts = np.array([w for _, w in PAL]); wts /= wts.sum()
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

def noise1d(n, smooth):
    return gaussian_filter1d(rng.standard_normal(n), smooth, mode="wrap")

def stroke(canvas, alpha_acc, p0, p1, width, color, dry=0.35):
    p0 = np.array(p0, np.float32); p1 = np.array(p1, np.float32)
    d = p1 - p0; Ln = float(np.hypot(*d)); u = d / Ln; n = np.array([-u[1], u[0]])
    t = ((XX - p0[0]) * u[0] + (YY - p0[1]) * u[1]) / Ln
    s = (XX - p0[0]) * n[0] + (YY - p0[1]) * n[1]
    # width wobble along length, ragged ends
    wob = noise1d(256, 10); wob = wob / (np.abs(wob).max() + 1e-6)
    ti = np.clip((t * 255).astype(int), 0, 255)
    half = width / 2 * (1 + 0.18 * wob[ti])
    endn = noise1d(512, 3); endn = endn / (np.abs(endn).max() + 1e-6)
    si = np.clip(((s / width + 0.5) * 511).astype(int), 0, 511)
    t0 = 0.0 + 0.05 * endn[si]; t1 = 1.0 - 0.10 * np.abs(endn[(si * 7) % 512])
    inside = (t > t0) & (t < t1) & (np.abs(s) < half)
    # bristles: streaks running along the stroke, drier toward the end
    br = noise1d(1024, 1.6); br = (br - br.min()) / (br.max() - br.min() + 1e-6)
    bi = np.clip(((s / width + 0.5) * 1023).astype(int), 0, 1023)
    thr = dry * 0.35 + dry * np.clip(t, 0, 1) ** 2.2
    a = np.clip((br[bi] - thr) * 5, 0, 1)
    edge = np.clip((half - np.abs(s)) / 3.0, 0, 1)
    a = a * edge * inside * (0.88 + 0.12 * rng.random())
    a = gaussian_filter(a, 0.6)
    canvas[:] = canvas * (1 - a[..., None]) + color[None, None, :] * a[..., None]
    alpha_acc[:] = np.maximum(alpha_acc, a)

def pick():
    return cols[rng.choice(len(cols), p=wts)]

# ---- face paint: diagonal strokes over the silhouette ----
ys, xs = np.nonzero(A > 0.5)
cx, top, bot = xs.mean(), ys.min(), ys.max()
canvas = np.full((H, W, 3), 255, np.float32); acc = np.zeros((H, W), np.float32)
ang = np.deg2rad(-62)
for i in range(46):
    ln = rng.uniform(160, 380); wd = rng.uniform(34, 92)
    c0 = np.array([rng.uniform(cx - 260, cx + 260), rng.uniform(top + 20, bot)])
    a = ang + rng.normal(0, .16)
    v = np.array([np.cos(a), np.sin(a)]) * ln / 2
    stroke(canvas, acc, c0 - v, c0 + v, wd, pick(), dry=rng.uniform(.2, .55))

light = (1 - ink)
rgb = canvas * light[..., None] + np.zeros(3)[None, None, :] * ink[..., None]   # paint where light, black where dark
out = np.dstack([rgb, A * 255]).clip(0, 255).astype(np.uint8)
Image.fromarray(out, "RGBA").save(f"{outdir}/paint.png")

# ---- left background flicks (behind the shoulder) ----
BW, BH = 700, 620
YY, XX = np.mgrid[0:BH, 0:BW].astype(np.float32)
bg = np.full((BH, BW, 3), 255, np.float32); bacc = np.zeros((BH, BW), np.float32)
for i in range(22):
    x0 = rng.uniform(80, 640); y0 = rng.uniform(380, 610)
    a = np.deg2rad(rng.uniform(-115, -55)); ln = rng.uniform(120, 300); wd = rng.uniform(22, 60)
    p1 = (x0 + np.cos(a) * ln, y0 + np.sin(a) * ln)
    stroke(bg, bacc, (x0, y0), p1, wd, pick(), dry=rng.uniform(.35, .7))
bgout = np.dstack([bg, bacc * 255 * 0.92]).clip(0, 255).astype(np.uint8)
Image.fromarray(bgout, "RGBA").save(f"{outdir}/paintbg.png")
print("ok", T)
