const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const B = require(path.join(root, 'dist/vendor/babylon.js'));
const context = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'dist/ray-query120.js'), 'utf8'), context);

test('merged frozen mesh rejects empty space while preserving native hits, transforms and invalidation', () => {
 const engine = new B.NullEngine();
 try {
  const scene = new B.Scene(engine);
  new B.FreeCamera('test', new B.Vector3(0, 10, -25), scene);
  const mesh = new B.Mesh('terrain-separated', scene);
  const vertices = new B.VertexData();
  vertices.positions = [-6,0,-1, -4,0,-1, -5,0,1, 4,0,-1, 6,0,-1, 5,0,1];
  vertices.indices = [];
  for (const i of [0,3]) for (let n = 0; n < 1024; n++) vertices.indices.push(i, i+1, i+2);
  vertices.applyToMesh(mesh);
  mesh.material = new B.StandardMaterial('pavement', scene);
  mesh.scaling.set(1.5, 1, .8);
  mesh.rotation.y = .45;
  mesh.position.set(30, 9, -21);
  mesh.computeWorldMatrix(true);
  mesh.freezeWorldMatrix();
  const query = context.createCampusRayQuery120(B,scene);
  const predicate = m => m === mesh;
  const rayAt = x => new B.Ray(B.Vector3.TransformCoordinates(new B.Vector3(x, 3, 0), mesh.getWorldMatrix()), new B.Vector3(0,-1,0), 8);
  const check = x => {
   const ray = rayAt(x), actual = query.pick(ray, predicate), expected = scene.pickWithRay(ray, predicate);
   assert.equal(actual.hit, expected.hit);
   assert.equal(actual.pickedMesh, expected.pickedMesh);
   assert.ok(Math.abs(actual.distance - expected.distance) < 1e-7);
   return actual.hit;
  };
  for (let i = 0; i < 4; i++) { scene.render(); check(0); }
  const before = query.stats.triangleMeshes;
  assert.equal(check(0), false);
  assert.equal(query.stats.triangleMeshes, before);
  assert.equal(check(-5), true);
  assert.equal(check(5), true);
  const positions = vertices.positions.slice();
  for (let i = 0; i < 9; i += 3) positions[i] += 5;
  mesh.setVerticesData(B.VertexBuffer.PositionKind, positions);
  mesh.refreshBoundingInfo();
  mesh.computeWorldMatrix(true);
  query.invalidate(mesh);
  assert.equal(check(0), true);
  // A ray just outside the long triangle still hits within Babylon’s barycentric epsilon.
  const wide = [-1000,0,-1, -1,0,-1, -1,0,1, ...vertices.positions.slice(9)];
  mesh.setVerticesData(B.VertexBuffer.PositionKind, wide);
  mesh.refreshBoundingInfo();
  mesh.computeWorldMatrix(true);
  query.invalidate(mesh);
  for (let i = 0; i < 4; i++) { scene.render(); check(5); }
  assert.equal(check(-.75), true);
  mesh.dispose();
  assert.equal(query.pick(rayAt(0), predicate).hit, false);
  query.dispose();
 } finally { engine.dispose(); }
});
