# 투어 중 보이는 캠퍼스

버스 주변은 실시간으로 그린다. 창 옆 명소 19곳은 같은 시각에 맞춰 따로 찍은 무음 영상이다. 2970은 현재 해설에서 제외되어 다시 만들지 않는다. 테마는 classic-day, classic-night, winter-day, winter-night 중 하나다. 겨울 미리 보기와 일시적으로 바꾼 낮밤도 실제 장면과 일치해야 한다.

## 로컬에서 다시 만들기

수정할 코드로 로컬 서버를 먼저 실행한다. Chrome과 Playwright, FFmpeg(libx264), Python 3.10 이상이 필요하다. 저장소 루트에서 실행한다. 예시의 8766은 로컬 포트에 맞춘다. 임시 폴더에는 수 GB 이상의 여유 공간이 필요하다.

```sh
export PORT=8766
export TOUR_LIGHT=winter-night
workdir=$(mktemp -d)
export TOUR_DETAILS="$workdir/details"
scenes=source-data/tour144/scenes
node "$scenes/film.cjs" "$workdir/film"
node "$scenes/film.cjs" "$TOUR_DETAILS" --details-only
python3 "$scenes/pack.py" "$workdir/film"
node --test scripts/campus-tour144.test.cjs
```

- 테마마다 다른 빈 작업 폴더를 쓴다. 한 장소만 갱신할 때는 세 명령 맨 뒤에 같은 장면 번호를 넣는다. 3460과 4240만 별도 사진이 필요하다. 735의 두 번째 사진은 영상 10.5초의 관정관 상부를 쓴다.
- 미리 볼 때는 다른 빈 폴더에서 `TOUR_SCOUT=1 node ...`으로 표본 프레임만 찍는다. 완전한 영상 프레임에는 ready.json이 생긴다. 인코딩 시 FFmpeg 실행 경로는 FFMPEG로 지정할 수 있다.
- pack.py의 기본 동작은 24fps 무음 H.264 영상, 대표 사진과 선택적인 보조 사진을 묶고 같은 사진만 든 경량 파일도 만든다. 포스터만 바꿀 때는 기존 insert.mp4가 있는 작업 폴더에서 --pictures-only를 쓴다. 이미 있는 영상 묶음에서 사진 묶음만 복원하려면 --stills를 쓴다.
- 기존 캠퍼스의 낮은 landmarks 바로 아래에 둔다. 나머지는 테마 이름의 하위 폴더를 쓴다. 동작 줄이기 또는 데이터 절약을 켜면 still 아래 같은 구조의 사진만 요청한다. 두 묶음은 모두 12바이트 NU6 헤더로 시작하고 영상 묶음에만 MP4가 이어진다.
- 재촬영 후 바뀐 묶음과 실행 스크립트의 캐시 버전을 함께 바꾼다. 원본 프레임이나 검사 로그를 저장소에 넣지 않는다.

