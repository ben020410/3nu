'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const {join}=require('node:path');
const api=require('../dist/campus-tour144.js');
const bus=require('../dist/shuttle-simulation100.js');
const plan=require('../dist/data/shuttle100.json');
const ring=require('../dist/ring-road33.js').alignment(require('../dist/data/ring-lanes33.json').route.map(a=>[a[0],a[2]]),true);
const window={};vm.runInNewContext(readFileSync(join(__dirname,'../dist/tour-story144.js'),'utf8'),{window});
const story=window.TourStory144;
const sim=bus.create({length:ring.length,speed:plan.speedUnitsPerSecond,count:plan.vehicleCount,stops:plan.stops.map(s=>({...s,distance:s.routeS-4.05,dwell:s.dwellSeconds}))});
test('tour guide covers one loop with 22 ordered chapters and Korean source notes',()=>{
 const cues=api.timetable(sim,x=>x,story);
 assert.equal(cues.length,22);assert.equal(cues[0].time,0);
 assert.equal(cues.flatMap(c=>c.lines).length,69);
 assert.ok(sim.cycle>295&&sim.cycle<350);
 for(const [i,c] of cues.entries()){
  assert.match(new URL(c.source).hostname,/(^|\.)snu\.ac\.kr$/);
  assert.equal(c.target.length,2);assert.ok(c.target.every(Number.isFinite));
  assert.ok(c.lines.every(s=>s.length<=32&&/[가-힣]/.test(s)));
  assert.ok((cues[i+1]?.at??window.TourDuration144)-c.at>=c.lines.length*3.2);
  if(i)assert.ok(Math.abs(sim.vehicle(c.time,0).distance-c.s)<1e-5);
 }
});
test('14 stop headings and nearest boarding platforms remain valid in both halves of every leg',()=>{
 const seen=new Set();
 for(const s of sim.segments){
  const t=api.nearest(sim,s.arrive);
  assert.equal(t.id,s.s.id);seen.add(t.id);
  assert.ok(Number.isFinite(api.facing(t)));
  assert.equal(api.nearest(sim,s.depart+s.travel*.49).id,s.s.id);
  assert.equal(api.nearest(sim,s.depart+s.travel*.51).id,s.next.id);
 }
 assert.equal(seen.size,14);assert.equal(api.nearest(sim,sim.cycle).id,'S01');
});
test('a sightseeing seek cannot change the timetable used for regular shuttles',()=>{
 const before=sim.states(5);
 for(let t=0;t<sim.cycle;t+=.25)assert.ok(api.nearest(sim,t).platform);
 assert.deepEqual(sim.states(5),before);
 assert.throws(()=>api.timetable(sim,x=>x,[story[0],story[0]]));
});

