import sys, re
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageEnhance, ImageFilter
src, out_h, out_c, fontp = sys.argv[1:5]
S = 2
cut = Image.open(src).convert("RGBA")
W, H = cut.size[0]*S, cut.size[1]*S
big = cut.resize((W, H), Image.LANCZOS)
_r,_g,_b,_a = big.split()
_a = _a.filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 0 if v < 18 else min(255, int(v*1.08)))
big = Image.merge("RGBA", (_r,_g,_b,_a))
big.save(out_h)
alpha = big.split()[3]

# base: tinted mono version of the face so the form reads clearly
gray = ImageEnhance.Contrast(ImageOps.autocontrast(big.convert("L"), cutoff=2)).enhance(1.35)
tint = ImageOps.colorize(gray, black="#0c1030", mid="#3550f0", white="#e9ecff").convert("RGBA")
base = Image.new("RGBA", (W, H), (0,0,0,0))
a2 = alpha.point(lambda v: int(v*0.92))
base.paste(tint, (0,0), a2)

CODE = '''from langgraph.graph import StateGraph, END
graph = StateGraph(AgentState)
graph.add_node("router", route_intent)
graph.add_node("tools", ToolNode(opta_tools))
graph.add_conditional_edges("router", pick_tool)
async def answer(query: str, user: User) -> str:
    if (hit := await cache.get(key(query))): return hit
    docs = await milvus.search(embed(query), top_k=8)
    ranked = rerank(query, docs)[:5]
    resp = claude.messages.create(model=MODEL, tools=tools_for(user.role), messages=history)
    while resp.stop_reason == "tool_use":
        result = await run_tool(resp.tool_call)
    await cache.set(key(query), resp.text, ttl=3600)
    return resp.text
chunks = chunk(page, size=512, overlap=64)
vectors = voyage.embed(chunks, model="voyage-3")
if sha256(page) == seen[url]: continue  # skip unchanged
stt = transcribe(pcm_stream, vad=True); tts.speak(reply)
'''
text = CODE.replace("\n", "  ")
KW = set("from import def async await return if while for in as continue class".split())
cols = []
for m in re.finditer(r'"[^"]*"|#[^ ]*|[A-Za-z_]+|\d+|.', text):
    t = m.group(0)
    if t.startswith('"'): c = "str"
    elif t.startswith('#'): c = "com"
    elif t in KW: c = "kw"
    elif t[0].isdigit(): c = "num"
    elif re.match(r'[A-Za-z_]', t): c = "id"
    else: c = "op"
    cols += [c]*len(t)
PAL = {"kw":(53,80,240),"str":(214,96,40),"num":(176,52,140),"com":(120,128,150),"op":(70,74,90)}

font = ImageFont.truetype(fontp, 13)
cw = font.getbbox("M")[2]; lh = int(cw*1.75)
layer = Image.new("RGBA", (W, H), (0,0,0,0))
d = ImageDraw.Draw(layer)
px = big.load(); px2 = gray.load(); i = 0
for y in range(0, H, lh):
    for x in range(0, W, cw):
        ch = text[i % len(text)]; c = cols[i % len(text)]; i += 1
        cx, cy = min(W-1, x+cw//2), min(H-1, y+lh//2)
        r,g,b,a = px[cx, cy]
        if a < 150 or ch == " ": continue
        lum = (0.299*r+0.587*g+0.114*b)/255
        tl = px2[cx, cy] / 255
        if tl < 0.5:
            rgb = {"kw":(255,214,102),"str":(255,150,110),"num":(255,140,210),"com":(150,160,200)}.get(c,(200,210,255))
            av = int(95 + 110*(0.5-tl)*2)
        else:
            rgb = {"kw":(20,30,140),"str":(170,60,20),"num":(140,30,110),"com":(90,100,130)}.get(c,(14,18,54))
            av = int(80 + 110*(tl-0.5)*2)
        d.text((x, y), ch, font=font, fill=rgb+(av,))
out = Image.alpha_composite(base, layer)
out.save(out_c)
# preview: both on paper, split at middle
paper = Image.new("RGBA", (W*2+40, H), (232,225,207,255))
paper.alpha_composite(big, (0,0)); paper.alpha_composite(out, (W+40,0))
sp = Image.new("RGBA",(W,H),(232,225,207,255)); left = big.crop((0,0,W//2,H)); right = out.crop((W//2,0,W,H))
sp.alpha_composite(left,(0,0)); sp.alpha_composite(right,(W//2,0))
paper.convert("RGB").save(out_c.replace(".png","-preview.png"))
sp.convert("RGB").save(out_c.replace(".png","-split.png"))
print("ok", W, H, cw, lh)

out.crop((W//2-170,60,W//2+170,400)).resize((680,680)).convert("RGB").save(out_c.replace(".png","-zoom.png"))
