
import json, urllib.request, os
from PIL import Image, ImageDraw
base = r"C:/Users/Musa/Documents/07 - Projects/cadelora/research/mobbin-113"
os.makedirs(base, exist_ok=True)
data = json.load(open(r"C:/Users/Musa/Documents/07 - Projects/cadelora/research/mobbin-113.json"))
paths = []
for name, url in data.items():
    p = os.path.join(base, name + ".webp")
    if not os.path.exists(p):
        try:
            req = urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30) as r, open(p, "wb") as f:
                f.write(r.read())
        except Exception as e:
            print("ERR", name, e); continue
    try:
        im = Image.open(p).convert("RGB")
        paths.append((name, im))
    except Exception as e:
        print("BAD", name, e)
print("downloaded", len(paths))
# contact sheets: 3 cols x 2 rows per sheet
def sheet(items, out, cell_w=760, cell_h=560):
    cols, rows = 3, 2
    W, H = cols*cell_w, rows*(cell_h+30)
    canvas = Image.new("RGB", (W,H), (18,18,18))
    d = ImageDraw.Draw(canvas)
    for i,(name,im) in enumerate(items):
        cx = (i%cols)*cell_w; cy = (i//cols)*(cell_h+30)
        im2 = im.copy(); im2.thumbnail((cell_w-16, cell_h-16))
        canvas.paste(im2, (cx+8+(cell_w-16-im2.width)//2, cy+30+(cell_h-16-im2.height)//2))
        d.text((cx+10, cy+8), name, fill=(255,255,255))
    canvas.save(out, quality=85)
    print("sheet", out, len(items))
for i in range(0, len(paths), 6):
    sheet(paths[i:i+6], os.path.join(base, f"sheet-{i//6+1}.jpg"))
