const test=require('node:test');
const assert=require('node:assert/strict');
const {plan,nearbyLanding}=require('../dist/flight-navigation94.js');
const start=[0,0,8],end=[10,0,0],points=[[9,0,0],[7,0,0],[5,0,0],end];
const options=()=>({
 nav:{points},world:{adj:[[[1]],[[0],[2]],[[1]],[]],terrain:()=>0,floorAt:(x,z,y)=>y,path:()=>null},
 safe:()=>true,column:()=>true,indoors:()=>false,fly:(a,b)=>({ok:true,coords:[a,b]}),checkWalk:()=>({ok:true})
});
test('open nearby pavement can connect to the selected covered entrance on foot',()=>{
 const route=nearbyLanding(start,end,3,options());
 assert.deepEqual(route.landing,points[0]);assert.deepEqual(route.walk,[points[0],end]);assert.equal(route.nearbyOnly,false);
});
test('an inaccessible entrance ends on the closest public path with a clear column',()=>{
 const config=options();config.safe=p=>p[0]!==10;config.column=p=>p[0]!==9;
 const route=nearbyLanding(start,end,3,config);
 assert.deepEqual(route.landing,points[1]);assert.equal(route.walk,null);assert.equal(route.nearbyOnly,true);
});
test('private interiors, other districts and unwalkable patches cannot be fallback landings',()=>{
 const config=options();config.indoors=p=>p[0]===9;config.inArea=p=>p[0]!==7;config.checkWalk=()=>({ok:false});
 assert.equal(nearbyLanding(start,end,3,config),null);
});
test('a blocked launch still fails when the destination is also obstructed',()=>{
 const route=plan({start,end,bounds:[-20,-20,20,20],terrain:()=>0,triangles:[],ceiling:x=>x===0?9:Infinity,landingSafe:()=>false});
 assert.equal(route.ok,false);assert.equal(route.code,'launch');
});
