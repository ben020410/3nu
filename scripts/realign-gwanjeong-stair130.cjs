/* Align only the five private routing nodes with the two existing staircase runs.
 * Keep the observed OSM line, its shared end nodes, terrain, meshes and railings. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const [input,output] = process.argv.slice(2);
if (!input || !output || fs.existsSync(output)) throw Error('Pass the source walk.json and an unused output path.');
const text = fs.readFileSync(input,'utf8'), nav = JSON.parse(text);
const nodes = [388,5678,5679,5680,5681,5682,2230];
const road = nav.roads.find(r=>r.id==='456540231');
assert.deepEqual(road.p,[[91.342,29.778],[100.25,20.193],[105.861,8.171]]);
assert.deepEqual(nav.points[nodes[0]].slice(0,2),road.p[0]);
assert.deepEqual(nav.points[nodes.at(-1)].slice(0,2),road.p.at(-1));
const library = nav.precinct29.library;
const flight = id => library.surfaces.find(s=>s.id===id);
const lower = flight('far-stair25-1'), upper = flight('far-stair25-3');
const dx=upper.to[0]-upper.from[0], dz=upper.to[1]-upper.from[1], len=Math.hypot(dx,dz);
const exit=[upper.to[0]+1.5*dx/len,upper.to[1]+1.5*dz/len];
const align=[[...lower.from,library.base+lower.lo],[...lower.to,library.base+lower.hi],[...upper.from,library.base+upper.lo],[...upper.to,library.base+upper.hi],[...exit,library.base+upper.hi]];
const edits = new Map();
for(let i=1;i<nodes.length-1;i++){
 const id=nodes[i], neighbors=nav.edges.filter(e=>e[0]===id||e[1]===id).map(e=>e[0]===id?e[1]:e[0]);
 assert.deepEqual(neighbors.sort((a,b)=>a-b),[nodes[i-1],nodes[i+1]].sort((a,b)=>a-b));
 edits.set(id,align[i-1]);
}
const start=text.indexOf('"points":['),end=text.indexOf('],"edges":[',start);
assert.ok(start>=0&&end>start);
let i=0;
const points=text.slice(start+10,end).replace(/\[[^\[\]]+\]/g,match=>{const id=i++;return edits.has(id)?JSON.stringify(edits.get(id)):match;});
assert.equal(i,nav.points.length);
const fixed=text.slice(0,start+10)+points+text.slice(end);
const proof=JSON.parse(fixed);
for(const [id,p] of edits)nav.points[id]=p;
assert.deepEqual(nav,proof);
fs.writeFileSync(output,fixed);
