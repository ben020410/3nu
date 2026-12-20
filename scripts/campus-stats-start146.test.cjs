'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {openCommunity,DAY}=require('../server/community107.cjs');
function make(t) {
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'coverage146-')),file=path.join(dir,'example.sqlite');
 let ms=Date.parse('2026-12-07T14:59:01.000Z'), opened;
 const now=()=>ms;
 const open=(environment='test')=>{
  opened?.close();
  opened=openCommunity(file,{now,environment});
  return opened;
 };
 t.after(()=>{opened?.close();fs.rmSync(dir,{recursive:true,force:true})});
 return {open,advance:n=>ms+=n};
}
const visit=(store,id,data={})=>store.track(id,{visible:true,kind:'enter',tab:'testtab146',...data});
test('coverage146 starts on collection only, persists by environment and handles the KST day boundary',t=>{
 const {open,advance}=make(t);
 const a=open();
 assert.deepEqual(a.stats('all').coverage,{tour:null,campus:null});
 a.beginCollection();
 const first={date:'2026-12-07',time:'23:59',basis:'listening'};
 assert.deepEqual(a.stats(7).coverage,{tour:first,campus:first});
 advance(60000);
 const b=open('other');b.beginCollection();
 const next={date:'2026-12-08',time:'00:00',basis:'listening'};
 assert.deepEqual(b.stats(1).coverage,{tour:next,campus:next});
 advance(20*DAY);const c=open();c.beginCollection();
 assert.deepEqual(c.stats('all').coverage,{tour:first,campus:first});
 assert.equal(c.stats('all').visits,0);
});
test('coverage146 migrates first retained events separately, leaving old visits, active time, CSV and campaigns unchanged',t=>{
 const {open,advance}=make(t);
 const a=open();
 visit(a,'old');advance(8000);visit(a,'old',{kind:'heartbeat'});
 visit(a,'a',{source:'tour-reel',tour:'start'});visit(a,'a',{tour:'complete'});
 advance(40*DAY);
 const apply=s=>s.retention.apply({enabled:true},{approved:true});
 apply(a);
 visit(a,'b',{metrics:['m:fresh','f:01','p:save']});
 advance(2*DAY);
 const before=a.stats('all'),csv=a.csv('all');
 // Simulate a 146 installation from before the coverage registry.
 a.db.exec('DROP TABLE analytics_coverage146');
 const b=open();b.beginCollection();
 const {coverage,...after}=b.stats('all');
 const {coverage:unused,...unchanged}=before;
 assert.deepEqual(after,unchanged);assert.deepEqual(b.csv('all'),csv);
 assert.equal(after.visits,3);assert.equal(after.tour.completions,1);
 assert.deepEqual(coverage.tour,{date:'2026-12-07',time:null,basis:'first-record'});
 assert.deepEqual(coverage.campus,{date:'2027-01-16',time:null,basis:'first-record'});
 advance(420*DAY);apply(b);
 const c=open();c.beginCollection();
 assert.deepEqual(c.stats(1).coverage,coverage);
 assert.equal(c.stats('all').visits,0);
});
test('coverage146 excludes earlier uninstrumented traffic and bot visits from the new metric baseline',t=>{
 const {open,advance}=make(t),s=open();
 visit(s,'old');
 s.track('bot',{kind:'enter',visible:true,tab:'anotherTab',tour:'start',metrics:['m:tour']},true);
 advance(10*DAY);
 s.beginCollection();
 const stats=s.stats('all');
 assert.equal(stats.visits,1);assert.equal(stats.coverage.campus.date,'2026-12-17');
 assert.equal(stats.coverage.tour.basis,'listening');assert.equal(stats.tour.visits,0);
 assert.equal(stats.campus.photos,0);assert.equal(stats.explorations,1);
});
