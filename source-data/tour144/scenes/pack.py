"""Pack actual landmark camera moves as NU6 without re-rendering the live road.

Use the same TOUR_LIGHT for film.cjs, its --details-only pass and pack.py.
Keep the working folder outside main. See README.md in this directory.
"""
from pathlib import Path
import argparse, json, os, struct, subprocess

SCENES = Path(__file__).resolve().parent
BASE = SCENES.parents[2] / 'dist/assets/tour144/landmarks'
THEME = os.environ.get('TOUR_LIGHT', 'classic-day')
FF = os.environ.get('FFMPEG', 'ffmpeg')
# Retain fine facade features without driving up mobile transfer for snow
# and moving reflections. The pack tests cover per-file and whole-tour size.
CRF = {
    'winter-day': {'250': 25, '395': 26.5, '565': 27.0, '735': 25.5, '935': 26.5, '1230': 28.0, '1960': 26.5, '2270': 27.5, '2480': 27.0, '2640': 27.5, '2800': 26.5, '3180': 26.5, '3460': 28.0, '3740': 26.0, '4010': 27.5, '4240': 28.5, '4440': 27.5, '4650': 25.5, '4880': 24.5},
    'winter-night': {'250': 24, '395': 25, '565': 25, '735': 25, '935': 25.0, '1230': 25.5, '1960': 24.5, '2270': 26.0, '2480': 25, '2640': 25.5, '2800': 25.0, '3180': 24.5, '3460': 25.5, '3740': 25, '4010': 25, '4240': 27.5, '4440': 25, '4650': 24, '4880': 23},
    'classic-night': {'250': 24, '395': 24, '565': 24, '735': 24, '935': 23, '1230': 24.5, '1960': 23.5, '2270': 24, '2480': 24, '2640': 24, '2800': 23, '3180': 24, '3460': 25, '3740': 24, '4010': 24, '4240': 27, '4440': 24, '4650': 23, '4880': 22},
    'classic-day': {'395': 23.5, '565': 23.5, '735': 24, '1230': 24.5, '2640': 23, '2800': 23, '4010': 23, '4440': 23, '4650': 23},
}
if THEME not in CRF:
    raise SystemExit('Bad TOUR_LIGHT')
SUB = Path() if THEME == 'classic-day' else Path(THEME)
OUT = BASE / SUB
STILLS = BASE / 'still' / SUB


def convert(*args):
    subprocess.run([FF,'-nostdin','-hide_banner','-loglevel','error','-y',*map(str,args)],check=True)


def picture(source, result, crop='', size='1440:1044', quality=5):
    convert('-i', source, '-vf', crop+'scale='+size+':flags=lanczos,setsar=1',
            '-frames:v', 1, '-q:v', quality, result)
    return result.read_bytes()


def store(name, data, films=True):
    signature,cover,detail = struct.unpack('<4sII',data[:12])
    end = 12+cover+detail
    if signature!=b'NU6\0' or not cover or data[end+4:end+8]!=b'ftyp':
        raise ValueError('Incomplete pack '+name)
    if films:
        OUT.mkdir(parents=True,exist_ok=True)
        (OUT/name).write_bytes(data)
    STILLS.mkdir(parents=True,exist_ok=True)
    (STILLS/name).write_bytes(data[:end])


def compile_visit(folder, pictures_only):
    chapter = folder.name
    meta = json.loads((folder/'ready.json').read_text())
    if meta.get('theme','classic-day') != THEME:
        raise ValueError('Different film lighting for '+chapter)
    frames, fps = meta['count'], meta['fps']
    if abs(frames/fps-meta['duration']) > .05 or not (folder/f'{frames-1:04d}.jpg').is_file():
        raise ValueError('Incomplete frames '+chapter)
    film = folder/'insert.mp4'
    if not pictures_only:
        convert('-framerate',fps,'-i',folder/'%04d.jpg','-frames:v',frames,'-an','-vf',
                'scale=1440:1044:in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos,setsar=1,format=yuv420p',
                '-c:v','libx264','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
                '-crf',CRF[THEME].get(chapter,23),'-preset','slow','-tune','animation','-threads',4,
                '-g',144,'-movflags','+faststart',film)
    cover = picture(folder/'0000.jpg',folder/'poster.jpg')
    detail = b''
    if chapter == '735':
        # A still viewer should see Gwanjeong's upper facade as well as
        # the ground-floor windows. Use the guided close-up, above the rail.
        source = folder/f'{round(10.5*fps):04d}.jpg'
        detail = picture(source, folder/'detail.jpg', 'crop=1920:1120:0:32,', '1440:840', 4)
    elif chapter in ('3460','4240'):
        extra = os.getenv('TOUR_DETAILS')
        if extra:
            source = Path(extra)/chapter/'0000.jpg'
            detail = picture(source, folder/'detail.jpg', 'crop=1920:1120,', '1440:840', 4)
        elif THEME == 'classic-day':
            detail = (SCENES/'details'/(chapter+'.jpg')).read_bytes()
        else:
            raise ValueError('Use a matching TOUR_DETAILS folder for '+chapter)
    data = struct.pack('<4sII',b'NU6\0',len(cover),len(detail))+cover+detail+film.read_bytes()
    store(chapter+'.bin', data)
    print(THEME,chapter,len(data),12+len(cover)+len(detail),flush=True)


if __name__=='__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('folder',type=Path,nargs='?')
    parser.add_argument('ids',nargs='*')
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--stills',action='store_true',help='Derive still packs from existing movies.')
    modes.add_argument('--pictures-only',action='store_true',help='Reuse existing encoded inserts in the capture folders.')
    args = parser.parse_args()
    if args.stills:
        for pack in sorted(OUT.glob('*.bin')):
            if pack.stem.isdigit() and pack.stem!='2970':
                store(pack.name,pack.read_bytes(),films=False)
    elif args.folder and args.folder.is_dir():
        if args.folder.resolve().is_relative_to(SCENES.parents[2]):
            raise SystemExit('Record and encode in a working folder outside the repository')
        found = set()
        for mark in sorted(args.folder.glob('*/ready.json')):
            key = mark.parent.name
            if key.isdigit() and key!='2970' and (not args.ids or key in args.ids):
                compile_visit(mark.parent,args.pictures_only)
                found.add(key)
        if not found or set(args.ids)-found:
            raise SystemExit('Requested scenes not ready')
    else:
        parser.error('Choose a capture folder or pass --stills')

