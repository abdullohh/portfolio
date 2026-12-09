# Comfort Travel cover: three of the original app screens side by side (nothing redrawn).
from PIL import Image
src = "public/media/figma/comfort-travel_%s.jpg"
canvas = Image.new("RGB", (1600, 1000), (91, 33, 182))
w, h = 400, 868
for i, node in enumerate(["4-21", "22-314", "28-2094"]):
    im = Image.open(src % node).convert("RGB")
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).crop((0, 0, w, h))
    canvas.paste(im, (100 + i * (w + 100), 66 if i == 1 else 132))
canvas.save("public/media/comfort-cover.jpg", quality=90)
