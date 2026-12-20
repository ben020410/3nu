'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const window={};
require('node:vm').runInNewContext(readFileSync(require.resolve('../dist/student146.js'),'utf8'),{window});
const {search,buildingTip}=window.Student146;
const buildings=require('../dist/data/identities49.json').approvedLabels.filter(b=>b.number);
const find=(query,hits=[])=>search(query,hits,buildings,()=>[0,0],{x:0,z:0},[]);

test('College abbreviations and full names show the same buildings before facilities',()=>{
 const pairs=[
  ['인문대','인문대학','1'],['사회대','사회과학대학','16'],['자연대','자연과학대학','25'],
  ['공대','공과대학','301'],['경영대','경영대학','58'],['농생대','농업생명과학대학','200'],
  ['사범대','사범대학','11'],['생활대','생활과학대학','222'],['미대','미술대학','50'],
  ['음대','음악대학','54'],['수의대','수의과대학','85'],['약대','약학대학','21'],
  ['첨융','첨단융합학부','18'],['자전','자유전공학부','220']
 ];
 for(const [short,full,first] of pairs){
  const hit=buildings.find(b=>b.number===first);
  const numbers=q=>Array.from(find(q,[hit]).filter(b=>!b.facility146&&!b.shop145),b=>b.number);
  const actual=numbers(short);
  assert.equal(actual[0],first,short);
  assert.equal(new Set(actual).size,actual.length,short);
  assert.deepEqual(actual,numbers(full),full);
 }
 assert.deepEqual(Array.from(find('학부대학'),b=>b.number),['61','220']);
 assert.ok(find('공대').some(b=>b.number==='43-2'));
 assert.ok(find('공대').some(b=>b.facility146));
});

test('Timetable input resolves only the building and keeps wing and room numbers separate',()=>{
 for(const [query,number,room] of [
  ['220동 301호','220','301'],['301동203호실','301','203'],['301-203','301','203'],
  ['025-1동 B101호','25-1','B101'],['25-1-201','25-1','201'],['25-1 201','25-1','201'],
  ['220동 308-1호','220','308-1']
 ]){
  const rows=find(query);
  assert.equal(rows.length,1,query);
  const site=buildings.find(b=>b.number===number);
  assert.equal(rows[0].id,site.id);
  assert.ok(buildingTip(rows[0]).includes(number+'동 입구'));
  assert.ok(buildingTip(rows[0]).includes(room+'호'));
  assert.equal(site.room151,undefined);
 }
 for(const q of ['500동 301호','500A동 301호','99999동 333호'])assert.equal(find(q).length,0,q);
 for(const n of ['25-1','62-1','30-2','919A']){
  const found=find(n+'동',buildings);
  assert.equal(found[0].number,n);
  assert.equal(found[0].room151,undefined);
  assert.equal(found.filter(b=>!b.facility146).length,1);
 }
 assert.equal(find('025-1동')[0].number,'25-1');
});

test('Freshman place names keep specific facility matches and building guides distinct',()=>{
 for(const [query,name] of [['학관 약국','약국'],['중도 복사','중앙도서관 복사실'],['301동 편의점','301동 편의점']]){
  const [hit]=find(query);
  assert.equal(hit.name,name);assert.ok(hit.facility146);assert.equal(buildingTip(hit),'');
 }
 assert.deepEqual(Array.from(find('중앙도서관').slice(0,2),b=>b.number),['62','62-1']);
 assert.match(buildingTip(find('30-2동')[0]),/공깡/);
 assert.match(buildingTip(find('75-1동')[0]),/3식당/);
});

test('63동 uses a reversible stair approach without replacing the shared facility anchor',()=>{
 const nav=structuredClone(require('../dist/data/walk.json'));
 const data=structuredClone(require('../dist/data/campus.json'));
 const core=require('../dist/walk-core.js');
 global.Library17=require('../dist/library17.js');
 global.Library17.prepare(data,nav);
 require('../dist/student22.js').prepare(data,nav);
 const w=core.create(data,nav),{id,node,door}=nav.studentEntrance151;
 const s=nav.student21,p=nav.points[node],foot=14922,gate=nav.anchors.gate;
 assert.equal(id,find('학관')[0].id);
 assert.match(buildingTip(find('학관')[0]),/중앙계단 위 현관/);
 assert.equal(nav.anchors[id],1208);
 assert.equal(nav.exteriorArrivals[id],undefined);
 assert.deepEqual(p,[...s.entry.to,s.base+s.entry.rise]);
 assert.ok(Math.abs(Math.hypot(p[0]-door[0],p[1]-door[1])-2)<1e-6);
 assert.ok(w.canWalkTo(nav.points[foot],p)&&w.canWalkTo(p,nav.points[foot]));
 assert.notEqual(w.nearest(p[0],p[1]),node);
 assert.deepEqual(w.adj[node].map(e=>e[0]),[foot]);
 assert.deepEqual(w.path(gate,node).nodes.slice(-2),[foot,node]);
 assert.deepEqual(w.pathFromPosition(p,gate).nodes.slice(0,2),[node,foot]);
 assert.ok(!w.path(gate,1208).nodes.includes(node));
 const count=nav.points.length,rebuilt=core.create(data,nav);
 assert.equal(nav.points.length,count);
 assert.deepEqual(rebuilt.adj[node].map(e=>e[0]),[foot]);
});
