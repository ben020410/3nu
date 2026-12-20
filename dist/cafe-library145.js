/* Central Library, third-floor cafe. Coordinates follow the library's a/d basis.
 * One stepped surface drives the treads and floor. Existing navigation coordinates stay intact.
 */
(function (scope) {
  'use strict';
  const floor = 4.45;
  const steps = 10;
  const tread = .345;
  const rise = .162;
  const start = 20.96;
  const top = start + steps * tread;
  const end = 29.15;
  const axis = 37.38;
  const width = 3.76;
  const deck = floor + steps * rise;
  const seat = end - .85;

  // The aisle on the open side of the library has an existing 8.50 landing.
  const upperAxis = 44.8;
  const turn = 18.50;
  const join = 12;
  const secondSteps = 15;
  const secondTread = (turn - join) / secondSteps;
  const lower = axis - width / 2, next = upperAxis - width / 2;
  const rear = upperAxis + width / 2;
  const platforms = [
    [top, lower, end - top, rear - lower],
    [turn, next, top - turn, width]
  ];
  // The internal corners stay open, so both landings are traversable.
  const borders = [
    [top, lower + .045, end, lower + .045],
    [end - .045, lower, end - .045, rear],
    [top + .045, lower + width, top + .045, next],
    [turn, next + .045, top + .09, next + .045],
    [turn, rear - .045, end, rear - .045]
  ];
  // West and east courts, expressed in the same basis as Library17.
  const passageWalls = [[34,32,67,.48],[34,52.46,67,1.54],
    [33.64,28.72,.36,3.76],[33.64,52.46,.36,1.54],
    [101,32,13,.48],[101,53.48,13,.52]];
  const colAxes = [40.5,49.5,58.5,63,72,76.5,85.5,94.5], colRows=[35.87,48.1];
  const seats=[44.96,54,81,89.98];
  function prepare(nav) {
    const lib = nav.library17;
    if (!lib || lib.surfaces.some(s => s.id === 'cafe-library-flight')) return;
    const point = (a, d) => [
      lib.origin[0] + lib.u[0] * a + lib.v[0] * d,
      lib.origin[1] + lib.u[1] * a + lib.v[1] * d
    ];
    const rect = (a, d, w, h) => [
      point(a, d), point(a + w, d), point(a + w, d + h), point(a, d + h)
    ];
    const overlap = (a, d, p) => Math.hypot(...point(a, d).map((v,i)=>v-p[i])) < .01;
    const guard = lib.groundSolids.findIndex(g => g.id === 'landing28-guard-3');
    const rail = lib.rails.findIndex(g => g.y === 8.5 &&
      overlap(join, 49, g.a) && overlap(join, 41, g.b));
    if (guard < 0 || rail < 0) throw Error('Library upper landing reference missing');
    const ends = [[41, next + .045], [rear - .045, 49]];
    lib.rails.splice(rail, 1, ...ends.map(([d, e]) => ({a: point(join, e), b: point(join, d), y: 8.5})));
    lib.groundSolids.splice(guard, 1, ...ends.map(([d, e], i) => ({
      id: 'landing28-guard-3-' + i, p: rect(join - .035, d, .07, e - d), lo: 8.5, hi: 9.6
    })));
    const surface = {owner: 'structure', facilityId: '148286730'};
    lib.surfaces.push({
      ...surface, id: 'cafe-library-flight',
      p: rect(start, lower, top - start, width),
      from: point(start, axis), to: point(top, axis), steps, width,
      lo: floor, hi: deck, foundation29: floor - .05
    }, {
      ...surface, id: 'cafe-library-upper-flight', p: rect(join, next, turn - join, width),
      from: point(turn, upperAxis), to: point(join, upperAxis), steps: secondSteps,
      width, lo: deck, hi: 8.50
    }, ...platforms.map((bounds, i) => ({
      ...surface, id: 'cafe-library-landing-' + i, p: rect(...bounds), lo: deck, hi: deck
    })));
    const solid = (id, a, d, w, h, lo, hi) => {
      lib.groundSolids.push({id: 'cafe-library-' + id, p: rect(a, d, w, h), lo, hi});
    };
    // A room inside the piloti. Leave the ground route and upper floor intact.
    solid('windows', 20.07, 22.78, 14.36, 5.95, floor, 8.65);
    for (const a of [23.55, 32.4475]) {
      solid('column-' + a, a - .5, 32.91, 1, 1.28, floor, 8.65);
    }
    // Pass under the high end. The lower three treads rest on a short plinth.
    lib.groundSolids.push({
      id: 'cafe-library-throat', p: rect(turn - 3 * secondTread, next, 3 * secondTread, width),
      lo: floor, hi: deck + 3 * rise,
      slope35: {from: point(turn, upperAxis), to: point(join, upperAxis), lo: deck, hi: 8.5}
    });
    // Use the library's own slabs for the suspended span. This gives the lower
    // aisle its true overhead clearance for jumping as well as a camera surface.
    for (let i = 3; i < secondSteps; i++) {
      const y = deck + (i+1) * rise;
      const bounds = [turn - (i+1) * secondTread, next, secondTread, width];
      lib.volumes.push({
        id: 'cafe-library-stair-soffit-' + i, facilityId: '148286730', material: 'stone',
        local: bounds, p: rect(...bounds), lo: y - .235, hi: y - .037, omitTop29: true,
        slope35: {from: point(turn, upperAxis), to: point(join, upperAxis), lo: deck, hi: 8.5}
      });
    }
    platforms.forEach((bounds, i) => solid('plinth-' + i, ...bounds, floor, deck));
    borders.forEach(([a,d,b,e], i) => {
      solid('edge-' + i, a - .045, d - .045, b - a + .09, e - d + .09, deck, deck + 1.1);
    });
    for (const s of [-1, 1]) {
      for (const [a, b, mid, y0, y1] of [[start, top, axis, floor, deck], [turn, join, upperAxis, deck, 8.50]]) {
        const d = mid + s * (width / 2 - .045);
        lib.groundSolids.push({
          id: 'cafe-library-rake-' + mid + '-' + s, p: rect(Math.min(a,b), d - .045, Math.abs(b - a), .09),
          lo: y0, hi: y1 + 1.1, rail37: {a: point(a, d), b: point(b, d), y0, y1}
        });
      }
    }
    solid('bench', seat - .34, axis - 1.155, .665, 2.31, deck, deck + .88);
    // The two existing paved courts stop at a=34 and a=101. The missing
    // middle bay is at their common level, directly below the main reading room.
    lib.surfaces.push({...surface, id:'library-crossing145',p:rect(34,32,67,22),lo:floor,hi:floor});
    lib.volumes.push({id:'library-crossing-base145',facilityId:'148286730',material:'stone',
      local:[34,32,67,22],p:rect(34,32,67,22),lo:-.18,hi:floor,omitTop29:true});
    for (const [i,b] of passageWalls.entries()) solid('arcade-'+i,...b,floor,8.65);
    solid('arcade-glazing',34,52.14,67,.32,floor,8.65);
    solid('arcade-display',34,32.48,67,.14,floor,8.65);
    for (const a of colAxes) for (const d of colRows)
      solid('arcade-pier-'+a+'-'+d,a-.44,d-.44,.88,.88,floor,8.65);
    for (const a of seats) solid('arcade-seat-'+a,a-1.75,50.97,3.5,.74,floor,floor+.87);
    // Use the existing stubs, without changing any original point or road ID.
    // The connection at the cafe passes the stairs on their window side.
    const matches = (i,a,d) => nav.points?.[i] && overlap(a,d,nav.points[i]) &&
      Math.abs(nav.points[i][2]-lib.base-floor)<.02;
    if (matches(1053,14.09,34.51) && matches(1052,118.90,36.21)) {
      lib.crossing145=[[18.5,31.38],[26.9,31.38],[30.58,31.38],[30.58,36.75],
        [35.6,39.6],[46,39.6],[57,39.6],[68,39.6],[79,39.6],[90,39.6],
        [101,39.6],[112,39.6]].map(([a,d])=>[...point(a,d),lib.base+floor]);
    }
  }

  function install(c) {
    const scene = c.scene, lib = c.nav.library17, B = scope.BABYLON;
    const existing = scene.getTransformNodeByName('cafe-library-steps');
    if (existing) return existing;
    const root = new B.TransformNode('cafe-library-steps', scene);
    root.position.set(lib.origin[0], lib.base, lib.origin[1]);
    root.rotation.y = -Math.atan2(lib.u[1], lib.u[0]);
    function material(name, hex, alpha = 1) {
      const m = new B.StandardMaterial('cafe-library-' + name, scene);
      const color = B.Color3.FromHexString(hex);
      m.diffuseColor = color.scale(.83);
      m.emissiveColor = color.scale(.22);
      m.specularColor.set(0, 0, 0);
      m.alpha = alpha;
      if (alpha < 1) m.backFaceCulling = false;
      return m;
    }
    const stone = material('stone', '#888783');
    const cap = material('granite', '#afa99f');
    const trim = material('edge', '#d4caba');
    const metal = material('steel', '#354244');
    const glass = material('glass', '#92b7c1', .265);
    const oak = material('oak', '#ba8756');
    function beam(a, y, d, w, h, depth, paint, slope = 0) {
      const m = B.MeshBuilder.CreateBox('cafe-library-' + paint.name, {width: w, height: h, depth}, scene);
      m.parent = root;
      m.position.set(a, y, d);
      m.rotation.z = slope;
      m.material = paint;
      m.isPickable = false;
      return m;
    }
    function rail(a, y, b, v, d, h, depth, paint) {
      beam((a + b) / 2, (y + v) / 2, d, Math.hypot(b - a, v - y),
        h, depth, paint, Math.atan2(v - y, b - a));
    }
    for (let i = 0; i < steps; i++) {
      const a = start + (i + .5) * tread;
      const height = (i + 1) * rise;
      beam(a, floor + (height - .037) / 2, axis, tread, height - .037, width, stone);
      beam(a, floor + height - .0185, axis, tread, .037, width, cap);
      beam(a - tread / 2 + .018, floor + height - .015, axis, .04, .029, width, trim);
    }
    for (const [a,d,w,h] of platforms) {
      beam(a+w/2, (floor + deck - .056) / 2, d+h/2, w, deck - floor - .056, h, stone);
      beam(a+w/2, deck - .028, d+h/2, w, .056, h, cap);
    }
    for (let i = 0; i < secondSteps; i++) {
      const a = turn - (i + .5) * secondTread;
      const y = deck + (i+1) * rise;
      if (i < 3) beam(a, (floor+y-.037)/2, upperAxis, secondTread, y-.037-floor, width, stone);
      beam(a, y-.0185, upperAxis, secondTread, .037, width, cap);
      beam(a + secondTread/2 - .018, y-.015, upperAxis, .04, .029, width, trim);
    }
    for (const sign of [-1, 1]) {
      for (const [a, b, center, y, v, n] of [
        [start, top, axis, floor, deck, 5], [join, turn, upperAxis, 8.50, deck, 7]
      ]) {
        const d = center + sign * (width/2 - .045);
        for (let i = 0; i <= n; i++) {
          beam(a+(b-a)*i/n, y + (v-y)*i/n + .57, d, .055, 1.055, .064, metal);
        }
        rail(a, y + 1.10, b, v + 1.10, d, .091, .09, metal);
        rail(a, y + .238, b, v + .238, d, .045, .05, metal);
        rail(a, y + .66, b, v + .66, d, .742, .024, glass);
      }
    }
    for (const [a,d,b,e] of borders) {
      const count = Math.ceil(Math.hypot(b-a,e-d)/1.55);
      for (let i = 0; i <= count; i++) {
        beam(a+(b-a)*i/count, deck+.55, d+(e-d)*i/count, .055, 1.09, .064, metal);
      }
      for (const [y, height, thickness, paint] of [[1.10,.091,.09,metal],[.125,.049,.057,metal],[.61,.923,.024,glass]]) {
        beam((a+b)/2, deck+y, (d+e)/2, b-a || thickness, height, e-d || thickness, paint);
      }
    }
    for (const side of [-1, 1]) {
      beam(seat, deck + .21, axis + side * .88, .52, .42, .083, metal);
      beam(seat + .272, deck + .59, axis + side * .88, .06, .56, .076, metal);
    }
    for (let j = -2; j <= 2; j++) beam(seat + j * .115, deck + .443, axis, .102, .075, 2.31, oak);
    for (let j = 0; j < 3; j++) beam(seat + .223, deck + .611 + j * .116, axis, .064, .105, 2.31, oak);
    // Main Library 3F. Gallery wall, a colonnade and a bright reading-room
    // side. Reference: naeiledu.co.kr/30118. The art and signs are drawn here.
    // The local courts define the dimensions. No photograph is used as a texture.
    const charcoal=material('ceiling','#444e52'), chalk=material('ivory','#e0d9c9'),
      reveal=material('joint','#736f69'),
      bronze=material('ash','#986e48'), shadow=material('shadow','#535e62'),
      glazing=material('window','#4e6a74'), opal=material('lamp','#fce9bb');
    opal.disableLighting=true; opal.emissiveColor=B.Color3.FromHexString('#fff1d2');
    function graphic(name,w,h,draw) {
      const tex=new B.DynamicTexture('arcade-'+name,{width:w,height:h},scene,true);
      const ctx=tex.getContext();draw(ctx,w,h);tex.update();tex.anisotropicFilteringLevel=4;
      const m=material(name,'#ffffff');m.diffuseTexture=tex;
      m.emissiveTexture=tex;m.emissiveColor.set(.38,.38,.38);m.diffuseColor.set(.73,.73,.73);
      return m;
    }
    function panel(a,y,d,w,h,mat,r=0){
      const m=B.MeshBuilder.CreatePlane('passage-sign',{width:w,height:h},scene);
      m.parent=root; m.position.set(a,y,d);m.rotation.y=r;m.material=mat;m.isPickable=false;
    }
    const lettering=(txt,small)=>graphic(txt,1024,160,(g,w,h)=>{
      g.fillStyle='#203b47';g.fillRect(0,0,w,h);g.textBaseline='middle';g.textAlign='center';
      g.fillStyle='#fff8df';g.font='bold 83px "Apple SD Gothic Neo",sans-serif';g.fillText(txt,315,84,570);
      g.fillStyle='#bdcfc7';g.fillRect(616,37,2,86);g.font='600 51px "Apple SD Gothic Neo",sans-serif';g.fillText(small,815,83,350);
    });
    // The floor of the two landings remains untouched. A single, flush span
    // between their survey edges carries all the floor joints and aisle stripes.
    const paving=graphic('granite-floor',1024,512,(g,w,h)=>{
      g.fillStyle='#827f78';g.fillRect(0,0,w,h);
      for(let i=0;i<8;i++)for(let j=0;j<4;j++){
        g.fillStyle=['#bcb9ad','#c3bfb4','#bcbab1','#c5c2b9','#c2bfb5'][(i*3+j*7)%5];
        g.fillRect(i*128+1,j*128+1,126,126);
      }
    });
    paving.diffuseTexture.wrapU=paving.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;
    paving.diffuseTexture.uScale=7;paving.diffuseTexture.vScale=4.6;
    const pad=B.MeshBuilder.CreateGround('library-third-floor',{width:67,height:22},scene);
    pad.parent=root;pad.position.set(67.5,floor,43);pad.material=paving;pad.isPickable=false;
    for(const [a,d,w,h] of passageWalls){
      beam(a+w/2,6.55,d+h/2,w,4.2,h, h>w?stone:chalk);
    }
    for(const d of [32.51,52.44]){
      beam(67.5,4.57,d,67,.24,.105,metal);
      beam(67.5,8.09,d,67,.66,.113,shadow);
    }
    // A continuous charcoal track over the exhibition and a pale coffered soffit.
    beam(67.5,8.53,42.55,67,.22,20.1,trim);
    beam(67.5,8.405,34.22,67,.13,3.51,charcoal);
    for(const d of [35.87,48.1]){
      beam(67.5,8.26,d,67,.35,1.14,stone);
      beam(67.5,8.076,d,67,.04,.26,shadow);
    }
    for(let i=0;i<16;i++){
      const a=34+(i+.5)*67/16;
      beam(a,8.385,44.07,.093,.08,16.92,reveal);
      for (const d of [37.92,43.86,50.25]) {
        beam(a,8.331,d,2.44,.07,.54,stone);
        beam(a,8.28,d,2.31,.04,.395,opal);
      }
      beam(a,8.23,32.98,.62,.184,.24,metal);beam(a,8.12,32.98,.49,.056,.194,opal);
    }
    for (const a of colAxes) for(const d of colRows){
      beam(a,6.48,d,.84,4.06,.84,chalk);beam(a,4.562,d,.89,.222,.89,reveal);
      beam(a,8.1,d,1.057,.211,1.046,trim);
      for(const side of [-1,1])beam(a+side*.421,6.36,d,.014,3.38,.025,cap);
    }
    // One paper atlas covers the entire gallery. New flat illustrations of
    // the gate, the stacks, mountains, gardens and the circular plaza.
    const gallery=graphic('exhibition',2048,256,(g,w,h)=>{
      g.fillStyle='#59656a';g.fillRect(0,0,w,h);
      const colors=['#98b5c5','#d4a875','#899d85','#ba8571','#7d95a9','#83acac','#c18b63','#9cabb8'];
      for(let j=0;j<8;j++){
        g.save();g.translate(j*256,0);g.fillStyle='#29363c';g.fillRect(32,18,192,219);
        g.fillStyle='#f5eedf';g.fillRect(37,23,182,209);
        g.fillStyle=colors[j];g.fillRect(48,34,160,143);
        g.fillStyle='#fff1c8';g.beginPath();g.arc(j%2?88:164,70,21,0,7);g.fill();
        g.fillStyle='#2f4f57';
        if(j%3===0){for(let k=0;k<7;k++)g.fillRect(56+21*k,128-8*(k%3),16,49+8*(k%3));}
        if(j%3===1){g.beginPath();g.moveTo(48,177);g.lineTo(106,67);g.lineTo(138,128);g.lineTo(168,87);g.lineTo(208,177);g.fill();}
        if(j%3===2){g.lineWidth=10;g.strokeStyle='#2c4858';g.beginPath();g.moveTo(60,176);g.lineTo(120,76);g.lineTo(184,176);g.moveTo(120,76);g.lineTo(178,76);g.lineTo(178,161);g.stroke();}
        g.fillStyle='#213f4d';g.font='bold 13px sans-serif';g.fillText(['BOOKS','GWANAK','THE GATE','LIBRARY','FOREST','CAMPUS','ARCHIVE','THE HILLS'][j],49,198);
        g.fillRect(49,207,110,2);g.fillRect(49,214,82,1);g.restore();
      }
    });
    for (let k=0;k<3;k++){
      const a=45.4+k*22.15;
      beam(a,6.22,32.553,21.4,2.97,.075,shadow);
      panel(a,6.245,32.601,20.79,2.57,gallery,Math.PI);
    }
    // Glazed entrance, shaded stacks and narrow brass jambs.
    const library=lettering('중앙도서관','본관  3F');
    for(let i=0;i<22;i++){
      const a=35.5+i*3.045;
      beam(a,6.2,52.367,2.97,3.33,.13,glazing);
      beam(a,7.24,52.272,3.02,.075,.081,metal);
      beam(a,6.205,52.275,.067,3.36,.082,metal);
      beam(a,5.605,52.269,3,.041,.043,trim);
      if(i===10||i===11){
        for(const s of [-1,1])beam(a+s*.13,5.58,52.163,.044,.79,.076,trim);
      }else if (i%5===0){
        for(let j=0;j<9;j++)beam(a-1.38+j*.34,6.16,52.201,.119,3.32,.123,bronze);
      }
    }
    beam(67.48,7.715,52.07,6.04,.89,.505,metal);
    panel(67.48,7.715,51.808,5.58,.865,library);
    for(const a of seats){
      for(const u of [-1.44,1.44])beam(a+u,4.68,51.33,.169,.45,.60,metal);
      for(let k=0;k<5;k++)beam(a,4.923,51.06+.123*k,3.5,.075,.105,oak);
      for(let k=0;k<3;k++)beam(a,5.034+k*.126,51.627,3.5,.098,.074,bronze);
    }
    const east=lettering('인문대학  ↑','중도터널'),west=lettering('자연과학대학  ↑','중도터널');
    for(const a of [37.34,97.66]){
      for(const s of [-1,1])beam(a,8.079,40.96+s*1.88,.055,.69,.05,metal);
      beam(a,7.59,40.96,.148,.793,4.86,metal);
      panel(a-.079,7.59,40.96,4.827,.755,east,Math.PI/2);
      panel(a+.079,7.59,40.96,4.827,.755,west,-Math.PI/2);
    }
    root.computeWorldMatrix(true);
    return root;
  }

  // Keep a shoulder-height sightline on both levels of the library arcade.
  // Only the eye moves. Walking direction, zoom preference and avatar stay intact.
  function createCamera(lib) {
    const {origin, u, v, base, levels} = lib;
    const local = ([x,z]) => [(x-origin[0])*u[0]+(z-origin[1])*u[1],
                             (x-origin[0])*v[0]+(z-origin[1])*v[1]];
    const boxes = [];
    function box(a,d,b,e,lo,hi,rail=false) {
      // Leave room for the near plane and the centre of the character.
      boxes.push({x0:a-.19, z0:d-.19, x1:b+.19, z1:e+.19, lo:lo-.17, hi:hi+(rail ? .08 : .17),rail});
    }
    const bounds = q => {
      const p = q.p.map(local), a = p.map(t=>t[0]), d = p.map(t=>t[1]);
      return [Math.min(...a),Math.min(...d),Math.max(...a),Math.max(...d)];
    };
    for (const s of lib.groundSolids) {
      if (/^cafe-library-edge-|^landing28-guard-3-/.test(s.id)) box(...bounds(s),s.lo,s.hi,true);
      if (/^cafe-library-(windows|column|plinth|bench|arcade)/.test(s.id)) box(...bounds(s),s.lo,s.hi);
    }
    for (const s of lib.volumes) {
      if (s.id==='main-column'||s.id==='stair26-landing-support') {
        const b=bounds(s);
        if (b[1]>16 && b[1]<56) box(...b,s.lo,s.hi);
      }
    }
    // Local bounds of the opening under the main library, including its fascia.
    const roof = levels.mainSoffit;
    box(18.02,20,114.3,54,roof-.08,levels.mainRoof);
    box(84.36,32.56,95.04,33.44,4.45,8.13); // library shop
    box(64.46,51.8,70.5,52.47,7.26,8.16);

    for (const a of [37.34,97.66]) box(a-.074,38.53,a+.074,43.39,7.193,8.43);
    for (const s of lib.surfaces) {
      if (s.sources?.includes('right-third-2')) box(...bounds(s),s.lo-.3,s.hi);
      if (!['right-third-1','right-third-3','cafe-library-flight','cafe-library-upper-flight'].includes(s.id)) continue;
      const [a,d]=local(s.from), [b,e]=local(s.to), dx=(b-a)/s.steps, dz=(e-d)/s.steps;
      const rx=Math.abs(dz)>Math.abs(dx)?s.width/2:0, rz=rx?0:s.width/2;
      for (let i=0;i<s.steps;i++) {
        const x=a+dx*i, z=d+dz*i, y=s.lo+(s.hi-s.lo)*(i+1)/s.steps;
        const bottom=s.id==='cafe-library-upper-flight'?(i<3?floor:y-.235):
          (s.foundation29??y-.45-(s.hi-s.lo)/s.steps);
        box(Math.min(x,x+dx)-rx,Math.min(z,z+dz)-rz,Math.max(x,x+dx)+rx,Math.max(z,z+dz)+rz,bottom,y);
      }
    }
    // Protect the rail cap from crossing the face, even next to sloping glass.
    for (const s of lib.groundSolids) {
      const r=s.rail37;
      if (!r || !/^(cafe-library-rake-|flight-guard37-right-third-)/.test(s.id)) continue;
      const [a,d]=local(r.a), [b,e]=local(r.b);
      const n=Math.ceil(Math.hypot(b-a,e-d)/.5);
      for (let i=0;i<n;i++) {
        const x=a+(b-a)*i/n,z=d+(e-d)*i/n,xx=x+(b-a)/n,zz=z+(e-d)/n;
        const h=r.y0+(r.y1-r.y0)*(i+.5)/n;
        box(Math.min(x,xx),Math.min(z,zz),Math.max(x,xx),Math.max(z,zz),h,h+1.20,true);
      }
    }
    const clamp = (v,l,h)=>Math.max(l,Math.min(h,v));
    let prev=null;
    return function follow(player,focus,stock,yaw,pitch,zoom,dt) {
      const x=player.x-origin[0], z=player.z-origin[1], feet=player.y-base-.95;
      const a=x*u[0]+z*u[1], d=x*v[0]+z*v[1];
      if (a<0||a>126||d<16||d>64||feet<3.6||feet>13.2) {prev=null;return null;}
      const weight=clamp(Math.min(a/11,(d-16)/6,(64-d)/8,(13.2-feet)/3.4,(126-a)/10),0,1);
      if (!weight) {prev=null;return null;}
      const w=weight*weight*(3-2*weight);
      const sx=-Math.sin(yaw),sz=-Math.cos(yaw);
      const wanted=Math.atan2(sx*v[0]+sz*v[1],sx*u[0]+sz*u[1]);
      const level=clamp(focus.y-base-1.75,feet-.18,feet+.18);
      const aim=level+1.16, h=clamp(pitch,-.08,.60);
      const reach=Math.max(.25,Math.min(zoom,5.75+clamp((a-31)/4,0,1)*1.6)*Math.cos(h));
      const rise=clamp(Math.sin(h)*reach+1.03,1.0,3.1);
      const close=prev&&Math.hypot(a-prev.a,d-prev.d,feet-prev.feet)<2.4;
      // Intersect the entire sightline, not just the camera's final position.
      // The lower test protects the body from a rising flight, the upper one
      // protects the head from the ceiling, including under the second flight.
      function probe(angle) {
        const ca=Math.cos(angle),sd=Math.sin(angle);
        const da=1/(ca||1e-12),dd=1/(sd||1e-12);
        let len=reach, cap=feet+4.2;
        if (Math.max(a,a+ca*len)>17.8 && Math.min(a,a+ca*len)<114.6 && feet<roof-1.62) cap=Math.min(cap,roof-(feet>5.45 ? .28 : .72));
        if (a>11.55 && a<18.95 && d>42.3 && d<47.3 && feet<5.4) cap=Math.min(cap,feet+2.02);
        let floorSlope=0, railSlope=0;
        for (const b of boxes) {
          if (b.hi<feet+.46 || b.lo>cap) continue;
          const x0=(b.x0-a)*da,x1=(b.x1-a)*da,z0=(b.z0-d)*dd,z1=(b.z1-d)*dd;
          const enter=Math.max(0,Math.min(x0,x1),Math.min(z0,z1));
          const exit=Math.min(len,Math.max(x0,x1),Math.max(z0,z1));
          if (enter>exit) continue;
          const low=feet+(b.rail ? .82 : .46);
          if (b.hi<=low) continue;
          if (b.lo>feet+1.78) {
            if (cap>b.lo) cap=b.lo-.04;
            continue;
          }
          // Look down the flight when there is vertical room. Otherwise shorten
          // the arm. The eye must still be on the near side of a tall obstacle.
          if (b.hi>=cap || enter<.01) {
            len=Math.min(len,Math.max(0,enter-.05));
          } else {
            const grade=(b.hi-low)/enter;
            if (b.rail) railSlope=Math.max(railSlope,grade);
            else floorSlope=Math.max(floorSlope,grade);
          }
        }
        if (railSlope>0) len=Math.min(len,(cap-feet-.82)/railSlope);
        if (floorSlope>0) len=Math.min(len,(cap-feet-.46)/floorSlope);
        // Against a wall, rise above the shoulder instead of rejecting yaw.
        const space=clamp(1-len/2.65,0,1);
        const floorY=Math.min(cap,Math.max(feet+.46+floorSlope*len,feet+.82+railSlope*len,
          aim+space*(cap-aim)));
        return {angle,len,cap,floorY,y:Math.min(cap,Math.max(floorY,aim+rise*len/reach))};
      }
      // Preserve every degree of user input. Obstructions shorten the arm
      // immediately. Only its extension and height are eased, never yaw.
      const best=probe(wanted);
      // Pull in before intersecting anything, ease out when the view clears.
      const len=Math.max(.035,close ? Math.min(best.len,prev.len+(best.len-prev.len)*(1-Math.exp(-dt*10))) : best.len);
      const ca=Math.cos(best.angle),sd=Math.sin(best.angle);
      const lift=clamp(1-len/2.65,0,1);
      const headroom=Math.min(best.cap,Math.max(best.floorY,aim+lift*(best.cap-aim)));
      const eye=close?clamp(prev.eye+(best.y-prev.eye)*(1-Math.exp(-dt*14)),headroom,best.cap):best.y;
      prev={a,d,feet,len,eye};
      const target=focus.clone(), pos=stock.clone();
      const t=clamp((len-2.35)/2.1,0,1);
      // In tight corners centre the visible height by angle so that looking
      // over a rail doesn't crop the feet or ears of the nearest character.
      const bottom=Math.atan2(eye-feet,len), top=Math.atan2(eye-feet-1.88,len);
      const normal=aim-.15*(1-t)-Math.min(0,h)*len;
      const centre=eye-len*Math.tan((bottom+top)*.5);
      const look=normal+(centre-normal)*clamp((3.1-len)/1.24,0,1);
      const angle=Math.atan2(eye-look,len);
      const fov=Math.max(.9+.29*lift,2*Math.max(bottom-angle,angle-top)+.075);
      target.y+=(base+look-focus.y)*w;
      pos.x+=(player.x+len*(ca*u[0]+sd*v[0])-pos.x)*w;
      pos.z+=(player.z+len*(ca*u[1]+sd*v[1])-pos.z)*w;
      pos.y+=(base+eye-pos.y)*w;
      return {pos,target,fov:.9+(Math.min(1.46,fov)-.9)*w};
    };
  }

  scope.CafeLibrary145 = {prepare, install, createCamera};
})(window);
