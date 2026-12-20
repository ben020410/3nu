// Preserve the existing stair rails west of 302. Move their three crossing
// lines onto the adjacent paved ground, using the same level and endpoints
// except for the old spur that ended inside the rail (join it one node north).
'use strict';
const fs = require('node:fs');
const path = require('node:path');

function realign(nav) {
  const byId = id => {
    const matches = nav.roads.filter(road => road.id === id);
    if (matches.length !== 1) throw Error('Expected one engineering road '+id);
    return matches[0];
  };
  const cross = byId('481917515'), longitudinal = byId('777628687');
  const spur = byId('junction32-7314-539');
  const north = nav.points[15325].slice(0, 2);
  const east = nav.points[15385].slice(0, 2);
  if (cross.p.length === 6 && spur.p.length === 3 && longitudinal.p.length === 10) return;
  if (cross.p.length !== 3 || longitudinal.p.length !== 7 || spur.p.length !== 2 ||
      Math.hypot(north[0]-4.934,north[1]+1126.626,east[0]-6.744,east[1]+1128.344)>.01)
    throw Error('Engineering source alignment has changed');
  const crossPoints = [[10.31,-1103.86],[12.2,-1102.55],[19.3,-1102.55],[21.94,-1103.42]];
  cross.p = [cross.p[0], ...crossPoints, cross.p.at(-1)];
  for (const node of [15247,19522,15248,19523,15249,19524]) nav.points[node][1] = -1102.55;
  const westTurn = [3.65,-1128.72], southTurn = [3.65,-1129.55];
  longitudinal.p.splice(4,0,north,westTurn,southTurn);
  nav.points[15326][0] = westTurn[0];
  nav.points[15327][0] = southTurn[0];
  spur.p = [spur.p[0],east,north];
  // WalkCore connects 15385 to 15325 on this pavement. Retire the previous
  // diagonal shortcut from 15385 to 15326, which cuts across the rail.
  nav.edges = nav.edges.filter(([a,b])=>!(Math.min(a,b)===15326 && Math.max(a,b)===15385));
}
if (require.main === module) {
  const file = path.join(__dirname,'../dist/data/walk.json');
  const nav = JSON.parse(fs.readFileSync(file,'utf8'));
  realign(nav);
  fs.writeFileSync(file,JSON.stringify(nav));
}
module.exports={realign};
