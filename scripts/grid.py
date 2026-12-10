# Writes a gridded preview of a capture so you can read element coordinates.
# Usage: python grid.py <capHD/name.png> <out.png>
# Grid lines every 100 capture px (1x space, 1920x889), labels in yellow.
# Coordinates for rings, cursors and typers are in this 1x space: read them off the grid.
import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB').resize((1280, 593)); d = ImageDraw.Draw(im); k = 1280 / 1920
for x in range(0, 1920, 100): d.line((x * k, 0, x * k, 593), fill=(255, 0, 255) if x % 500 == 0 else (90, 0, 90))
for y in range(0, 889, 100): d.line((0, y * k, 1280, y * k), fill=(255, 0, 255) if y % 500 == 0 else (90, 0, 90))
for x in range(0, 1920, 200): d.text((x * k + 2, 2), str(x), fill=(255, 255, 0))
for y in range(100, 889, 100): d.text((2, y * k + 2), str(y), fill=(255, 255, 0))
im.save(sys.argv[2]); print('preview pixel x 1.5 = capture px')
