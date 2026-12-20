/* R01 arts courtyard: split existing terrain, preserve XYZ and all road/path surfaces. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Brick84=api;})(this,()=>{
const polygon=[[108.0,418.0],[105.0,393.0],[90.0,392.0],[79.0,400.0],[67.0,402.0],[54.0,413.0],[43.0,432.0],[41.894737,439.0],[41.499,440.637],[44.695,447.959],[34.807,452.272],[37.903,459.393],[28.915,463.405],[30.367591,466.65921],[40.9,461.8],[44.995,470.828],[40.3,472.934],[48.49,490.687],[37.504,495.702],[39.202,495.201],[46.093,495.602],[48.49,495.401],[64.27,495.802],[71.262,496.304],[74.654,496.224],[82.148,493.395],[93.234,484.669],[99.427,484.97],[99.027,492.693],[102.423,492.793],[117.304,493.496],[117.504,488.781],[126.193,489.183],[132.2,479.6],[127.623467,473.073466],[127.283435,472.508462],[127.045652,471.929096],[126.910117,471.335366],[126.87683,470.727274],[126.945791,470.104818],[127.117,469.468],[127.233,469.132],[127.401436,468.497255],[127.462077,467.881021],[127.414923,467.283297],[127.259975,466.704083],[126.997232,466.14338],[126.626694,465.601187],[115.721364,451.908028],[115.359295,451.431727],[115.020665,450.941509],[114.705474,450.437373],[114.413721,449.91932],[114.145406,449.387351],[113.90053,448.841464],[109.75,439.0],[109.0,438.0]];
const minCourtX=Math.min(...polygon.map(p=>p[0])),maxCourtX=Math.max(...polygon.map(p=>p[0]));
const minCourtZ=Math.min(...polygon.map(p=>p[1])),maxCourtZ=Math.max(...polygon.map(p=>p[1]));
let masks=[],exclusions=[];
function prepare(triangulate,data){exclusions=[];for(const b of data.buildings){if(!b.p.some(p=>p[0]>minCourtX-14&&p[0]<maxCourtX+14&&p[1]>minCourtZ-14&&p[1]<maxCourtZ+14))continue;const pts=b.p.slice(),holes=[];for(const h of b.holes||[]){holes.push(pts.length);pts.push(...h);}const bi=triangulate(pts.flat(),holes);for(let i=0;i<bi.length;i+=3){const t=bi.slice(i,i+3).map(j=>pts[j]);if((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0])<0)t.reverse();exclusions.push(t);}}const ix=triangulate(polygon.flat());masks=[];for(let i=0;i<ix.length;i+=3){const p=ix.slice(i,i+3).map(j=>polygon[j]);if((p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0])<0)p.reverse();p.courtBounds=[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))];masks.push(p);}}
function cut(vs,a,b){const d=v=>(b[0]-a[0])*(v[2]-a[1])-(b[1]-a[1])*(v[0]-a[0]),pos=[],neg=[];for(let i=0;i<vs.length;i++){const p=vs[i],q=vs[(i+1)%vs.length],dp=d(p),dq=d(q);if(dp>=0)pos.push(p);if(dp<=0)neg.push(p);if((dp<0&&dq>0)||(dp>0&&dq<0)){const t=dp/(dp-dq),r=p.map((x,j)=>x+(q[j]-x)*t);pos.push(r);neg.push(r);}}return[pos,neg];}
// Keep a disjoint input intact. Cutting it along a distant edge's extension
// produces slivers even when the last edge rejects the whole intersection.
function split(vertices, mask) {
  let inner = vertices;
  const out = [];
  for (let i = 0; i < mask.length; i++) {
    const [inside, outside] = cut(inner, mask[i], mask[(i + 1) % mask.length]);
    if (inside.length < 3) return { inner: [], out: [vertices] };
    if (outside.length >= 3) out.push(outside);
    inner = inside;
  }
  return { inner, out };
}
const overlaps=p=>!(p.every(v=>v[0]<minCourtX)||p.every(v=>v[0]>maxCourtX)||p.every(v=>v[2]<minCourtZ)||p.every(v=>v[2]>maxCourtZ));
function partition(pos,indices,kind){if(!['grass','planting'].includes(kind)||!masks.length)return[{pos,indices,kind}];let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
for(let j=0;j<pos.length;j+=3){left=Math.min(left,pos[j]);right=Math.max(right,pos[j]);bottom=Math.min(bottom,pos[j+2]);top=Math.max(top,pos[j+2]);}
if(right<minCourtX||left>maxCourtX||top<minCourtZ||bottom>maxCourtZ)return[{pos,indices,kind}];
const retained={pos:[],indices:[],kind},brick={pos:[],indices:[],kind:'brick84'};
function put(g,p){for(let j=1;j<p.length-1;j++){const a=p[0],b=p[j],c=p[j+1];if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))<1e-10)continue;const n=g.pos.length/3;g.pos.push(...a,...b,...c);g.indices.push(n,n+1,n+2);}}
for(let i=0;i<indices.length;i+=3){const tri=Array.from(indices.slice(i,i+3),j=>Array.from(pos.slice(j*3,j*3+3)));if(!overlaps(tri)){put(retained,tri);continue;}let rest=[tri];for(const mask of masks){const next=[];for(const p of rest){const b=mask.courtBounds;if(p.every(v=>v[0]<b[0])||p.every(v=>v[0]>b[2])||p.every(v=>v[2]<b[1])||p.every(v=>v[2]>b[3])){next.push(p);continue;}const q=split(p,mask);if(q.inner.length>=3){let parts=[q.inner];for(const hole of exclusions){const next=[];for(const part of parts){if(part.every(v=>v[0]<Math.min(...hole.map(p=>p[0])))||part.every(v=>v[0]>Math.max(...hole.map(p=>p[0])))||part.every(v=>v[2]<Math.min(...hole.map(p=>p[1])))||part.every(v=>v[2]>Math.max(...hole.map(p=>p[1])))){next.push(part);continue;}const h=split(part,hole);if(h.inner.length>=3)put(retained,h.inner);next.push(...h.out);}parts=next;}for(const part of parts)put(brick,part);}next.push(...q.out);}rest=next;}for(const p of rest)put(retained,p);}
return brick.indices.length?[retained,brick].filter(p=>p.indices.length):[{pos,indices,kind}];}
// A four-metre running-bond repeat, shared by grade surfaces and stair landings.
function material(B, scene) {
  const m = new B.StandardMaterial('arts-brick84', scene);
  const size = 512;
  const texture = new B.DynamicTexture('brick84-4m', size, scene, true);
  const ctx = texture.getContext();
  const colors = ['#c9987d', '#cfa083', '#cb9b81', '#d1a388', '#cd9a7e', '#ce9e84'];
  const width = 32, height = 16;
  let seed = 1847;
  ctx.fillStyle = '#d9b7a3';
  ctx.fillRect(0, 0, size, size);
  for (let row = 0; row < size / height; row++) {
    for (let col = 0; col < size / width; col++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      ctx.fillStyle = colors[Math.floor(seed / 4294967296 * colors.length)];
      const x = col * width + (row % 2) * width / 2;
      const y = row * height;
      ctx.fillRect(x, y, width - 1, height - 1);
      if (x + width > size) ctx.fillRect(x - size, y, width - 1, height - 1);
    }
  }
  texture.update();
  texture.wrapU = texture.wrapV = B.Texture.WRAP_ADDRESSMODE;
  // The long faces of buildings 51, 52 and 54 lie at about 93° to the X axis.
  texture.wAng = -3 * Math.PI / 180;
  texture.anisotropicFilteringLevel = 8;
  m.diffuseTexture = texture;
  m.diffuseColor = new B.Color3(.705, .622, .595);
  m.specularColor = B.Color3.Black();
  return m;
}
return{prepare,partition,material,polygon};
});
