'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const window={};
require('node:vm').runInNewContext(readFileSync(require.resolve('../dist/student146.js'),'utf8'),{window});
const {search,buildingTip}=window.Student146;
const buildings=require('../dist/data/identities49.json').approvedLabels.filter(b=>b.number);
const find=(q,hits=[])=>search(q,hits,buildings,()=>[0,0],{x:0,z:0},[]);
test('Freshman guide — aliases put buildings first without duplicating results',()=>{
 for(const [q,nums] of Object.entries({'중도':['62'],'학관':['63'],'관정':['62-1'],'서당골':['76']})){
  const list=find(q,buildings.filter(b=>nums.includes(b.number)));
  assert.deepEqual(Array.from(list.slice(0,nums.length),x=>x.number),nums);
  assert.equal(list.filter(x=>!x.facility146&&nums.includes(x.number)).length,nums.length);
  assert.ok(buildingTip(list[0]));
 }
});
test('Freshman guide — facility directions stay distinct from building notes',()=>{
 const shop=find('301동 편의점')[0];
 assert.ok(shop.facility146);
 assert.equal(buildingTip(shop),'');
 assert.equal(buildingTip({number:'63',shop145:{id:'10'}}),'');
 assert.match(buildingTip({number:'62-1'}),/관정관/);
 assert.ok(find('자하연식당')[0].facility146);
});
test('Short nicknames cannot leak unrelated buildings into the suggestions',()=>{
 for(const [query,block] of [['학관','63'],['관정','62-1']])assert.ok(find(query).every(h=>h.number===block));
});

test('윗공대 and 아랫공대 list all numbered buildings in their own map district',()=>{
 const {assignments}=require('../dist/data/map-zones50.json');
 const campus=buildings.map(b=>({...b,name:b.displayName,zone:assignments[b.id]}));
 const searchDistrict=q=>search(q,[],campus,()=>[0,0],{x:0,z:0},[]);
 for(const district of ['윗공대','아랫공대']){
  const list=searchDistrict(district);
  const sites=campus.filter(b=>b.zone===district);
  const expected=sites.map(h=>h.id).sort();
  assert.ok(expected.length>2);
  assert.deepEqual(Array.from(list.filter(h=>!h.facility146),h=>h.id).sort(),expected);
  assert.ok(list.every(h=>sites.some(b=>b.number===h.number)));
  const food=searchDistrict(district+' 식당');
  assert.ok(food.length>1&&food.every(r=>r.facility146.category==='식당'&&sites.some(b=>b.number===r.number)));
 }
 assert.equal(searchDistrict('아랫공대 301동').length,0);
 assert.equal(searchDistrict('윗공대 제1공학관')[0].number,'301');
 assert.ok(searchDistrict('윗공대').some(h=>h.number==='303'&&h.name==='더베이크'));
});
test('Dining halls and facilities display student names and preserve the existing catalog keys',()=>{
 for(const [number,name,queries] of [
  ['75-1','3식당',['3식당','3 식당','제3식당','제3학생식당']],
  ['76','4식당',['4식','사식','4식당','제4식당','제4식당(서당골)','서당골']]
 ]){
  const building=buildings.find(b=>b.number===number);
  for(const q of queries){
   const results=find(q,[building]);
   assert.deepEqual(Array.from(results,b=>b.id),[building.id],q);
   assert.equal(results[0].name,name+' · '+number+'동');
   assert.ok(buildingTip(results[0]).includes(name));
  }
  const match=find('식당').find(h=>h.name===name);
  assert.equal(match.targetId,building.id);
  assert.equal(match.id,'life-'+number+'-제'+name);
  assert.equal(match.facility146.name,'제'+name);
  assert.equal(match.facility146.label,name);
 }
 assert.equal(find('3식당 편의점')[0].name,'3식당 편의점');
 assert.equal(find('셋식').length,0);
});
