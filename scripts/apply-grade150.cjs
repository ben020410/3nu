/*
 * The authored offsets live in source-data as [vertex, old float bits, new float bits].
 * Replay only on the matching mesh. Keep the winding, per-material partitions, and
 * pre-existing multi-level and stair atlases. The walking surface reuses actual faces.
 * node scripts/apply-grade150.cjs --write   (default checks the existing pair)
 */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const root=path.resolve(__dirname,'../dist/data'), spec=require('../source-data/grade150.json');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const read=name=>fs.readFileSync(path.join(root,name));
function grade(){
 const data=read('ground.bin'),index=read('ground-indices.bin'),atlas=read('repair85.json');
 const done=hash(data)===spec.output, old=JSON.parse(atlas);
 assert.equal(hash(index),spec.indices,'Changed ground topology');
 const base=old.nativeGrade150?Buffer.from(atlas.toString().split(',"nativeGrade150":')[0]+'}'):atlas;
 assert.equal(hash(base),spec.atlas,'Changed base atlas');
 const changed=new Set(),positions=new Float32Array(data.buffer,data.byteOffset,data.length/4);
 for(const [i,before,after] of spec.edits){
  const off=12*i+4;
  assert.equal(data.readUInt32LE(off),done?after:before);
  data.writeUInt32LE(before,off);changed.add(i);
 }
 assert.equal(hash(data),spec.base);
 for(const [i,,after] of spec.edits)data.writeUInt32LE(after,12*i+4);
 assert.equal(hash(data),spec.output);
 const indices=new Uint32Array(index.buffer,index.byteOffset,index.length/4),v=[],ix=[],lookup=new Map();
 function add(i){
  if(!lookup.has(i)){
   lookup.set(i,v.length/3);
   for(let j=i*3;j<i*3+3;j++)v.push(Math.round(positions[j]*100000));
  }
  ix.push(lookup.get(i));
 }
 for(const c of JSON.parse(read('ground.json')).chunks){
  for(let j=c.indexOffset;j<c.indexOffset+c.indexCount;j+=3){
   const offset=c.offset/3,a=offset+indices[j],b=offset+indices[j+1],d=offset+indices[j+2];
   if(changed.has(a)||changed.has(b)||changed.has(d)){add(a);add(b);add(d)}
  }
 }
 const block=Buffer.from(base.toString().slice(0,-1)+',"nativeGrade150":'+JSON.stringify({v,ix})+'}');
 if(process.argv.includes('--write')){
  if(!done)fs.writeFileSync(path.join(root,'ground.bin'),data);
  if(!block.equals(atlas))fs.writeFileSync(path.join(root,'repair85.json'),block);
 }else{
  assert(done,'Expected final ground mesh');
  assert(block.equals(atlas),'Rebuild walking surface');
 }
 console.log({edits:changed.size,vertices:v.length/3,triangles:ix.length/3});
}
grade();
