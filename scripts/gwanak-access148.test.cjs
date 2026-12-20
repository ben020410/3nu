'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const nav = require('../dist/data/walk.json');
const data = require('../dist/data/campus.json');
const {checkWalk} = require('../dist/campus-journey125.js');
global.Library17 = require('../dist/library17.js');
for (const stage of ['library17','library37','library38','acro39','landmarks30']) {
  require('../dist/' + stage + '.js').prepare(data,nav);
}
for (const stage of ['civic42','finish43','humanities45']) {
  require('../dist/' + stage + '.js').prepare(data,nav,require('../dist/data/' + stage + '.json'));
}
require('../dist/arts78.js').prepare(data,nav);
require('../dist/plazas72.js').prepare(nav);
const w = require('../dist/walk-core.js').create(data,nav);
function bothWays(a,b) {
  for (const [start,end] of [[a,b],[b,a]]) {
    const route = w.path(start,end);
    assert.ok(route, start + ' to ' + end);
    const result = checkWalk(w,route.nodes.map(i => nav.points[i]));
    assert.ok(result.ok, JSON.stringify({start,end,result}));
  }
}
test('Snubear is connected to the lawn and north approach on the upper floor', () => {
  const bear = nav.anchors.snubear, lawn = nav.anchors['main-lawn'];
  assert.ok(Number.isInteger(bear) && Number.isInteger(lawn));
  const adjacent = w.adj[bear].map(([i]) => i);
  assert.ok(adjacent.includes(lawn) && adjacent.includes(15029));
  for (const id of adjacent) assert.ok(Math.abs(nav.points[id][2] - nav.points[bear][2]) < .75);
  bothWays(lawn,bear);
  bothWays(15029,bear);
});
test('The Jahayeon stair reaches the shifted path junction through both landings', () => {
  assert.deepEqual(w.path(1109,1112).nodes,[1109,1110,1111,1112]);
  bothWays(5420,1112);
});
test('The route uses the exposed library steps and reaches Student Hall around the rail', () => {
  assert.ok(!w.adj[14326].some(([i]) => i === 14327));
  assert.ok(w.path(139,1711).nodes.includes(4252));
  bothWays(139,1711);
  bothWays(635,624);
  bothWays(11222,11224);
});
