'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {realign}=require('./realign-engineering-walks132.cjs');

test('the 302 connector joins the paved node north of the stair rail',()=>{
 const nav=JSON.parse(fs.readFileSync(path.join(__dirname,'../dist/data/walk.json')));
 const spur=nav.roads.find(r=>r.id==='junction32-7314-539');
 assert.deepEqual(spur.p.at(-1),nav.points[15325].slice(0,2));
 assert.deepEqual(spur.p.at(-2),nav.points[15385].slice(0,2));
 assert(!nav.edges.some(e=>e.includes(15326)&&e.includes(15385)));
 const before=JSON.stringify([spur.p,nav.points[15326],nav.edges.length]);
 realign(nav);
 assert.equal(JSON.stringify([spur.p,nav.points[15326],nav.edges.length]),before);
});
