'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const zlib = require('node:zlib');
const test = require('node:test');
const B = require('../dist/vendor/babylon.js');
const data = require('../dist/data/campus.json');
const profiles = require('../dist/data/official-profiles.json');
const zones = require('../dist/data/map-zones50.json').assignments;
const manifest = require('../dist/data/static119/manifest.json');
const {build} = vm.runInNewContext(
  fs.readFileSync(require.resolve('../dist/exteriors149.js'),'utf8') + '\nExteriors149'
);

test('149 photographed elevations match their mobile buffers and leave all other owners alone', () => {
  const engine = new B.NullEngine();
  const scene = new B.Scene(engine);
  const seen = [], materials = new Set();
  try {
    for (const source of data.buildings) {
      const id = source.id, owner = manifest.buildings[id];
      const details = owner?.meshes.filter(m => m.record.metadata?.exterior149) || [];
      const profile = profiles[id];
      const b = {...source, officialProfile:profile};
      const ground = owner?.changes.heightRecord?.groundDatum;
      // 24 uses the height of its original Facades63 shell.
      const h = id==='238937635' ? b.h : profile?.height ?? b.h;
      const count = scene.meshes.length;
      const replaced = build(B,scene,b,ground,h);
      if (!replaced) {
        assert.equal(details.length,0,id);
        assert.equal(scene.meshes.length,count,id);
        continue;
      }
      seen.push(id);
      assert.notEqual(zones[id],'기숙사');
      assert.equal(details.length,1,id);
      assert.equal(scene.meshes.length,count+1,id);
      const mesh = scene.meshes[count], {record,geometry} = details[0];
      assert.equal(mesh.name,record.name);
      assert.equal(mesh.checkCollisions,false);
      assert.equal(record.metadata.buildingId,id);
      assert.equal(mesh.material.getActiveTextures().length,0);
      materials.add(mesh.material);
      const bin = zlib.gunzipSync(fs.readFileSync(require.resolve('../dist/data/static119/'+owner.file)));
      for (const key of ['position','normal','color']) {
        const ref = geometry.fields[key].data, values = mesh.getVerticesData(key);
        assert.equal(values.length,ref.count);
        const actual = new Float32Array(bin.buffer,bin.byteOffset+ref.offset,ref.count);
        assert.ok(actual.every((x,i)=>Number.isFinite(x)&&Math.abs(values[i]-x)<.0001),id+' '+key);
      }
      const ref = geometry.indices;
      assert.equal(ref.type,'Uint16Array');
      assert.deepEqual(new Uint16Array(bin.buffer,bin.byteOffset+ref.offset,ref.count),
        new Uint16Array(mesh.getIndices()),id);
    }
    assert.equal(materials.size,1);
    assert.equal(new Set(seen).size,13);
  } finally {
    scene.dispose();
    engine.dispose();
  }
});
