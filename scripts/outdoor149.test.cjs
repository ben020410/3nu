'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const window={};
vm.runInNewContext(fs.readFileSync(require.resolve('../dist/student146.js'),'utf8'),{window});
const nav=require('../dist/shop-navigation145.js').create({nav:{points:[]},world:{}},[],()=>{});
const facility=(number,name)=>window.Student146.rows.find(r=>r.number===number&&r.name===name);
test('149 only the photographed bank branches receive new outdoor routes',()=>{
 const id=(number,name)=>nav.doorstep(facility(number,name))?.anchor;
 assert.equal(id('4','우리은행'),1071);
 assert.equal(id('38','우리은행'),5983);
 assert.equal(id('109','농협은행'),5425);
 assert.equal(id('109','자하연식당'),4141);
 for(const n of ['58','200','301','940'])assert.notEqual(id(n,'농협은행'),5425);
});
test('149 uses the inner GSIS path and retains the common entrance at 12',()=>{
 const terrace=nav.doorstep(facility('140','카페드림 국제대학원점'));
 assert.equal(terrace.anchor,6394);
 assert.equal(terrace.end[2],88.7863);
 assert.equal(nav.doorstep(facility('12','더랩 24/7')),null);
});
