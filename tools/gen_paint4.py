"""Sketch + paint portrait (Adham 'designer' style), plus a cleaned, enhanced photo.
usage: gen_paint4.py face.png outdir T K seed sketch hatch
  T      global ink threshold (hair)
  K      local-contrast threshold (eyes, nose, mouth)
  sketch 0..1 strength of XDoG pencil lines
  hatch  0..1 strength of diagonal hatching in shadows"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageEnhance
from scipy.ndimage import (gaussian_filter, gaussian_filter1d, binary_opening, binary_closing,
                           binary_dilation, binary_erosion, binary_fill_holes, label, distance_transform_edt)

src, outdir = sys.argv[1], sys.argv[2]
T, K = float(sys.argv[3]), float(sys.argv[4]); seed = int(sys.argv[5])
SK, HT = float(sys.argv[6]), float(sys.argv[7])
rng = np.random.default_rng(seed)
im = Image.open(src).convert("RGBA"); W, H = im.size

# ---------- 1. clean the cut-out edge (remove the grey halo) ----------
A0 = np.asarray(im.split()[3], np.float32) / 255
solid = A0 > .5
core = binary_erosion(solid, iterations=3)                    # pull the edge in by ~3px
A = gaussian_filter(core.astype(np.float32), 1.1)
RGB0 = np.asarray(im.convert("RGB"), np.float32)
# decontaminate edge colours: copy colour from the nearest interior pixel
inner = binary_erosion(solid, iterations=6)
_, (iy, ix) = distance_transform_edt(~inner, return_indices=True)
edge_zone = solid & ~inner
RGB = RGB0.copy(); RGB[edge_zone] = RGB0[iy[edge_zone], ix[edge_zone]]

# enhanced photo (right half)
photo = Image.fromarray(RGB.clip(0, 255).astype(np.uint8))
photo = photo.filter(ImageFilter.UnsharpMask(radius=3, percent=35, threshold=2))
photo = ImageEnhance.Contrast(photo).enhance(1.06)
photo = ImageEnhance.Color(photo).enhance(0.9)
photo.putalpha(Image.fromarray((A * 255).astype(np.uint8)))
photo.save(f"{outdir}/photo.png")

# ---------- 2. stencil ink ----------
g = ImageOps.autocontrast(Image.fromarray(RGB.astype(np.uint8)).convert("L"), cutoff=1)
Lr = np.asarray(g, np.float32) / 255                  # raw (for sketch lines)
L = gaussian_filter(Lr, 2.4)                          # smoothed (for masses)
ys, xs = np.nonzero(A > .5); top = ys.min()
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
suit = ((RGB[..., 2] - RGB[..., 0]) > 16) & (L < .5)
suit = binary_closing(binary_opening(suit, iterations=3), iterations=4)
suit_x = binary_dilation(suit, iterations=9)
skin = (RGB[..., 0] > RGB[..., 2] + 12) & (A > .5) & ~suit
face_rows = np.nonzero(skin[: int(H * .6)].any(1))[0]

glob = (L < T) & ~suit_x
hair = binary_fill_holes(binary_closing(glob & (YY < top + H * .24), iterations=6))
glob = glob | hair
local_fine = (L - gaussian_filter(L, 7)) < -K
local_wide = (L - gaussian_filter(L, 22)) < -(K * 1.6)
ink = (glob | ((local_fine | local_wide) & ~suit_x)) & (gaussian_filter(A, 4) > .92)
ink = binary_opening(ink, iterations=1); ink[int(H * .62):, :] = False
lab, n = label(ink); sz = np.bincount(lab.ravel()); keep = sz > 60; keep[0] = False; ink = keep[lab]
ink = gaussian_filter(ink.astype(np.float32), 1.5); ink = np.clip((ink - .5) * 6 + .5, 0, 1)

# ---------- 3. sketch lines: XDoG on the raw image ----------
def xdog(img, sigma, k=1.6, tau=.985, eps=-.015, phi=60):
    d = gaussian_filter(img, sigma) - tau * gaussian_filter(img, sigma * k)
    return 1 - np.where(d >= eps, 1.0, 1 + np.tanh(phi * (d - eps)))   # 1 = line
lines = np.maximum(xdog(Lr, 1.3) * .9, xdog(Lr, 2.6) * .6)
mask_face = (A > .5) & ~suit_x
mask_body = (A > .5) & suit_x
lines = lines * (mask_face * 1.0 + mask_body * .55)
lines[lines < .25] = 0
lines = gaussian_filter(lines, .5) * SK
# rough outline of the silhouette, drawn like a pen line with varying weight
dist_in = distance_transform_edt(A > .5)
wob = gaussian_filter(rng.standard_normal((H, W)), 6); wob = wob / np.abs(wob).max()
outline = np.clip(1 - np.abs(dist_in - (2.2 + 1.6 * wob)) / 1.2, 0, 1) * (A > .3)
outline *= (YY < H * .97)
lines = np.maximum(lines, outline * .95)

# ---------- 4. hatching in mid-shadow areas of the face ----------
shade = np.clip((.62 - L) / .2, 0, 1) * mask_face * (1 - (ink > .5))
hx = np.sin((XX * .70 + YY * .72) / 3.1)                 # 45° hatch lines
hatch = np.clip((hx - .72) * 6, 0, 1) * shade * HT
hatch *= gaussian_filter((rng.random((H, W)) > .25).astype(np.float32), 1.2)  # break the lines up

# ---------- 5. paint strokes ----------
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

canvas = np.full((H, W, 3), 255, np.float32); acc = np.zeros((H, W), np.float32)
cx = xs.mean(); ang0 = np.deg2rad(-60); fy0, fy1 = face_rows.min(), face_rows.max()
for _ in range(26):
    c0 = np.array([rng.normal(cx, W * .09), rng.uniform(fy0 - 40, fy1 + 60)])
    a = ang0 + rng.normal(0, .14); ln = rng.uniform(220, 420); v = np.array([np.cos(a), np.sin(a)]) * ln / 2
    stroke(canvas, acc, YY, XX, c0 - v, c0 + v, rng.uniform(60, 130), pick(), rng.uniform(.12, .38))
for _ in range(22):
    c0 = np.array([rng.uniform(W * .08, W * .95), rng.uniform(H * .6, H * 1.02)])
    a = ang0 + rng.normal(0, .2); ln = rng.uniform(200, 420); v = np.array([np.cos(a), np.sin(a)]) * ln / 2
    stroke(canvas, acc, YY, XX, c0 - v, c0 + v, rng.uniform(50, 110), pick(), rng.uniform(.35, .65))

# paper texture on the white so the gaps read as sketch paper, not empty
paper = 1 - .05 * gaussian_filter(rng.random((H, W)), .8)
canvas = canvas * paper[..., None]

INK = np.array([24, 22, 26], np.float32)
dark = np.clip(np.maximum.reduce([ink, lines * .92, hatch * .75]), 0, 1)
out = canvas * (1 - dark[..., None]) + INK * dark[..., None]
Image.fromarray(np.dstack([out, A * 255]).clip(0, 255).astype(np.uint8), "RGBA").save(f"{outdir}/paint.png")
print("ok", T, K, seed, SK, HT)
