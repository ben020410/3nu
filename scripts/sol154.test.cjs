'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {gunzipSync} = require('node:zlib');
const Style = require('../dist/character-style125.js');
const Player = require('../dist/player-state.js');

test('Sol keeps the S sweater without replacing the last regular outfit', () => {
  const data = new Map();
  const store = {getItem: k => data.get(k), setItem: (k,v) => data.set(k,v)};
  const coat = {kind:'cat', wear:'winter', color:'sage'};
  const sol = {kind:'sol', wear:'none', color:'navy'};
  Style.save(store,coat);
  assert.deepEqual(Style.load(store,'sol'),sol);
  for (const wear of Style.wears) {
    assert.equal(Style.modelId('sol',wear),'sol');
    assert.deepEqual(Style.normalize({kind:'sol',wear,color:'red'}),sol);
  }
  Player.save(store,{id:'local',character:'sol'});
  Style.save(store,sol);
  assert.equal(Player.load(store).character,'sol');
  assert.deepEqual(Style.load(store,'cat'),coat);
});

test('Sol has matching mobile, desktop and title meshes and rig animations', () => {
  const read = file => fs.readFileSync(path.join(__dirname,'../dist/assets/',file));
  const body = read('cast126/sol.bin');
  assert.deepEqual(gunzipSync(read('cast126/sol.packed.bin')),body);
  const title = gunzipSync(read('cast126/sol.title.bin'));
  const count = body.readUInt32LE(8), indices = body.readUInt32LE(12);
  assert.equal(title.readUInt32LE(0),count);
  assert.equal(title.readUInt32LE(4),indices);
  assert.deepEqual(title.subarray(8+count*16),body.subarray(body.length-indices*2));
  const rig = JSON.parse(body.toString('utf8',16,16+body.readUInt32LE(4)));
  for (const clip of ['Walk','Flight','Signature']) assert.ok(rig.clips[clip]);
  for (const poster of ['cast126/sol.webp','title125/sol.webp','title105/sol154.webp']) {
    assert.equal(read(poster).toString('ascii',8,12),'WEBP');
  }
});
