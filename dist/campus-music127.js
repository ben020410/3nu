/* Optional campus soundtrack. Keep the AAC compressed and use the native
   player to decode it as it plays instead of decoding the whole loop in RAM. */
(() => {
  'use strict';
  const preference = '3nu.music127';
  const walkTrack = new URL('assets/music127/lawn-afternoon.m4a?v=127-walk110', document.baseURI);
  const tourTrack = new URL('assets/tour144/blue-hour.m4a?v=144e', document.baseURI);
  let touring=false,held=false,primedGuide=null;
  // Keep the same native guide element across rides. iOS grants playback per
  // element, and the title may still be several seconds away from the scene.
  // A tour tap can precede the first 3D frame by several seconds. Warm the
  // same compressed track and the same iOS-authorized element during that gap.
  let guideRequest;
  function guideTrack() {
    if (!guideRequest) {
      guideRequest = fetch(new URL('assets/tour144/guide-ko.m4a?v=144t', document.baseURI))
        .then(response => {
          if (!response.ok) throw Error('Tour track unavailable');
          return response.blob();
        })
        .then(blob => URL.createObjectURL(blob))
        .catch(error => { guideRequest = null; throw error; });
    }
    return guideRequest;
  }
  function primeGuide() {
    if (primedGuide?.getAttribute('src') && !primedGuide.error) return;
    try {
      const guide = primedGuide = new Audio(unlockSound);
      const unlocked = guide.play().catch(() => {
        if (guide === primedGuide && guide.src === unlockSound) primedGuide = null;
      });
      Promise.all([unlocked, guideTrack()]).then(([, url]) => {
        if (guide !== primedGuide || guide.src !== unlockSound) return;
        guide.preload = 'auto';
        guide.src = url;
        guide.load();
      }).catch(() => {});
    } catch { primedGuide = null; }
  }
  function guidePlayer() {
    return primedGuide || (primedGuide = new Audio());
  }
  const volumePreference = '3nu.music127.volume';
  const gains = [0, .10, .19, .30, .46, .64];
  let lastVolume = 5, tourGain = 1;
  const unlockSound = 'data:audio/wav;base64,UklGRlQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YTAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIA=';
  let enabled = true;
  try {
    enabled = localStorage.getItem(preference) !== 'off';
    const saved = Number(localStorage.getItem(volumePreference));
    if (Number.isInteger(saved) && saved >= 1 && saved <= 5) lastVolume = saved;
  } catch {}
  const getVolume = () => enabled ? lastVolume : 0;
  // The guide mix is independent of the saved free-roam level, including 0.
  const musicLevel = () => touring ? gains[5] * tourGain : gains[lastVolume];
  let state = enabled ? 'waiting' : 'off';
  let audio = null, context = null, gain = null;
  let objectURL = '', download = null, pauseTimer = 0, attempt = 0;
  let started = false, parked = false, inGame = false;

  const canPlay = () => (touring||enabled) && !held && inGame && !parked && !document.hidden;
  function setState(next, force = false) {
    if (state === next && !force) return;
    state = next;
    window.dispatchEvent(new CustomEvent('campus-music-change', {detail: {enabled, volume: getVolume(), state}}));
  }
  function remember() {
    try {
      localStorage.setItem(volumePreference, String(lastVolume));
      localStorage.setItem(preference, enabled ? 'on' : 'off');
    } catch {}
  }
  function ramp(target, seconds) {
    if (!audio) return;
    if (!gain) {
      audio.volume = target;
      return;
    }
    const now = context.currentTime, parameter = gain.gain;
    if (parameter.cancelAndHoldAtTime) parameter.cancelAndHoldAtTime(now);
    else {
      const previous = parameter.value;
      parameter.cancelScheduledValues(now);
      parameter.setValueAtTime(previous, now);
    }
    if (seconds) parameter.linearRampToValueAtTime(target, now + seconds);
    else parameter.setValueAtTime(target, now);
  }
  // Play the short closing signature on the existing music context.
  // A seek or pause stops the source; resume from the same film timestamp.
  let signature=null,signatureLoad=null,chime=null,startedAt=0;
  function silenceLogo(){
    if(chime){chime.stop();chime.disconnect();chime=null;}
  }
  function tourLogo(offset){
    if(!touring||!context||!canPlay()||offset==null){silenceLogo();return;}
    if(!signatureLoad){
      const graph=context;
      signatureLoad=fetch('assets/tour144/arrival.m4a?v=144m').then(r=>{
        if(!r.ok)throw Error('No closing sound');
        return r.arrayBuffer();
      }).then(b=>graph.decodeAudioData(b)).then(data=>{signature=data;}).catch(()=>{});
    }
    if(!signature||offset<0||offset>=signature.duration){silenceLogo();return;}
    if(chime&&Math.abs(context.currentTime-startedAt-offset)<.20)return;
    silenceLogo();
    chime=context.createBufferSource();
    chime.buffer=signature;
    const level=context.createGain();
    level.gain.value=.78;
    chime.connect(level);level.connect(context.destination);
    chime.onended=()=>level.disconnect();
    startedAt=context.currentTime-offset;
    chime.start(0,offset);
  }
  function dispose() {
    silenceLogo();
    if (audio) {
      audio.onplaying = audio.onpause = audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio = null;
    }
    if (context) {
      context.onstatechange = null;
      context.close().catch(() => {});
      context = gain = null;
    }
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = '';
  }
  function stopDownload() {
    if (download) download.controller.abort();
    download = null;
  }
  function failed() {
    ++attempt;
    if(!touring)enabled = false; // A playback failure applies only to this visit.
    stopDownload();
    dispose();
    setState('error', true);
  }
  function syncPlayback() {
    if (!canPlay() || !audio || !objectURL || audio.src !== objectURL) return;
    if (context && context.state !== 'running') setState('waiting');
    else if (!audio.paused && audio.readyState >= 2) setState('playing');
  }
  function makePlayer() {
    audio = new Audio();
    audio.preload = 'none';
    audio.onplaying = syncPlayback;
    audio.onpause = () => {
      if (canPlay() && objectURL && audio.src === objectURL) setState('waiting');
    };
    audio.onerror = () => { if (canPlay() && objectURL && audio.src === objectURL) failed(); };
    const AudioGraph = window.AudioContext || window.webkitAudioContext;
    if (AudioGraph) {
      try {
        context = new AudioGraph();
        const mix = context.createGain();
        mix.gain.value = 0;
        context.createMediaElementSource(audio).connect(mix);
        mix.connect(context.destination);
        gain = mix;
        context.onstatechange = syncPlayback;
      } catch {
        context?.close().catch(() => {});
        context = gain = null;
      }
    }
    if (!gain) audio.volume = musicLevel();
  }
  function readyPlayer(fromGesture) {
    if (!audio) makePlayer();
    // A valid Start tap can precede the game by several seconds on a phone.
    // Unlock this element now without requesting the soundtrack on the title.
    if (fromGesture && !objectURL && audio.paused && (audio.src !== unlockSound || !audio.ended)) {
      audio.loop = false;
      audio.src = unlockSound;
      audio.play().catch(() => {});
    }
    if (context && context.state !== 'running') context.resume().catch(() => {});
  }
  function prepareEntry(tour=false) {
    if ((!tour && !enabled) || parked || document.hidden) return;
    if (tour) primeGuide();
    try { readyPlayer(true); } catch { failed(); }
  }
  function getTrack() {
    if (download) return download.promise;
    const controller = new AbortController();
    const promise = (async () => {
      const response = await fetch(touring?tourTrack:walkTrack, {signal: controller.signal});
      if (!response.ok) throw new Error('Music unavailable');
      const blob = await response.blob();
      if (controller.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      objectURL = URL.createObjectURL(blob.type === 'audio/mp4' ? blob : blob.slice(0, blob.size, 'audio/mp4'));
    })().finally(() => {
      if (download?.controller === controller) download = null;
    });
    download = {controller, promise};
    return promise;
  }
  async function start(fromGesture) {
    if (!canPlay() || state === 'playing') return;
    clearTimeout(pauseTimer);
    const current = ++attempt;
    started = true;
    setState('loading');
    try {
      readyPlayer(fromGesture);
      if (!objectURL) await getTrack();
      if (current !== attempt || !canPlay()) return;
      if (audio.src !== objectURL) {
        audio.loop = true;
        audio.src = objectURL;
      }
      ramp(musicLevel(), .72);
      await audio.play();
      if (current === attempt) syncPlayback();
    } catch (err) {
      if (current !== attempt || !canPlay()) return;
      if (err.name === 'NotAllowedError' || err.name === 'AbortError') setState('waiting');
      else failed();
    }
  }
  function setEnabled(value) {
    const next = Boolean(value);
    if (enabled === next) {
      if (next && state === 'waiting') start(true);
      return enabled;
    }
    enabled = next;
    remember();
    ++attempt;
    clearTimeout(pauseTimer);
    if (enabled) {
      setState('waiting', true);
      if (canPlay()) start(true);
    } else {
      stopDownload();
      setState('off', true);
      if (audio && !audio.paused && !document.hidden) {
        ramp(0, .24);
        pauseTimer = setTimeout(() => { if (!enabled) dispose(); }, 270);
      } else dispose();
    }
    return enabled;
  }
  function setVolume(value) {
    const step = Number(value);
    if (!Number.isInteger(step) || step < 0 || step > 5) return getVolume();
    if (step === 0) setEnabled(false);
    else {
      const changed = lastVolume !== step;
      lastVolume = step;
      if (!enabled) setEnabled(true);
      else if (changed) {
        remember();
        if (canPlay() && objectURL && audio?.src === objectURL) ramp(musicLevel(), .12);
        setState(state, true);
      }
    }
    return getVolume();
  }
  function pauseForPage() {
    silenceLogo();
    ++attempt;
    clearTimeout(pauseTimer);
    stopDownload();
    if (!enabled&&!touring) { dispose(); return; }
    if (audio) {
      ramp(0, 0);
      audio.pause();
      if (context?.state === 'running') context.suspend().catch(() => {});
    }
    setState('waiting');
  }
  function userGesture(event) {
    if (state === 'waiting' && canPlay() && !event.repeat) start(true);
  }
  document.addEventListener('pointerup', userGesture, {capture: true, passive: true});
  document.addEventListener('keydown', userGesture, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseForPage();
    else if (started && canPlay()) start(false);
  });
  window.addEventListener('pagehide', () => { parked = true; pauseForPage(); });
  window.addEventListener('pageshow', () => {
    parked = false;
    if (started && canPlay()) start(false);
  });
  // Keep a single native music player. Switch its source at boarding and
  // on leaving the tour; never change the saved free-roam volume or mute.
  function setTourPlayback(next,hold){
    if(touring===next&&held===hold)return;
    if(!next||hold)silenceLogo();
    const swap=touring!==next;
    touring=next;held=hold;
    ++attempt;clearTimeout(pauseTimer);
    if(swap)stopDownload();
    if(audio){ramp(0,0);audio.pause()}
    if(swap&&objectURL){URL.revokeObjectURL(objectURL);objectURL=''}
    // Desktop, returning to the title, and boarding again can bypass the
    // mobile loading screen. Unlock both players on the actual boarding tap.
    if (swap && touring) prepareEntry(true);
    setState(touring||enabled?'waiting':'off');
    if(canPlay())start(true);
  }
  function enter(tour=false) {
    inGame = true;
    if(tour)setTourPlayback(true,true);
    else if(touring)setTourPlayback(false,false);
    else start(true);
  }
  function leave() {
    inGame = false;
    pauseForPage();
  }
  window.CampusMusic127 = {tourLogo,setTourPlayback,guidePlayer,guideTrack,setTourGain(value){tourGain=value;if(canPlay()&&objectURL&&audio?.src===objectURL)ramp(musicLevel(),.28);},prepareEntry, enter, leave, isEnabled: () => enabled, setEnabled, getVolume, setVolume, getState: () => state};
})();
