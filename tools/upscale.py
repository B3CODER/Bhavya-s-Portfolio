"""Crop the photo to head-and-shoulders, super-resolve x4 with EDSR, then cut out the background."""
import sys
import numpy as np
import cv2
from PIL import Image, ImageFilter
from rembg import remove, new_session

src, cut_ref, model, out = sys.argv[1:5]
ref = np.asarray(Image.open(cut_ref).split()[3])
ys, xs = np.nonzero(ref > 128)
top = ys.min()
# head centre: mean x of the top 120 rows of the silhouette
head = ref[top:top + 120] > 128
hx = int(np.nonzero(head)[1].mean())
size = 290                                   # square crop in source px: hair top -> upper chest
x0 = max(0, min(400 - size, hx - size // 2)); y0 = max(0, top - 14)
print("crop", x0, y0, size, "head x", hx, "top", top)

img = cv2.imread(src)
crop = img[y0:y0 + size, x0:x0 + size]
sr = cv2.dnn_superres.DnnSuperResImpl_create()
sr.readModel(model); sr.setModel("edsr", 4)
up = sr.upsample(crop)                       # 1160 x 1160
up = cv2.resize(up, (1000, 1000), interpolation=cv2.INTER_AREA)
rgb = Image.fromarray(cv2.cvtColor(up, cv2.COLOR_BGR2RGB))
rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
cutout = remove(rgb, session=new_session("isnet-general-use"), post_process_mask=True)
r, g, b, a = cutout.split()
a = a.filter(ImageFilter.GaussianBlur(1.3)).point(lambda v: 0 if v < 18 else min(255, int(v * 1.08)))
cutout = Image.merge("RGBA", (r, g, b, a))
cutout.save(out)
print("saved", out, cutout.size)