test('narration is local AAC and every chapter ends before the next scene',()=>{
 const src=readFileSync(join(__dirname,'../dist/assets/tour144/guide-ko.m4a'));
 assert.equal(src.toString('ascii',4,8),'ftyp');
 assert.ok(src.length>1e6 && src.length<3e6);
 assert.ok(src.indexOf('moov')>0 && src.indexOf('moov')<src.indexOf('mdat'));
 // The guide has its own clock. The regular shuttle still takes a full loop.
 const h=src.indexOf('mvhd');assert.ok(h>0 && src[h+4]===0);
 const duration=src.readUInt32BE(h+20)/src.readUInt32BE(h+16);
 assert.ok(Math.abs(duration-window.TourDuration144)<1/44100);
 assert.ok(duration===301.5 && duration<sim.cycle);
 assert.equal(story[0].at,0);
 // The guide is a single AAC track with one priming packet and 1024 samples per packet.
 // Exclude tiny silent/configuration packets when estimating voiced chapter boundaries.
 const pos=src.indexOf('stsz'),rate=src.readUInt32BE(h+16);
 assert.ok(pos>0);assert.equal(rate,44100);assert.equal(src.readUInt32BE(pos+8),0);
 const count=src.readUInt32BE(pos+12),packet=k=>src.readUInt32BE(pos+16+4*k);
 assert.ok(Math.abs((count-1)*1024/rate-duration)<.024);
 let previousEnd;
 for (const [i,q] of story.entries()){
  assert.equal(q.lineTimes.length,q.lines.length);
  assert.equal(q.lineTimes[0],0);
  const next=story[i+1]?.at??duration,tail=next-q.at-q.voiceEnd;
  assert.ok(tail>=(i===story.length-1 ? .5 : 2.2)&&tail<(q.s===5060 ? 5.5 : q.s===735 ? 5.2 : 3.9));
  let first,last;
  for(let k=Math.round(q.at*rate/1024)+1;k<Math.min(count,1+Math.round(next*rate/1024));k++){
   if(packet(k)>75){first??=(k-1)*1024/rate;last=k*1024/rate;}
  }
  assert.ok(first-q.at>.65 && first-q.at<(q.s===735 ? 2.65 : 2.25));
  assert.ok(Math.abs(last-q.at-q.voiceEnd)<.08);
  if(i)assert.ok(first-previousEnd>=3.3 && first-previousEnd<(story[i-1].s===735 ? 6.9 : 6.1));
  previousEnd=last;
  for(const [j,t] of q.lineTimes.entries()){
   assert.ok(t>=0 && t<q.voiceEnd && (!j||t-q.lineTimes[j-1]>=1.5));
  }
 }
 assert.ok(!story.some(c=>c.s===2970||c.lines.join('').includes('공대폭포')));
 assert.match(story.find(c=>c.s===735).lines.join(''),/1975.*40년.*2015/);
 assert.match(story.find(c=>c.s===2480).lines.join(''),/전기.*기계/);
 const end=story.at(-1);
 assert.equal(end.letterTimes.length,3);
 assert.ok(end.letterTimes.every((t,i)=>t<end.farewellAt&&(!i||t>end.letterTimes[i-1])));
 assert.ok(end.logoAt>end.voiceEnd&&end.at+end.logoAt+2.88<duration);
 assert.ok(readFileSync(join(__dirname,'../dist/assets/tour144/arrival.m4a')).includes('mp4a'));
 assert.doesNotMatch(readFileSync(join(__dirname,'../dist/campus-tour144.js'),'utf8'),/speechSynthesis/i);
});

test('the edited ride advances continuously and disembarks at the closest platform',()=>{
 const plan=api.ridePlan(sim,x=>x,story,window.TourDuration144);
 let d=plan.vehicle(0).distance,travel=0;
 const stops=new Set();
 for(let i=1;i<=Math.ceil(plan.cycle*30);i++){
  const t=Math.min(i/30,plan.cycle),v=plan.vehicle(t),step=(v.distance-d+sim.length)%sim.length;
  assert.ok(step>=0&&step<2);if(t>13.70&&t<story.at(-1).at)assert.ok(step>0);travel+=step;d=v.distance;
  const near=plan.closest(t);stops.add(near.id);
  const gap=s=>Math.min(Math.abs(s.distance-d),sim.length-Math.abs(s.distance-d));
  if(t>=story.at(-1).at){assert.equal(near.id,sim.segments[0].s.id);continue}
  assert.equal(gap(near),Math.min(...sim.segments.map(x=>gap(x.s))));
 }
 assert.ok(Math.abs(travel-(5060-sim.segments[0].s.distance))<.001);
 assert.equal(stops.size,14);
 assert.throws(()=>api.ridePlan(sim,x=>x,story,story.at(-1).at));
});
test('landmarks leave two seconds of clear road between consecutive inserts',()=>{
 let mode='',start=0,riding=0,places=0;
 for(let i=0;i<=Math.ceil(window.TourDuration144*50);i++){
  const t=i/50,k=story.findLastIndex(c=>t>=c.at),cue=story[k];
  const next=story[k+1]?.at??window.TourDuration144;
  const shot=t>=window.TourDuration144?'end':api.tourShot(cue,t-cue.at,next-cue.at);
  if(mode!==shot){
   if(mode)assert.ok(t-start>=(shot==='closing'?.7:2),mode+' at '+start);
   if(mode==='ride')riding+=t-start;
   if(mode==='place')places++;
   mode=shot;start=t;
  }
 }
 assert.ok(riding>75);
 assert.equal(places,19);
 const score=readFileSync(join(__dirname,'../dist/assets/tour144/blue-hour.m4a'));
 assert.equal(score.toString('ascii',4,8),'ftyp');
 assert.ok(score.length<1800000);
});

