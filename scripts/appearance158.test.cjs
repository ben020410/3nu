const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('dist/settings99.js','utf8');
function load(values){
  const window=new EventTarget();
  const localStorage={
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,String(value))
  };
  vm.runInNewContext(source,{window,localStorage,Event});
  const prefs=window.NUSettings;
  return {window,prefs,appearance:()=>[prefs.read('season'),prefs.read('timeOfDay')]};
}

test('New and existing visitors start on a winter day without changing their controls',()=>{
  const old=new Map([['gwanak.speed','1.5'],['3nu.viewDistance','4']]);
  const {prefs,appearance}=load(old);
  assert.deepEqual(appearance(),['winter','day']);
  assert.equal(prefs.read('speed'),1.5);
  assert.equal(prefs.read('distance'),4);
  assert.equal(old.size,2);
});

test('Season and time of day round-trip independently and reset together',()=>{
  const values=new Map(),{window,prefs,appearance}=load(values);
  for(const season of ['classic','winter']){
    prefs.write('season',season);
    for(const time of ['day','night']){
      prefs.write('timeOfDay',time);
      assert.deepEqual(load(values).appearance(),[season,time]);
    }
  }
  prefs.write('season','classic');
  let afterReset;
  window.addEventListener('campus-settings-reset',()=>{afterReset=appearance()});
  prefs.reset();
  assert.deepEqual(afterReset,['winter','day']);
});

test('An invalid preference only resets that choice and blocked storage is safe',()=>{
  const stored=new Map([['3nu.season','invalid'],['3nu.timeOfDay','night']]);
  assert.deepEqual(load(stored).appearance(),['winter','night']);
  const {prefs,appearance}=load(null);
  assert.doesNotThrow(()=>prefs.write('season','classic'));
  assert.deepEqual(appearance(),['winter','day']);
});
