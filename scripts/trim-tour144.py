"""Cut the Korean voice session and its captions, without re-encoding.

Run python3 scripts/trim-tour144.py. The source contains an editor's handle
of 43 silent AAC frames immediately before each new chapter. Keep narration
and its intentional pauses, and remove exactly those whole silent frames.
The separate musical logo is built by source-data/tour144/score/arrival.py.
"""
from hashlib import sha256
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'source-data/tour144'
audio = (SOURCE / 'guide-ko-untrimmed.m4a').read_bytes()
template = (SOURCE / 'tour-story-untrimmed.js').read_text(encoding='utf-8')
story, _ = json.JSONDecoder().raw_decode(template.split(' = ', 1)[1])
BLOCK, RATE, HANDLE = 1024, 44100, 43
SILENCE = bytes.fromhex('01182007')


def uint(data, p):
    return struct.unpack_from('>I', data, p)[0]


def atom(name):
    return audio.index(name.encode('ascii'))


def patch(data, p, value):
    struct.pack_into('>I', data, p, value)


# FFmpeg faststart master with one mono AAC-LC track, one priming frame,
# contiguous data and one stsc entry per chunk. Reject changed layouts.
stsz, stco, stsc, mdat = map(atom, ['stsz', 'stco', 'stsc', 'mdat'])
count = uint(audio, stsz + 12)
chunks = uint(audio, stco + 8)
assert atom('moov') < mdat and uint(audio, stsz + 8) == 0
assert uint(audio, atom('mvhd') + 16) == uint(audio, atom('mdhd') + 16) == RATE
assert uint(audio, atom('elst') + 16) == BLOCK
assert uint(audio, stsc + 8) == chunks
assert uint(audio, atom('stts') + 12) == count - 1
sizes = struct.unpack_from(f'>{count}I', audio, stsz + 16)
frames, pos = [], mdat + 4
for size in sizes:
    frames.append(audio[pos:pos + size])
    pos += size
assert pos == len(audio)

remove = set()
for i, cue in enumerate(story):
    if not i:
        assert cue['at'] == 0
        continue
    index = 1 + round(cue['at'] * RATE / BLOCK)
    # A periodic encoder tag sometimes falls in a pause. Preserve it and
    # take the adjacent silent packet instead, staying inside the gap.
    safe = [k for k in range(index - HANDLE, index + 3)
            if frames[k] == SILENCE and k not in remove]
    if len(safe) < HANDLE:
        raise ValueError(f'Unexpected audio in the edit handle at {cue["title"]}')
    remove.update(safe[:HANDLE])
    cue['at'] = round(cue['at'] - len(remove) * BLOCK / RATE, 6)
    assert cue['at'] > story[i-1]['at'] + story[i-1]['voiceEnd']

n = len(remove)
header = bytearray(audio[:mdat + 4])
for name in ('moov', 'trak', 'mdia', 'minf', 'stbl', 'stsz', 'mdat'):
    p = atom(name) - 4
    patch(header, p, uint(audio, p) - 4 * n)
for name, offset in [('mvhd', 20), ('tkhd', 24), ('elst', 12), ('mdhd', 20)]:
    p = atom(name) + offset
    patch(header, p, uint(audio, p) - n * BLOCK)
for name, offset in [('stts', 12), ('stsz', 12), ('sbgp', 16)]:
    p = atom(name) + offset
    patch(header, p, uint(audio, p) - n)

first, cut = 0, 0
for i in range(chunks):
    p = stsc + 12 + i * 12
    assert uint(audio, p) == i + 1
    length = uint(audio, p + 4)
    removed = sum(first <= k < first + length for k in remove)
    patch(header, p + 4, length - removed)
    offset = stco + 12 + i * 4
    assert uint(audio, offset) == mdat + 4 + sum(sizes[:first])
    patch(header, offset, uint(audio, offset) - 4 * (n + cut))
    first += length
    cut += removed
assert first == count and cut == n
duration = uint(header, atom('mvhd') + 20) / RATE
assert story[-1]['at'] + story[-1]['logoAt'] + 2.88 < duration
kept = [frame for k, frame in enumerate(frames) if k not in remove]

# Distribute two long uphill rests over the natural sentence breaks. All
# coordinates are half-open AAC packet ranges on the trimmed master. Move
# whole packets, including their quiet handles. No resampling or re-encode.
# Keep the two encoder metadata packets at 4094 and 4307 in sequence.
if sha256(b''.join(kept)).hexdigest() != 'ac2e34ca45fbb296574e154f1b050686e309fbfe0fece842d9de7915059ed1f3':
    raise ValueError('The narration master has changed. Recheck uphill sentence boundaries.')
edits = [
    (3721, 3851, -39), (3851, 4095, 64),  # the bend and 47
    (4307, 4419, -45), (4419, 4552, -7), (4552, 4671, 63),  # the climb
    (4910, 5043, -26),  # lead the 316 insert by half a second
]
before = kept.copy()
for start, end, shift in edits:
    kept[start:end] = [SILENCE] * (end-start)
for start, end, shift in edits:
    target = slice(start + shift, end + shift)
    assert all(frame == SILENCE for frame in kept[target])
    kept[target] = before[start:end]
assert [a for a in before if a != SILENCE] == [a for a in kept if a != SILENCE]
assert sum(map(len, before)) == sum(map(len, kept))
# No displaced packet crosses a chunk boundary, so stco stays valid.
cursor = 0
for i in range(chunks):
    end = cursor + uint(header, stsc + 16 + i * 12)
    assert sum(map(len, before[cursor:end])) == sum(map(len, kept[cursor:end]))
    cursor = end
assert cursor == len(kept)

# Match each caption to the new line. Keep chapter start, camera, clip and
# bus times unchanged. Let the music rise only within the new longer rests.
for cue in story:
    if cue['s'] == 1230:
        cue['lineTimes'] = [0, 6.56, 8.70]
        cue['voiceEnd'] = round(cue['voiceEnd'] + 64 * BLOCK / RATE, 6)
        cue['musicBreaks'] = [[3.99, 6.61]]
    if cue['s'] == 1600:
        cue['lineTimes'] = [0, 4.10, 8.99]
        cue['voiceEnd'] = round(cue['voiceEnd'] + 63 * BLOCK / RATE, 6)
        cue['musicBreaks'] = [[3.02, 4.21], [7.23, 9.07]]

header[stsz + 16:stsz + 16 + 4 * count] = b''.join(struct.pack('>I', len(f)) for f in kept)
out = header + b''.join(kept)
js = '/* Metres on the campus ring. Caption and voice marks in seconds from each cue. */\n'
js += 'window.TourStory144 = [\n' + ',\n'.join(
    '  ' + json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in story
) + '\n];\n'
js += f'window.TourDuration144={duration:.8f};\n'
(ROOT / 'dist/assets/tour144/guide-ko.m4a').write_bytes(out)
(ROOT / 'dist/tour-story144.js').write_text(js, encoding='utf-8')
print(f'{duration:.6f} s, {len(story)} chapters, {n} silent AAC frames removed')