test('tour opens on the actual gate before the sightseeing bus and windshield',()=>{
 const c=story[0],duration=story[1].at;
 assert.equal(api.tourShot(c,0,duration),'opening');
 assert.equal(api.tourShot(c,6,duration),'opening');
 assert.equal(api.tourShot(c,7.5,duration),'opening');
 assert.equal(api.tourShot(c,15.6,duration),'hero');
 assert.equal(api.tourShot(c,18,duration),'ride');
});

test('every moving insert contains a JPEG poster and a silent fast-start video',()=>{
 let count=0,size=0,panels=0,previousEnd=9.25;
 for(let i=1;i<story.length-1;i++){
  const q=story[i],dt=story[i+1].at-q.at;
  let frames=0;
  for(let t=0;t<dt;t+=.01)if(api.tourShot(q,t,dt)==='place')frames++;
  if(!frames)continue;
  const start=Array.from({length:Math.ceil(dt*100)},(_,i)=>i/100).find(t=>api.tourShot(q,t,dt)==='place');
  assert.ok(frames/100-.51-.44>=6.3,q.title+' readable duration');
  // The last line on the optical telescope previews the next stop over the road.
  const contentEnd=q.s===2800?q.lineTimes.at(-1):q.voiceEnd;
  assert.ok(start+frames/100>=contentEnd+1.05,q.title+' cut before end of guide');
  assert.ok(q.at+start-previousEnd>=1.98,q.title+' no road between panels');
  previousEnd=q.at+start+frames/100;
  if(q.s===735){
   assert.ok(frames/100-.95>=16.5);
   assert.equal(q.musicBreaks.length,2);
   for(const [j,[a,b]] of q.musicBreaks.entries()){
    assert.ok(a>q.lineTimes[j] && b<=q.lineTimes[j+1]+.10 && b-a>1.1);
   }
  }
  const pack=readFileSync(join(__dirname,'../dist/assets/tour144/landmarks',q.s+'.bin'));
  count++;size+=pack.length;
  assert.equal(pack.toString('ascii',0,3),'NU6');
  const detailAt=12+pack.readUInt32LE(4),filmAt=detailAt+pack.readUInt32LE(8);
  for(const start of detailAt===filmAt?[12]:[12,detailAt])assert.equal(pack.readUInt16BE(start),0xffd8);
  if(filmAt>detailAt)panels++;
  const movie=pack.subarray(filmAt);
  assert.equal(movie.toString('ascii',4,8),'ftyp');
  assert.ok(movie.indexOf('moov')>0&&movie.indexOf('moov')<movie.indexOf('mdat'));
  assert.ok(movie.indexOf('vide')>0&&movie.indexOf('soun')===-1);
  const video=movie.indexOf('avc1',movie.indexOf('stsd'));
  assert.ok(video>0&&pack.length<4*1024*1024);
  assert.equal(movie.readUInt16BE(video+28),1440);
  assert.equal(movie.readUInt16BE(video+30),1044);
  const h=movie.indexOf('mvhd');assert.ok(h>0&&movie[h+4]===0);
  const duration=movie.readUInt32BE(h+20)/movie.readUInt32BE(h+16);
  assert.ok(Math.abs(duration-frames/100)<.09);
 }
 assert.equal(count,19);assert.equal(panels,3);assert.ok(size<32*1024*1024);
});

test('the window follows the real building and keeps a stable split through bends',()=>{
 const ride=api.ridePlan(sim,x=>x,story,window.TourDuration144);
 const at=d=>ring.at(d,plan.laneOffset);
 const sides=new Map();
 for(const [i,c] of story.entries()){
  const end=story[i+1]?.at??window.TourDuration144;
  for(let t=c.at;t<end;t+=.1){
   const q=at(ride.vehicle(t).distance),look=api.sightline(c,q,t-c.at,at,ride);
   if(!look)continue;
   const dx=look.x-q.x,dz=look.z-q.z;
   assert.ok(Math.abs(look.angle-Math.atan2(q.tz*dx-q.tx*dz,q.tx*dx+q.tz*dz))<1e-6);
   assert.ok(Math.abs(look.turn)<=1.52&&look.w>=0&&look.w<=1);
   if(sides.has(c.s))assert.equal(sides.get(c.s),look.sign);
   sides.set(c.s,look.sign);
  }
 }
 assert.equal(sides.size,19);
 assert.equal(sides.get(250),-1);assert.equal(sides.get(735),-1);
 assert.equal(sides.get(2270),1);assert.equal(sides.get(2480),1);
});

