const test=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const window={};
require('node:vm').runInNewContext(readFileSync(require.resolve('../dist/student146.js'),'utf8'),{window});
const {rows,search}=window.Student146;
const buildings=['63','35','500','500','301'].map((number,id)=>({number,id,name:number+'동'}));
const lookup=(query,hits=[])=>search(query,hits,buildings,()=>[3,4],{x:0,z:0},[]);
test('146 exact building, indoor floor and aliases',()=>{
 const hall=lookup('63동',buildings);
 assert.equal(hall.length,15);
 assert.equal(hall.filter(r=>r.facility146).length,14);
 for(const name of ['학생회관 공용 테라스와 LED','신한은행','학생회관식당']) assert.ok(hall.some(r=>r.name===name));
 assert.equal(lookup('63동',buildings).some(x=>x.number==='35'),false);
 assert.equal(lookup('301동 편의점')[0].facility146.shop,'11');
 assert.equal(lookup('공깡')[0].number,'30-2');
 assert.equal(lookup('교재')[0].zone,'63동 · 2층');
 assert.equal(new Set(rows.map(x=>x.number+x.name)).size,rows.length);
});
test('146 ambiguous and missing buildings never get a guessed route',()=>{
 assert.ok(lookup('자연대 편의점')[0].disabled);
 assert.ok(lookup('기숙사 세탁소')[0].disabled);
 assert.ok(lookup('가까운 시설').every(x=>x.d===5&&!x.disabled));
});
test('146 facility aliases and distinct approaches for food, copies and banks',()=>{
 const quick=(q)=>lookup(q).map(h=>h.name);
 for(const [q,label] of [['관정CU','관정 후생시설 편의점'],['관정 롯데리아','롯데리아'],['관정김밥','제이김밥'],['프레퍼스','프레퍼스'],['우체국','서울대학교 우체국']])assert.ok(quick(q).includes(label),q);
 assert.equal(quick('9온스').length,2);
 assert.ok(quick('인쇄').filter(n=>n.endsWith('복사실')).length>=6);
 const nav=require('../dist/shop-navigation145.js').create({nav:{points:[]},world:{}},[],()=>{});
 const portal=name=>nav.doorstep(rows.find(r=>r.name===name));
 const entrances=['파리바게뜨','롯데리아','제이김밥','관정 후생시설 편의점','관정 후생시설 문구점','파스쿠찌 관정도서관점'];
 assert.equal(new Set(entrances.map(n=>portal(n).anchor)).size,6);
 assert.notEqual(portal('프레퍼스').anchor,portal('동원관 복사실').anchor);
 assert.equal(portal('나인온스버거 500동점').anchor,14021);
 assert.equal(portal('나인온스버거 300동점'),null);
});

test('146 relocated post office, BBQ aliases and shared indoor arrivals',()=>{
 const nav=require('../dist/shop-navigation145.js').create({nav:{points:[]},world:{}},[],()=>{});
 const door=name=>nav.doorstep(rows.find(r=>r.name===name));
 const post=lookup('우체통')[0];
 assert.equal(post.number,'67');
 assert.equal(post.facility146.floor,'1층 105호');
 assert.ok(!lookup('60동 우체국').length);
 assert.equal(door(post.name).anchor,5083);
 for(const q of ['bb.q','BBQ카페','비비큐카페'])assert.equal(lookup(q)[0].name,'BBQ 프리미엄');
 assert.equal(door('BBQ 프리미엄').anchor,14137);
 assert.equal(door('버거운버거').anchor,door('스누코스 기념품점').anchor);
 assert.equal(door('포케올데이 공대점').anchor,door('머그 공대점').anchor);
 assert.equal(door('느티나무 음대점').anchor,1345);
 assert.equal(door('몽뜨레셰프').anchor,door('포포인').anchor);
 assert.notDeepEqual(door('몽뜨레셰프').end,door('포포인').end);
 assert.equal(lookup('몽뜨레쉐프')[0].name,'몽뜨레셰프');
 assert.equal(lookup('phopho in')[0].name,'포포인');
});

test('campus cafe branches retain their own floor, location and access note',()=>{
 const sites=['12','44-1','300','140','4','74','76'].map((number,id)=>({number,id,name:number+'동'}));
 const query=q=>search(q,[],sites,()=>[3,4],{x:0,z:0},[]);
 assert.equal(query('머그 공대점')[0].zone,'44-1동 · 1층');
 assert.equal(query('머그 인문대점')[0].number,'4');
 assert.equal(query('더랩 사범대점')[0].zone,'12동 · 1층');
 assert.match(query('더랩 24/7')[0].copy,/계단/);
 assert.equal(query('카페드림').length,2);
 assert.equal(query('140동 카페드림')[0].zone,'140동 · 2층');
 const dream=query('유회진기념관점')[0];
 assert.equal(dream.number,'300');
 assert.match(dream.copy,/이전 매장/);
 assert.equal(query('서당골')[0].number,'76');
 assert.equal(query('예술계식당')[0].number,'74');
});
