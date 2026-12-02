"""Painted-stencil portrait (Adham 'designer' style) from a cut-out photo.
usage: gen_paint3.py face.png outdir T K seed
  T = global ink threshold (hair, glasses), K = local-contrast threshold (eyes, nose, mouth, lapels)"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy.ndimage import gaussian_filter, gaussian_filter1d, binary_opening, binary_closing, label

src, outdir = sys.argv[1], sys.argv[2]
T = float(sys.argv[3]); K = float(sys.argv[4]); seed = int(sys.argv[5])
rng = np.random.default_rng(seed)
im = Image.open(src).convert("RGBA"); W, H = im.size
A = np.asarray(im.split()[3], np.float32) / 255
RGB = np.asarray(im.convert("RGB"), np.float32)
g = ImageOps.autocontrast(im.convert("L"), cutoff=1).filter(ImageFilter.GaussianBlur(2.4))
L = np.asarray(g, np.float32) / 255

# regions
ys, xs = np.nonzero(A > .5); top = ys.min()
suit = ((RGB[..., 2] - RGB[..., 0]) > 16) & (L < .5)
suit = binary_closing(binary_opening(suit, iterations=3), iterations=4)
skin = (RGB[..., 0] > RGB[..., 2] + 12) & (A > .5) & ~suit
face_rows = np.nonzero(skin[: int(H * .6)].any(1))[0]

from scipy.ndimage import binary_dilation
suit_x = binary_dilation(suit, iterations=9)
from scipy.ndimage import binary_fill_holes
glob = (L < T) & ~suit_x
hair = binary_fill_holes(binary_closing(glob & (YY_ := np.mgrid[0:H,0:W][0] < (top + (H*.24))), iterations=6))
glob = glob | hair
local_fine = (L - gaussian_filter(L, 7)) < -K            # eyes, nostrils, lips, glasses
local_wide = (L - gaussian_filter(L, 22)) < -(K * 1.6)    # shadow masses: under nose, jaw, neck
local_suit = np.zeros_like(suit)   # only strong edges on the suit (lapels)
ink = (glob | ((local_fine | local_wide) & ~suit_x) | local_suit) & (gaussian_filter(A, 4) > .92)
ink = binary_opening(ink, iterations=1)
ink[int(H*.62):, :] = False
# drop specks
lab, n = label(ink); sizes = np.bincount(lab.ravel()); keep = sizes > 60; keep[0] = False
ink = keep[lab]
ink = gaussian_filter(ink.astype(np.float32), 1.5); ink = np.clip((ink - .5) * 6 + .5, 0, 1)

PAL = np.array([(126, 190, 192), (236, 184, 62), (242, 174, 156), (216, 58, 46), (248, 210, 200)], np.float32)
WT = np.array([.31, .27, .22, .09, .11]); WT /= WT.sum()
pick = lambda: PAL[rng.choice(5, p=WT)]

def noise1d(n, sm): return gaussian_filter1d(rng.standard_normal(n), sm, mode="wrap")

def stroke(canvas, acc, YY, XX, p0, p1, width, color, dry):
    p0 = np.array(p0, np.float32); p1 = np.array(p1, np.float32)
    d = p1 - p0; Ln = float(np.hypot(*d)); u = d / Ln; nrm = np.array([-u[1], u[0]])
    t = ((XX - p0[0]) * u[0] + (YY - p0[1]) * u[1]) / Ln
    s = (XX - p0[0]) * nrm[0] + (YY - p0[1]) * nrm[1]
    wob = noise1d(256, 10); wob /= np.abs(wob).max() + 1e-6
    half = width / 2 * (1 + .16 * wob[np.clip((t * 255).astype(int), 0, 255)])
    en = noise1d(512, 3); en /= np.abs(en).max() + 1e-6
    si = np.clip(((s / width + .5) * 511).astype(int), 0, 511)
    inside = (t > .05 * en[si]) & (t < 1 - .1 * np.abs(en[(si * 7) % 512])) & (np.abs(s) < half)
    br = noise1d(1024, 1.7); br = (br - br.min()) / (br.max() - br.min() + 1e-6)
    thr = dry * .3 + dry * np.clip(t, 0, 1) ** 2.4
    a = np.clip((br[np.clip(((s / width + .5) * 1023).astype(int), 0, 1023)] - thr) * 5, 0, 1)
    a = gaussian_filter(a * np.clip((half - np.abs(s)) / 3, 0, 1) * inside, .6) * (.9 + .1 * rng.random())
    canvas[:] = canvas * (1 - a[..., None]) + color * a[..., None]
    acc[:] = np.maximum(acc, a)

YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
canvas = np.full((H, W, 3), 255, np.float32); acc = np.zeros((H, W), np.float32)
cx = xs.mean(); ang0 = np.deg2rad(-60)
fy0, fy1 = face_rows.min(), face_rows.max()
# face + neck: bold, dense, wide strokes
for _ in range(30):
    c0 = np.array([rng.normal(cx, W * .09), rng.uniform(fy0 - 40, fy1 + 60)])
    a = ang0 + rng.normal(0, .14); ln = rng.uniform(220, 420); v = np.array([np.cos(a), np.sin(a)]) * ln / 2
    stroke(canvas, acc, YY, XX, c0 - v, c0 + v, rng.uniform(70, 140), pick(), rng.uniform(.08, .3))
# shoulders / suit: lighter, more white showing (like Adham's t-shirt)
for _ in range(26):
    c0 = np.array([rng.uniform(W * .08, W * .95), rng.uniform(H * .6, H * 1.02)])
    a = ang0 + rng.normal(0, .2); ln = rng.uniform(200, 420); v = np.array([np.cos(a), np.sin(a)]) * ln / 2
    stroke(canvas, acc, YY, XX, c0 - v, c0 + v, rng.uniform(50, 110), pick(), rng.uniform(.3, .6))

out = canvas * (1 - ink[..., None])
Image.fromarray(np.dstack([out, A * 255]).clip(0, 255).astype(np.uint8), "RGBA").save(f"{outdir}/paint.png")

# compact background flicks behind the left shoulder (Adham-style cluster)
BW, BH = 620, 520
YY, XX = np.mgrid[0:BH, 0:BW].astype(np.float32)
bg = np.full((BH, BW, 3), 255, np.float32); bacc = np.zeros((BH, BW), np.float32)
for i in range(15):
    x0 = rng.uniform(150, 560) + (i % 3) * 10; y0 = rng.uniform(430, 515)
    a = np.deg2rad(rng.uniform(-118, -62)); ln = rng.uniform(120, 300) * (0.6 + .4 * (x0 - 150) / 410)
    stroke(bg, bacc, YY, XX, (x0, y0), (x0 + np.cos(a) * ln, y0 + np.sin(a) * ln), rng.uniform(26, 62), pick(), rng.uniform(.3, .65))
fade = np.clip((XX - 90) / 160, 0, 1)                      # soft fade toward the left edge
Image.fromarray(np.dstack([bg, bacc * fade * 255 * .95]).clip(0, 255).astype(np.uint8), "RGBA").save(f"{outdir}/paintbg.png")
print("ok", T, K, seed, "face rows", fy0, fy1)