test('the upper deck passes the library sightline and hands the gate a moving coach',()=>{
 const route=api.ridePlan(sim,x=>x,story,window.TourDuration144);
 const d=t=>route.vehicle(t).distance,library=story.find(c=>c.s===735);
 for(let t=library.at+6.4;t<library.at+14.6;t+=.1){
  assert.ok(d(t)>=560&&d(t)<605,'pass the visible stretch during the annex narration');
 }
 const gate=story.at(-1),t=gate.at;
 assert.ok(Math.abs(d(t)-gate.s)<1e-6);
 assert.ok(Math.abs((d(t)-d(t-.001))/.001-20.5)<.02);
 assert.match(gate.lines[1],/멈추면/);
 assert.ok(gate.lineTimes[3]>10.03&&gate.lineTimes[3]<11.98);
 assert.ok(gate.letterTimes[0]>11.98&&gate.letterTimes[2]<gate.farewellAt);
 assert.equal(route.closest(t+11).id,'S01');
});

test('all tour lights use matching close-ups and lightweight motion-free versions',()=>{
 const configs=[
  [undefined,''],[{winter:false,night:false},''],[{winter:false,night:true},'classic-night/'],
  [{winter:true,night:false},'winter-day/'],[{winter:true,night:true},'winter-night/']
 ];
 const folder=api.landmarkFolder163;
 for(const [env,where] of configs){
  assert.equal(folder(env,false),where);
  assert.equal(folder(env,true),'still/'+where);
 }
 const seen=new Map();
 for(const [env,where] of configs.slice(1)){
  let videos=0,pictures=0,count=0,details=0;
  for(let i=1;i<story.length-1;i++){
   const q=story[i],duration=story[i+1].at-q.at;
   let frames=0;
   for(let t=0;t<duration;t+=.01)if(api.tourShot(q,t,duration)==='place')frames++;
   if(!frames)continue;
   const id=String(q.s),read=still=>readFileSync(join(__dirname,'../dist/assets/tour144/landmarks',folder(env,still),id+'.bin'));
   const pack=read(false),poster=read(true);
   videos+=pack.length;pictures+=poster.length;count++;
   assert.ok(pack.length<4*1024*1024,where+id);
   const a=12+pack.readUInt32LE(4),b=a+pack.readUInt32LE(8);
   assert.equal(pack.readUInt32BE(0),0x4e553600);
   assert.equal(poster.length,b);
   assert.ok(poster.equals(pack.subarray(0,b)),where+id+' first frame');
   assert.equal(pack.readUInt16BE(12),0xffd8);
   assert.equal(pack.readUInt16BE(a-2),0xffd9);
   assert.equal(a<b,[735,3460,4240].includes(q.s));
   if(a<b){
    assert.equal(pack.readUInt16BE(a),0xffd8);assert.equal(pack.readUInt16BE(b-2),0xffd9);details++;
   }
   // Never reuse a daytime poster or film when a light changes.
   const parts=[pack.subarray(12,a),pack.subarray(b)];if(a<b)parts.push(pack.subarray(a,b));
   const hashes=seen.get(q.s)??new Set();
   for(const part of parts){
    const sha=require('node:crypto').createHash('sha256').update(part).digest('hex');
    assert(!hashes.has(sha),where+id+' repeated asset');hashes.add(sha)
   }
   seen.set(q.s,hashes);
   const movie=pack.subarray(b),video=movie.indexOf('avc1',movie.indexOf('stsd'));
   assert.equal(movie.toString('ascii',4,8),'ftyp');
   assert.ok(movie.indexOf('moov')>0&&movie.indexOf('moov')<movie.indexOf('mdat'));
   assert.ok(video>0&&movie.indexOf('vide')>0&&movie.indexOf('soun')===-1);
   assert.equal(movie.readUInt16BE(video+28),1440);assert.equal(movie.readUInt16BE(video+30),1044);
   const h=movie.indexOf('mvhd');
   assert.ok(h>0&&movie[h+4]===0);
   const seconds=movie.readUInt32BE(h+20)/movie.readUInt32BE(h+16);
   assert.ok(Math.abs(seconds-frames/100)<.09,where+id+' cue duration');
  }
  assert.equal(count,19);assert.equal(details,3);
  assert.ok(videos<32*1024*1024,where+' total '+videos);
  assert.ok(pictures<4*1024*1024,where+' reduced '+pictures);
 }
});
