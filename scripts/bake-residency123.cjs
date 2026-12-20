/* Exact bounds for streaming units, from the shipped cache and Babylon mesh transforms. */
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'dist/data/static119'),B=require(path.join(root,'dist/vendor/babylon.js'));
const engine=new B.NullEngine(),scene=new B.Scene(engine),manifest=JSON.parse(fs.readFileSync(dir+'/manifest.json')),ground=JSON.parse(fs.readFileSync(dir+'/ground.json'));
const result={version:123,source:{},buildings:{},buildingTops:{},ground:{},terrain:[]};const sum=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function bounds(){return[Infinity,Infinity,-Infinity,-Infinity]}function merge(a,b){a[0]=Math.min(a[0],b[0]);a[1]=Math.min(a[1],b[1]);a[2]=Math.max(a[2],b[2]);a[3]=Math.max(a[3],b[3]);}
// A streamed building can be rotated or bent. Its X/Z rectangle often covers
// the footway next door. Keep a conservative convex outline of actual vertices.
function footprint(vertices){
 const points=vertices.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).filter((p,i,a)=>i===0||p[0]!==a[i-1][0]||p[1]!==a[i-1][1]);
 const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function half(ordered){
  const h=[];
  for(const p of ordered){
   while(h.length>=2&&turn(h[h.length-2],h[h.length-1],p)<=0)h.pop();
   h.push(p);
  }
  return h.slice(0,-1);
 }
 return [...half(points),...half(points.reverse())];
}
// For concave footprints keep also the empty courtyards. Each rectangle is a
// UNION of touched two-unit cells, including cells touched only by a wall.
function occupiedRectangles(box,meshes,hull){
 const cell=2,x0=Math.floor(box[0]/cell)-1,z0=Math.floor(box[1]/cell)-1;
 const cols=Math.ceil(box[2]/cell)-x0+1,rows=Math.ceil(box[3]/cell)-z0+1,mask=new Uint8Array(cols*rows);
 for(const {xz,indices} of meshes){
  for(let i=0;i<indices.length;i+=3){
   const a=indices[i]*2,b=indices[i+1]*2,c=indices[i+2]*2;
   const xs=[xz[a],xz[b],xz[c]],zs=[xz[a+1],xz[b+1],xz[c+1]];
   const first=Math.floor(Math.min(...zs)/cell),last=Math.floor(Math.max(...zs)/cell);
   for(let z=first;z<=last;z++){
    const lo=z*cell,hi=lo+cell;let minX=Infinity,maxX=-Infinity;
    for(let j=0;j<3;j++){
     const k=(j+1)%3,x=xs[j],y=zs[j],delta=zs[k]-y;
     if(y>=lo&&y<=hi){minX=Math.min(minX,x);maxX=Math.max(maxX,x);}
     if(!delta)continue;
     for(const edge of [lo,hi]){
      const t=(edge-y)/delta;
      if(t>=0&&t<=1){const at=x+(xs[k]-x)*t;minX=Math.min(minX,at);maxX=Math.max(maxX,at);}
     }
    }
    if(maxX>=minX){const off=(z-z0)*cols-x0;mask.fill(1,off+Math.floor(minX/cell),off+Math.floor(maxX/cell)+1);}
   }
  }
 }
 const count=mask.reduce((sum,x)=>sum+x,0);
 const twiceArea=Math.abs(hull.reduce((area,p,i)=>{const q=hull[(i+1)%hull.length];return area+p[0]*q[1]-q[0]*p[1];},0));
 if(count*cell*cell>=twiceArea*.48)return null;
 const out=[];let previous=new Map();
 for(let row=0;row<rows;row++){
  const next=new Map();
  for(let col=0;col<cols;){
   if(!mask[row*cols+col]){col++;continue;}
   const begin=col;
   while(col<cols&&mask[row*cols+col])col++;
   const key=begin+','+col;
   let rect=previous.get(key);
   if(rect)rect[3]=(row+z0+1)*cell;
   else{rect=[(begin+x0)*cell,(row+z0)*cell,(col+x0)*cell,(row+z0+1)*cell];out.push(rect);}
   next.set(key,rect);
  }
  previous=next;
 }
 return out;
}

result.flightFootprints={};result.flightCells={};
for(const [id,entry] of Object.entries(manifest.buildings)){
 const raw=zlib.gunzipSync(fs.readFileSync(dir+'/'+entry.file)),box=bounds(),vertices=[],meshes=[];
 let top=-Infinity;
 for(const item of entry.meshes){
  const f=item.geometry.fields.position.data,positions=new Float32Array(raw.buffer,raw.byteOffset+f.offset,f.count);
  const m=B.Mesh.Parse({...item.record,geometryId:undefined,materialId:null,subMeshes:[],instances:[]},scene,'');
  m.setVerticesData('position',positions);
  const matrix=m.computeWorldMatrix(true),b=m.getBoundingInfo().boundingBox,projected=new B.Vector3();
  const xz=new Float32Array(positions.length/3*2);
  for(let i=0;i<positions.length;i+=3){
   B.Vector3.TransformCoordinatesFromFloatsToRef(positions[i],positions[i+1],positions[i+2],matrix,projected);
   const j=i/3*2;xz[j]=projected.x;xz[j+1]=projected.z;vertices.push([xz[j],xz[j+1]]);

  }
  const field=item.geometry.indices,Type=field.type==='Uint16Array'?Uint16Array:Uint32Array;
  meshes.push({xz,indices:new Type(raw.buffer,raw.byteOffset+field.offset,field.count)});
  top=Math.max(top,b.maximumWorld.y);
  merge(box,[b.minimumWorld.x,b.minimumWorld.z,b.maximumWorld.x,b.maximumWorld.z]);
  m.dispose();
 }
 result.buildings[id]=box;
 result.buildingTops[id]=Math.ceil(top*100)/100;
 const hull=footprint(vertices);result.flightFootprints[id]=hull;
 const cells=occupiedRectangles(box,meshes,hull);
 if(cells)result.flightCells[id]=cells;
}
for(const chunk of ground.chunks){const raw=zlib.gunzipSync(fs.readFileSync(dir+'/'+chunk.file)),box=bounds();for(const item of chunk.meshes){const f=item.fields.position,p=new Float32Array(raw.buffer,raw.byteOffset+f.offset,f.count);const tile=bounds();let y=Infinity;for(let i=0;i<p.length;i+=3){merge(tile,[p[i],p[i+2],p[i],p[i+2]]);y=Math.min(y,p[i+1]);}merge(box,tile);result.terrain.push({x0:tile[0],z0:tile[1],x1:tile[2],z1:tile[3],y});}result.ground[chunk.file]=box;}
for(const name of ['manifest.json','ground.json'])result.source[name]=sum(dir+'/'+name);
const output=path.join(root,'dist/data/residency123.json');fs.writeFileSync(output,JSON.stringify(result));scene.dispose();engine.dispose();console.log(JSON.stringify({output,buildings:Object.keys(result.buildings).length,chunks:Object.keys(result.ground).length}));
