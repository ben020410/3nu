'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const core=require('../dist/jump-core.js'),style=require('../dist/character-style125.js');
test('143 landing stays inside the validated column and reaches ground at different frame rates',()=>{
 for(const d of [0,.001,1.2,4,12,30,60,500])for(const fps of [12,30,60,120]){
  const duration=core.landingDuration(d),s={from:93+d,y:93,elapsed:0,duration,landing:true};
  let old=s.from,steps=0;
  do{const y=core.verticalStep(s,1/fps);assert(y>=93&&y<=old);old=y;assert(++steps<=2*fps)}while(s.elapsed<duration);
  assert.equal(old,93);assert(duration<=d/6&&duration<=1.42);
  assert(Math.abs(steps/fps-duration)<=1/fps+1e-8);
 }
});
test('143 landing softens at the floor and takeoff retains linear timing',()=>{
 const s={from:30,y:0,elapsed:0,duration:1,landing:true};
 const heights=Array.from({length:11},()=>core.verticalStep(s,.1));
 assert(heights[8]-heights[9]<heights[7]-heights[8]);assert.equal(heights.at(-1),0);
 const up={from:0,y:1.2,elapsed:0,duration:.3,landing:false};
 for(const v of [.4,.8,1.2])assert(Math.abs(core.verticalStep(up,.1)-v)<1e-8);
});
test('143 all 18 title outfits reference the matching wardrobe geometry and atlas',()=>{
 const root=path.join(__dirname,'../dist/assets/cast126');
 for(const base of ['jaha','dongdong','seolgi'])for(const wear of Object.keys(style.outfits)){
  const id=style.modelId(base,wear),read=s=>fs.readFileSync(path.join(root,id+s));
  const card=zlib.gunzipSync(read('.title.bin')),full=read('.bin'),n=card.readUInt32LE(0),m=card.readUInt32LE(4);
  assert.equal(n,full.readUInt32LE(8));assert.equal(m,full.readUInt32LE(12));assert.equal(card.length,8+n*16+m*2);
  assert(card.subarray(8+n*16).equals(full.subarray(full.length-m*2)));
  assert.equal(read('.webp').toString('ascii',8,12),'WEBP');
 }
});
test('143 blocked storage keeps the outfit on entry in the same tab',()=>{
 assert.equal(style.save(null,{kind:'cat',wear:'winter',color:'sage'}),false);
 assert.deepEqual(style.load(null,'rio'),{kind:'rio',wear:'winter',color:'sage'});
});
