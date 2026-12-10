# Contact sheets from snaps/<t>.jpg: 6 frames per sheet, in time order -> snaps/sheet-<n>.jpg
import glob, os, sys
from PIL import Image
d = sys.argv[1] if len(sys.argv) > 1 else 'snaps'
fs = sorted((f for f in glob.glob(os.path.join(d, '*.jpg')) if not os.path.basename(f).startswith('sheet')),
            key=lambda f: float(os.path.basename(f)[:-4]))
for i in range(0, len(fs), 6):
    s = Image.new('RGB', (1920, 1620))
    for j, f in enumerate(fs[i:i + 6]):
        s.paste(Image.open(f).resize((960, 540)), ((j % 2) * 960, (j // 2) * 540))
    s.save(os.path.join(d, f'sheet-{i // 6}.jpg'), quality=80)
print(f'{(len(fs) + 5) // 6} sheet(s) in {d}/')
