import sys
from PIL import Image
from rembg import remove, new_session
src, out, model = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert("RGB")
s = new_session(model)
cut = remove(im, session=s, post_process_mask=True)
cut.save(out)
print(out, cut.size, cut.getbbox())
