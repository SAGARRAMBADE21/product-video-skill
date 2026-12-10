# Records narration lines with edge-tts and saves word timings.
# Usage: python record_vo.py <script.json> <out_dir> [--voice en-US-AndrewNeural] [--rate +4%] [--only id1,id2]
#   script.json: {"s00": "First line.", "s01": "Second line.", ...}  (ids in playback order)
# Writes <out_dir>/<id>.mp3 and <out_dir>/words.json:
#   {"s00": {"text": "...", "words": [[word, offset_s, duration_s], ...]}, ...}
# --only re-records some lines and keeps the rest of words.json.
import json, asyncio, sys, os, argparse
import edge_tts

ap = argparse.ArgumentParser()
ap.add_argument('script'); ap.add_argument('out')
ap.add_argument('--voice', default='en-US-AndrewNeural'); ap.add_argument('--rate', default='+4%')
ap.add_argument('--only', default='')
a = ap.parse_args()
lines = json.load(open(a.script, encoding='utf8'))
os.makedirs(a.out, exist_ok=True)
wpath = os.path.join(a.out, 'words.json')
W = json.load(open(wpath)) if (a.only and os.path.exists(wpath)) else {}
todo = [k for k in lines if not a.only or k in a.only.split(',')]

async def one(k, t):
    for attempt in range(4):
        try:
            c = edge_tts.Communicate(t, a.voice, rate=a.rate, boundary='WordBoundary')
            audio, words = bytearray(), []
            async for ch in c.stream():
                if ch['type'] == 'audio': audio += ch['data']
                elif ch['type'] == 'WordBoundary':
                    words.append([ch['text'], round(ch['offset'] / 1e7, 3), round(ch['duration'] / 1e7, 3)])
            open(os.path.join(a.out, f'{k}.mp3'), 'wb').write(audio)
            return words
        except Exception as e:
            print('retry', k, e)
    raise SystemExit(f'failed to record {k}')

for k in todo:
    W[k] = {'text': lines[k], 'words': asyncio.run(one(k, lines[k]))}
W = {k: W[k] for k in lines if k in W}  # keep playback order
json.dump(W, open(wpath, 'w'), indent=0)
total = 0
for k, v in W.items():
    last = v['words'][-1]; total += last[1] + last[2]
    print(k, ' '.join(f'{w}@{o}' for w, o, _ in v['words']))
print('speech seconds:', round(total, 1))
