'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {cue152,format152,destination152}=require('../dist/navigation52.js');
const start={x:0,z:0,y:.95};
test('Turn cues follow the active route, not the camera or a previous segment',()=>{
 const route=[[0,0,0],[0,30,0],[20,30,0],[20,45,0]];
 assert.deepEqual(cue152(route,1,true,false,start),{dir:'right',text:'30m 앞 오른쪽'});
 assert.deepEqual(cue152(route,1,false,false,{...start,x:10,z:30}),{dir:'left',text:'10m 앞 왼쪽'});
 assert.equal(cue152(route,3,true,false,{...start,x:20,z:31}).dir,'straight');
 assert.equal(cue152(route,1,true,false,{...start,z:29}).text,'바로 오른쪽');
});
test('Minor jogs, duplicate coordinates and flight do not manufacture a road turn',()=>{
 const route=[[0,0,0],[0,30,0],[0,30,0],[.5,30,0],[.5,60,0]];
 assert.equal(cue152(route,1,true,false,start).dir,'straight');
 assert.equal(cue152(null,1,false,false,start),null);
 assert.equal(cue152([[0,0,0],[0,0,20]],1,true,true,start).dir,'up');
 assert.equal(cue152([[0,0,20],[0,0,0]],1,true,true,{...start,y:20.95}).dir,'down');
});
test('Compact labels preserve building numbers, while distances never show zero before arrival',()=>{
 assert.equal(destination152('종합교육연구동(220동) · 건물 입구'),'220동 종합교육연구동');
 assert.equal(destination152('중앙도서관 관정관(62-1동)'),'62-1동 중앙도서관 관정관');
 assert.equal(destination152('정문'),'정문');
 assert.equal(format152(1200),'1.2km 남음');
 assert.equal(format152(334.9),'335m 남음');
 assert.equal(format152(.15),'1m 남음');
 assert.equal(format152(NaN),'');
});
