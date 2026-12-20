// Launch from the repository after starting a local development server.
// node source-data/tour144/scenes/film.cjs <temporary folder> [chapter ID ...]
// Then use pack.py with the same temporary folder to make the tour packs.
// Pass --details-only to regenerate just the two extra angles for pack.py.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../../..'),dir=path.resolve(process.argv[2]),detailsOnly=process.argv.includes('--details-only'),ids=process.argv.slice(3).filter(x=>x!=='--details-only').map(Number);
const details={
 3460:[[328,94.06,-96],[302,91.86,-66],.62],
 4240:[[-25,115.659,221],[8,89.86,184.3],.78]
};
const look=require('./look.cjs'),api=require(path.join(root,'dist/campus-tour144.js'));
global.window={};require(path.join(root,'dist/tour-story144.js'));
// Every variant keeps the same cue times and lens. Scout frames are never packable.
const theme=process.env.TOUR_LIGHT||'classic-day',scout=!!process.env.TOUR_SCOUT;
if(!['classic-day','winter-day','winter-night','classic-night'].includes(theme))throw Error('Unknown lighting');
const [season,light]=theme.split('-');
const fps=24,port=Number(process.env.PORT||8766);
const clips=window.TourStory144.flatMap((c,i)=>{
 if((detailsOnly&&!details[c.s])||i===0||c.s===2970||c.s===1600||c.s===5060||(ids.length&&!ids.includes(c.s)))return [];
 const duration=window.TourStory144[i+1].at-c.at;
 let a=0,b=duration;
 while(a<duration&&api.tourShot(c,a,duration)!=='place')a+=.005;
 while(b>a&&api.tourShot(c,b,duration)!=='place')b-=.005;
 return a<b?[{cue:c,duration:b-a}]:[];
});
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-background-networking','--disable-component-update','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-first-run']});
try{
 const p=await browser.newPage({viewport:{width:1920,height:1392}});
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:'+port+'/')?r.continue():r.abort());
 await p.routeWebSocket('**/*',ws=>ws.close());
 await p.addInitScript(({season,light})=>{
   localStorage.setItem('3nu.season',season);localStorage.setItem('3nu.timeOfDay',light);
   localStorage.setItem('3nu.viewDistance','5');
 },{season,light});
 p.on('pageerror',e=>console.error('page',e.message.slice(0,220)));
 await p.route('**/campus-tour144.js*',async r=>{
  const response=await r.fetch();let body=await response.text();
  const a=body.indexOf('  function tick(now){'),b=body.indexOf('  let lastFocus=',a);
  if(a<0||b<a)throw Error('Tour renderer has changed');
  body=body.slice(0,a)+`  const visitLens=${look.toString()};
  window.paintVisit163=()=>tick(performance.now());
  function tick(now){
   if(loading||!bus||!window.placeFrame)return false;
   const {cue,at,span,reset}=placeFrame;
   let {eye,aim,fov}=visitLens(cue,at,span);
   if(placeFrame.detail){
    const [from,to,lens]=placeFrame.detail;
    eye=new BABYLON.Vector3(...from);aim=new BABYLON.Vector3(...to);fov=lens;
   }
   if(view.level!==5)view.set(5,false);
   // Keep the aerial atmospheric falloff stable even when the live road view changes.
   scene.fogDensity=.00165;bus.setEnabled(false);camera.position.copyFrom(eye);camera.setTarget(aim);camera.minZ=1;camera.fov=fov;
   player.position.copyFrom(aim);
   residency?.setFocus([player.position,eye,aim],view.level,now,reset);
   view.update(now,reset);return true;
  }
`+body.slice(b);
  await r.fulfill({response,body});
 });
 await p.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded'});
 await p.locator('#tourStart144').click({timeout:30000});
 await p.waitForFunction(()=>window.__campus?.tour144?.active&&!__campus.tour144.state().loading,null,{timeout:60000});
 await p.evaluate(async({season,light,fps})=>{
  const c=window.__campus,{engine,scene}=c;
  const env=c.environment158?.scene;
  if(!!env?.winter!==(season==='winter')||!!env?.night!==(light==='night'))throw Error('Incorrect season or time');
  c.multiplayer?.stop();
  engine.stopRenderLoop();
  engine.setHardwareScalingLevel(1);engine.setSize(1920,1392);
  engine.getDeltaTime=()=>1000/fps;
  if(!window.paintVisit163)throw Error('No camera');
  window.drawOne163=(at,capture)=>{
   placeFrame.at=at;
   if(!window.paintVisit163())throw Error('No scene');
   scene.render();
   if(!capture)return null;
   return engine.getRenderingCanvas().toDataURL('image/jpeg',.98).split(',')[1];
  };
 },{season,light,fps});
 for(const {cue,duration} of clips){
  const folder=path.join(dir,String(cue.s));fs.mkdirSync(folder,{recursive:true});
  const count=detailsOnly?1:Math.round(duration*fps);
  const ready=path.join(folder,'ready.json');
  if((scout||detailsOnly)&&fs.existsSync(ready))throw Error('Use a separate folder for stills or scouting');
  if(!scout&&!detailsOnly&&fs.existsSync(ready)){
   const old=JSON.parse(fs.readFileSync(ready));
   if(old.theme!==theme)throw Error('Mismatched output folder');
   fs.unlinkSync(ready);
  }
  await p.evaluate(async({cue,duration,detail})=>{
   window.placeFrame={cue,detail,span:duration,at:0,reset:true};
   // Warm every lens before export so a newly visible building has its materials.
   for(const wait of [45,90,115,65,0]){
    drawOne163(0,false);if(wait)await new Promise(r=>setTimeout(r,wait));
   }
   placeFrame.reset=false;
   const {engine,viewDistance98}=__campus;
   if(engine.getRenderWidth()!==1920||engine.getRenderHeight()!==1392||viewDistance98.level!==5)throw Error('Incomplete capture settings '+[engine.getRenderWidth(),engine.getRenderHeight(),viewDistance98.level]);
  },{cue,duration,detail:detailsOnly?details[cue.s]:null});
  const subset=cue.s===735?[0,.14,.29,.355,.47,.57,.66,.72,.83,1]:[0,.5,1];
  const samples=scout&&!detailsOnly?subset.map(t=>Math.round(t*(count-1))):Array.from({length:count},(_,i)=>i);
  for(const [idx,i] of samples.entries()){
   const data=await p.evaluate(({at,scout})=>{
    if(scout)drawOne163(at,false);
    return drawOne163(at,true);
   },{at:count===1?0:duration*i/(count-1),scout});
   fs.writeFileSync(path.join(folder,String(idx).padStart(4,'0')+'.jpg'),Buffer.from(data,'base64'));
  }
  if(!detailsOnly&&!scout)fs.writeFileSync(ready,JSON.stringify({fps,count,duration,theme}));
  console.log(new Date(),cue.s,count,duration)
 }
}finally{await Promise.race([browser.close(),new Promise(r=>setTimeout(r,2100))])}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)})
