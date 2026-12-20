'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const style=require('../dist/character-style125.js');
test('Wardrobe 141 — 18 selectable outfits keep their base rig and client fallback',()=>{
 const dir=path.resolve(__dirname,'../dist/assets/cast126');
 const read=id=>fs.readFileSync(path.join(dir,id+'.bin'));
 const rig=b=>JSON.parse(b.toString('utf8',16,16+b.readUInt32LE(4)));
 assert.equal(Object.keys(style.outfits).length,6);
 for(const [kind,base] of Object.entries({baekhak:'jaha',rio:'dongdong',cat:'seolgi'})){
  for(const wear of Object.keys(style.outfits)){
   const look={wear,color:'navy'},id=style.modelId(base,wear);
   assert(style.valid(look));assert.deepEqual(style.normalize({kind,...look}),{kind,...look});
   assert.notEqual(id,base);
   const b=read(id),model=rig(b);
   assert.deepEqual(model.joints,rig(read(base)).joints);
   assert.deepEqual(model.clips,rig(read(base)).clips);
   assert.deepEqual(zlib.gunzipSync(fs.readFileSync(path.join(dir,id+'.packed.bin'))),b);
   assert.equal(fs.readFileSync(path.join(dir,id+'.webp')).toString('ascii',8,12),'WEBP');
   const offset=16+b.readUInt32LE(4),n=b.readUInt32LE(8),indices=b.readUInt32LE(12);
   assert.equal(b.length,offset+n*28+indices*2);
   for(let i=offset+n*28;i<b.length;i+=2)assert(b.readUInt16LE(i)<n);
  }
 }
});
