# Stitches the 6 zoom tiles of one 1.5x-density capture into capHD/<name>.png (2880x1334).
# Usage: python stitch_hd.py <name> <tile_dir> <idx1> <idx2> <idx3> <idx4> <idx5> <idx6>
#   idx = the trailing number of each saved screenshot (screenshot-<stamp>-<idx>.png), in capture order:
#   (0,0) left, (0,0) right, (640,0) right, (0,296.333) left, (0,296.333) right, (640,296.333) right.
# Tiles land at x = 0, 640, 1280 and y = 0, 296.333 in 1x capture pixels (frame 1920x889).
import sys, os, glob
from PIL import Image
name, d, idx = sys.argv[1], sys.argv[2], sys.argv[3:9]
K = 1.5
pos = [(0, 0), (640, 0), (1280, 0), (0, 296.333), (640, 296.333), (1280, 296.333)]
out = Image.new('RGB', (round(1920 * K), round(889 * K)), (10, 10, 10))
for i, (x, y) in zip(idx, pos):
    m = glob.glob(os.path.join(d, f'screenshot-*-{i}.png'))
    if len(m) != 1: raise SystemExit(f'tile {i}: found {m}')
    out.paste(Image.open(m[0]).convert('RGB'), (round(x * K), round(y * K)))
os.makedirs('capHD', exist_ok=True)
out.save(f'capHD/{name}.png', compress_level=3)
print(f'capHD/{name}.png', out.size)
