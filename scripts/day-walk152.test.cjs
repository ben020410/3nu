'use strict';
// Independent destinations replaced the old itinerary. No assumed first class.
const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const window={};
const load=name=>readFileSync(require.resolve('../dist/'+name+'.js'),'utf8');
require('node:vm').runInNewContext(load('student146'),{window});
const {search}=window.Student146;
const labels=require('../dist/data/identities49.json').approvedLabels;
const find=q=>search(q,[],labels,()=>[3,4],{x:0,z:0},[]);
test('153 · campus stops remain independent and book searches resolve to the second floor of 63',()=>{
 for(const number of ['220','63','62'])assert.equal(find(number+'동')[0].number,number);
 const book=find('교재 구매')[0];
 assert.equal(book.name,'교보문고');
 assert.equal(book.facility146.number,'63');
 assert.equal(book.facility146.floor,'2층');
 assert.equal(find('정문 기념사진')[0].id,'gate');
});
test('153 · the gate banner changes in place, can be removed and resets between scenes',()=>{
 const scope={};
 require('node:vm').runInNewContext(load('gate-plaza'),scope);
 function gate(){
  const scene={metadata:{}},text=[];
  const ctx={fillRect(){},fillText(s){text.push(s)},createLinearGradient(){return {addColorStop(){}}}};
  let active=true;
  const B={DynamicTexture:class {getContext(){return ctx}update(){}},StandardMaterial:class{},Color3:{Black(){}},
    Mesh:class{freezeWorldMatrix(){}setEnabled(v){active=v}},VertexData:class{applyToMesh(){}}};
  scope.mountGateBanner153(B,scene,(...xyz)=>({asArray:()=>xyz}),null);
  return {flag:scene.metadata.gateBanner153,text,get visible(){return active}};
 }
 const g=gate();
 for(const [id,message] of [['admit','합격을 축하합니다'],['enter','입학을 축하합니다'],['graduate','졸업을 축하합니다']]){
  if(id!=='admit')g.flag.set(id);
  assert.equal(g.flag.id,id);assert.equal(g.text.at(-1),message);assert.ok(g.visible);
 }
 g.flag.set('off');assert.equal(g.visible,false);
 assert.equal(gate().flag.id,'admit');
 g.flag.set('admit');assert.ok(g.visible);
});
