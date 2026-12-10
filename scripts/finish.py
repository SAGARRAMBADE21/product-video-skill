# Builds the voice track from timeline.json, muxes it with the silent render, and makes a WebM copy.
# Usage: python finish.py <silent.mp4> <vo_dir> <out_basename>
#   timeline.json (from snap.js) gives each line's start time; <vo_dir>/<id>.mp3 are the recorded lines.
# Writes <out>.mp4 (H.264 + stereo AAC, for Media Player / sharing) and <out>.webm (VP9 + Opus, plays with
# sound inside VS Code, which can't play AAC), then prints duration and loudness as a check.
import json, subprocess, sys, wave, numpy as np, imageio_ffmpeg
silent, vo, out = sys.argv[1], sys.argv[2], sys.argv[3]
FF = imageio_ffmpeg.get_ffmpeg_exe(); SR = 48000
tl = json.load(open('timeline.json'))
N = int((tl['duration'] + 1) * SR); buf = np.zeros(N, np.float32)
for vid, at in tl['vo']:
    raw = subprocess.run([FF, '-v', 'error', '-i', f'{vo}/{vid}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32); i = int(at * SR); buf[i:i + len(x)] += x[:N - i]
buf = buf[:int(tl['duration'] * SR)]; buf = buf / (np.abs(buf).max() + 1e-9) * 0.89
with wave.open(f'{out}-voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf * 32767).astype(np.int16).tobytes())
run = lambda *a: subprocess.run([FF, '-y', '-v', 'error', *a], check=True)
run('-i', silent, '-i', f'{out}-voice.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-ac', '2', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{out}.mp4')
run('-i', f'{out}.mp4', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '24', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-c:a', 'libopus', '-ac', '2', '-b:a', '128k', f'{out}.webm')
info = subprocess.run([FF, '-i', f'{out}.mp4', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('\n'.join(l for l in info.splitlines() if 'Duration' in l or 'mean_volume' in l or 'Audio:' in l))
print('wrote', f'{out}.mp4', f'{out}.webm')
