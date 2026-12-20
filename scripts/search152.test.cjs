'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const window={};
require('node:vm').runInNewContext(readFileSync(require.resolve('../dist/student146.js'),'utf8'),{window});
const {search,rows}=window.Student146;
const {assignments}=require('../dist/data/map-zones50.json');
const buildings=require('../dist/data/identities49.json').approvedLabels.filter(b=>b.number).map(b=>({...b,zone:assignments[b.id]}));
const find=(query,hits=[],shops=[])=>search(query,hits,buildings,()=>[3,4],{x:0,z:0},shops);
const hall=buildings.find(b=>b.number==='63');
const libraryCafe={id:'shop-02',name:'느티나무 중앙도서관점',shop145:{number:'62',id:'02'}};

test('The gate wins over 관정문구점 and either library wing wins over tenants',()=>{
 for(const q of ['정문','서울대 정문','정문 기념사진']){
  assert.deepEqual(Array.from(find(q),h=>h.id),['gate'],q);
  assert.match(find(q)[0].copy,/기념사진/);
 }
 assert.equal(find('관정문구점')[0].name,'관정 후생시설 문구점');
 for(const [q,n] of [['중도 본관','62'],['중앙도서관 본관','62'],['관정도서관','62-1'],['중도 관정관','62-1'],['중앙도서관 관정관','62-1']]){
  assert.equal(find(q,[libraryCafe])[0].id,buildings.find(b=>b.number===n).id,q);
 }
 for(const q of ['관정터널','중도터널'])assert.equal(find(q,[libraryCafe],[libraryCafe])[0].id,libraryCafe.id);
});

test('Hall qualifiers exclude engineering buildings and the law library, with or without a space',()=>{
 const falseHits=buildings.filter(b=>['15','301','302'].includes(b.number));
 for(const [part,expected] of [['식당','학생회관식당'],['학식','학생회관식당'],['편의점','학생회관 편의점'],['프린트','복사실'],['복사','복사실'],['약국','약국'],['교재 구매','교보문고']]){
  for(const prefix of ['학관','학관 ','학생회관 ']){
   const query=prefix+part;
   const result=find(query,falseHits);
   assert.deepEqual(Array.from(result,r=>r.name),[expected],query);
   assert.equal(result[0].targetId,hall.id);
  }
 }
 assert.equal(find('제2공학관식당')[0].number,'302');
 assert.equal(find('법대 복사실')[0].number,'15');
 assert.ok(find('윗공대').some(h=>h.number==='303'&&h.name==='더베이크'));
});

test('Daily actions work when typed, without mixing up 관정 and 중도 shops',()=>{
 for(const q of ['학식','점심','밥약','학생식당']){
  const result=find(q);
  assert.equal(result[0].name,'학생회관식당',q);
  assert.ok(result.every(h=>h.facility146.category==='식당'));
 }
 assert.equal(find('교재 구매')[0].name,'교보문고');
 assert.equal(find('복사·출력')[0].name,'복사실');
 assert.deepEqual(Array.from(find('진료·약국'),h=>h.name),['보건진료소','약국']);
 assert.equal(find('중도 복사실')[0].number,'62');
 assert.equal(find('중도 카페',[libraryCafe],[libraryCafe])[0].id,libraryCafe.id);
 const branch=find('관정 카페',[libraryCafe],[libraryCafe]);
 assert.ok(branch.some(h=>h.name==='파스쿠찌 관정도서관점'));
 assert.ok(branch.every(h=>h.number==='62-1'));
});

test('Former barber remains a directory record without a route or nearby suggestion',()=>{
 for(const query of ['이용실','이발소','63동','학관','편의시설']){
  const old=find(query).find(h=>h.name==='이용실');
  assert.equal(old.disabled,true,query);
  assert.equal(old.targetId,undefined);
  assert.match(old.zone,/운영 미확인/);
  assert.match(old.copy,/길안내를 중단/);
 }
 assert.equal(find('편의시설').length,rows.length);
 assert.equal(find('가까운 시설').some(h=>h.name==='이용실'),false);
 assert.equal(find('학관 약국')[0].disabled,false);
});
