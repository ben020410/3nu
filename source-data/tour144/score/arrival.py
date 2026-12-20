"""Original 3NU closing signature. Run with NumPy and FFMPEG on PATH."""
import os
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

RATE = 44100
DEST = Path(__file__).resolve().parents[3] / 'dist/assets/tour144/arrival.m4a'
mix = np.zeros((round(2.88 * RATE), 2))


def note(offset, midi, amount, pan, decay, bell=True):
    start = round(offset * RATE)
    t = np.arange(len(mix) - start) / RATE
    phase = 2 * np.pi * 440 * 2 ** ((midi - 69) / 12) * t
    sound = np.zeros_like(t)
    # A wood mallet blooming into a soft harmonic choir, with a short strike.
    attack = .005 if bell else .065
    for i, a in enumerate((1, .28, .115, .055, .024) if bell else (1, .22, .04), 1):
        sound += a * np.sin(i * phase + .16 * (i - 1)) * np.exp(-t * (1 + .6 * (i - 1)) / decay)
    if bell:
        sound += .18 * np.sin(4.01 * phase) * np.exp(-t / .07)
    sound *= (1 - np.exp(-t / attack)) * amount
    mix[start:] += sound[:, None] * np.sqrt([.5 - pan / 2, .5 + pan / 2])


# D major, echoing the tour's opening A–D leap. Two quick pickups, then
# the first sustained note as the wordmark settles.
note(.015, 69, .74, -.20, .34)
note(.145, 74, .91, .22, .48)
note(.370, 78, .81, .03, .52)
note(.373, 62, .58, 0, .56, False)
note(.380, 69, .39, .24, .54, False)
note(.390, 74, .36, -.26, .57, False)
note(.400, 81, .13, -.10, .35)
for delay, gain in ((.039, .13), (.073, .075), (.105, .045), (.166, .043), (.211, .035)):
    k = round(delay * RATE)
    mix[k:] += mix[:-k, ::-1].copy() * gain
fade = round(.25 * RATE)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mix *= 10 ** (-8 / 20) / np.max(np.abs(mix))

with tempfile.TemporaryDirectory() as tmp:
    source = Path(tmp) / 'arrival.wav'
    with wave.open(str(source), 'wb') as f:
        f.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        f.writeframes(np.rint(32767 * mix).astype('<i2').tobytes())
    subprocess.run([os.getenv('FFMPEG', 'ffmpeg'), '-v', 'error', '-y', '-i', str(source),
                    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart',
                    '-movie_timescale', str(RATE), '-metadata', 'artist=3NU',
                    '-metadata', 'title=Arrival', str(DEST)], check=True)
