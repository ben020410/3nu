/* 3NU tour · two-tone sightseeing coach with a lowered open gallery. Coordinates and seat pivots follow SHUTTLE_SPEC.
 * This mesh is original to the tour, independent of the regular route's model. */
(() => {
  'use strict';
  // SNU Blue on the skirt, with a lighter blue for the daylight body panels.
  const navy='#334355', lacquer='#23467b', lowerTrim='#162e55', porcelain='#fbfaf4', mist='#a8c5db', satin='#c1c6c5', graphite='#111b25', gasket='#09121b';
  const white='#fff9ed', cool='#e3e3d7', silver='#abb7bf', light='#fffdf0';
  const floor='#7b858b', cloth='#65778a';
  const api = {async create(B,scene) {
    const cast = CampusCast126;
    const [{createShuttleVisual},guideId] = await Promise.all([
      import('./shuttle-visuals100.js?v=119'),
      cast.prepare(['jaha-varsity']).then(()=> 'jaha-varsity',()=> 'jaha'),
      cast.prepare(['jaha','bori','dahong','ohu','galpi'])
    ]);
    if(scene.isDisposed)throw Error('Tour scene closed');
    const bus = createShuttleVisual(B,scene,{name:'campus-tour144'});
    const {root} = bus, own = [], actors = [];
    // Retain the normal kinematic anchors, never mutate the shared source meshes.
    for(const m of bus.renderMeshes)m.dispose(false,false);
    bus.renderMeshes.length=bus.wheels.length=bus.doors[0].length=bus.doors[1].length=0;
    const color = hex=>B.Color3.FromHexString(hex);
    const material = (name,alpha=1)=>{
      const m = new B.StandardMaterial('tour-'+name,scene);
      m.specularColor=new B.Color3(.055,.062,.072);m.alpha=alpha;
      m.backFaceCulling=false;m.twoSidedLighting=true;own.push(m);return m;
    };
    const solid=material('shell'), glazing=material('glazing',.7), signs=material('signs');
    glazing.specularColor=new B.Color3(.18,.22,.28);glazing.specularPower=48;
    const screen=material('upper-glass',.33);
    screen.specularColor=new B.Color3(.075,.087,.095);
    const cube = B.VertexData.CreateBox({size:1});
    function batch(mat){
      const positions=[],normals=[],colors=[],uvs=[],indices=[];
      const vertex=(x,y,z,nx,ny,nz,c,u=0,v=0)=>{
        positions.push(x,y,z);normals.push(nx,ny,nz);colors.push(c.r,c.g,c.b,1);uvs.push(u,v);
      };
      const box=(x,y,z,w,h,d,hex,angle=0)=>{
        const s=Math.sin(angle),co=Math.cos(angle),c=color(hex),base=positions.length/3;
        const p=cube.positions,n=cube.normals;
        for(let i=0;i<p.length;i+=3){
          vertex(x+p[i]*w,y+p[i+1]*h*co-p[i+2]*d*s,z+p[i+1]*h*s+p[i+2]*d*co,
              n[i],n[i+1]*co-n[i+2]*s,n[i+1]*s+n[i+2]*co,c);
        }
        for(const i of cube.indices)indices.push(base+i);
      };
      const face=(a,b,c,d,hex,uv=[0,0,1,1],top=hex)=>{
        const lo=color(hex),hi=hex===top?lo:color(top),base=positions.length/3;
        const n=B.Vector3.Cross(B.Vector3.FromArray(d).subtract(B.Vector3.FromArray(a)),B.Vector3.FromArray(b).subtract(B.Vector3.FromArray(a))).normalize();
        const [l,h,r,k]=uv;
        for(const [p,u,v,t] of [[a,l,h,lo],[b,r,h,lo],[c,r,k,hi],[d,l,k,hi]])vertex(...p,n.x,n.y,n.z,t,u,v);
        indices.push(base,base+1,base+2,base,base+2,base+3);
      };
      function finish(parent=root,part='fixed'){
        const data=new B.VertexData();Object.assign(data,{positions,normals,colors,uvs,indices});
        const m=new B.Mesh(mat.name+'-'+part,scene);data.applyToMesh(m);m.material=mat;m.parent=parent;
        m.isPickable=false;m.checkCollisions=false;m.metadata={part,renderRole99:'actor',tour144:true};
        bus.renderMeshes.push(m);return m;
      }
      return {box,face,finish};
    }
    const body=batch(solid),pane=batch(glazing),scenery=batch(screen),print=batch(signs),{box}=body;
    const T=Math.PI/2;
    // A loft from rocker to roof. Rounded corners sweep into the windscreen,
    // leaving the right door apertures open all the way down to the sill.
    const contour=([y,w,d,r],end)=>{
      const p=[];
      for(let i=0;i<=5;i++){const a=i*T/5;p.push([-w+r-r*Math.cos(a),y,end*(d-r+r*Math.sin(a))]);}
      for(let i=0;i<=5;i++){const a=i*T/5;p.push([w-r+r*Math.sin(a),y,end*(d-r+r*Math.cos(a))]);}
      return p;
    };
    // Carry the white panels around the corners without splitting the windshield.
    const sill=.535, stripeTop=.586, shoulder=1.47;
    const band=(lo,hi,tone,side=true,wind=false)=>{
      for(const s of [-1,1]){
        const a=contour(lo,s),b=contour(hi,s);
        const seam=wind?contour(lo.map((v,i)=>v+(hi[i]-v)*(shoulder-lo[0])/(hi[0]-lo[0])),s):null;
        for(let i=0;i<a.length-1;i++){
          if(wind&&i===5){
            pane.face(a[i],a[i+1],b[i+1],b[i],'#081422',undefined,'#465c70');
            continue;
          }
          if(seam)body.face(a[i],a[i+1],seam[i+1],seam[i],lacquer);
          const bottom=seam||a;
          body.face(bottom[i],bottom[i+1],b[i+1],b[i],tone);
        }
        if(side)body.face([s*lo[1],lo[0],lo[2]-lo[3]],[s*lo[1],lo[0],lo[3]-lo[2]],
          [s*hi[1],hi[0],hi[3]-hi[2]],[s*hi[1],hi[0],hi[2]-hi[3]],tone);
      }
    };
    const lid=(profile,tone,stair=false)=>{
      const [y,w,d,r]=profile;
      const span=(a,b,u,v)=>body.face([a,y,u],[b,y,u],[b,y,v],[a,y,v],tone);
      if(stair){
        span(-w,.142,-d+r,d-r);span(1.104,w,-d+r,d-r);
        span(.142,1.104,-d+r,-4.134);span(.142,1.104,-1.686,d-r);
      }else span(-w,w,-d+r,d-r);
      for(const s of [-1,1]){
        const p=contour(profile,s),o=[0,y,s*(d-r)];
        for(let i=0;i<11;i++)body.face(p[i],p[i+1],o,o,tone);
      }
    };
    const keels=[[.335,1.151,5.125,.255],[.392,1.223,5.218,.348],[.515,1.25,5.248,.378],
      [sill,1.25,5.2484,.3784],[stripeTop,1.25,5.25,.38],[1.069,1.25,5.25,.38],[1.18,1.25,5.24,.37],[1.36,1.25,5.237,.367],
      [2.511,1.25,5.13,.26],[2.851,1.25,5.10,.23],[2.902,1.25,5.095,.225],
      [3.036,1.249,5.084,.214],[3.069,1.241,5.071,.212],[3.108,1.237,5.065,.21]];
    const tones=[gasket,lowerTrim,lowerTrim,lowerTrim,lacquer,lacquer,lacquer,porcelain,graphite,porcelain,porcelain,porcelain,graphite];
    for(let i=0;i<tones.length;i++)band(keels[i],keels[i+1],tones[i],i<2,i===7);
    lid(keels[0],gasket);
    lid([.641,1.21,5.175,.312],floor);lid([2.967,1.244,5.087,.225],cool,true);
    // The deck sits in the former equipment well. The 4.20 m stone crossbeam
    // by the engineering plaza limits the crown of the glass to 3.98 m.
    lid([3.018,1.225,5.064,.225],'#9f8061',true);
    for(let i=-3;i<=3;i++){
      if(i<=0)box(i*.284,3.023,0,.276,.012,9.43,'#c49c73');
      else{
        box(i*.284,3.023,1.515,.276,.012,6.4,'#c49c73');
        box(i*.284,3.023,-4.425,.276,.012,.58,'#c49c73');
      }
    }
    for(const s of [-1,1]){
      box(.62*s,2.937,0,.175,.055,9.48,silver);
      box(.62*s,2.901,0,.116,.022,9.43,light);
      box(1.073*s,2.808,-.05,.231,.22,9.76,cool);
      box(1.065*s,2.686,-.05,.225,.024,9.74,silver);
    }
    // Both wheel openings are cut into the side skin. No tires painted on top.
    const wall=(s,a,b,lo,hi,depth,tone,target=body,top=tone)=>{
      const x=s*depth;
      target.face([x,lo,a],[x,lo,b],[x,hi,b],[x,hi,a],tone,undefined,top);
    };
    const wheelSpan=[[-3.15,.57],[3.25,.57]];
    function panel(s,a,b,base){
      const trim=(u,v)=>{
        if(v-u<.001)return;
        wall(s,u,v,.515,sill,1.25,base);
        wall(s,u,v,sill,stripeTop,1.25,lowerTrim);
        wall(s,u,v,stripeTop,1.449,1.25,base);
      };
      let prev=a;
      for(const [z,r] of wheelSpan){
        if(z-r<a-.001||z+r>b+.001)continue;
        trim(prev,z-r);prev=z+r;
        for(let i=0;i<14;i++){
          const at=(j,q)=>[1.25*s,.491+Math.sin(j*Math.PI/14)*q,z-Math.cos(j*Math.PI/14)*q];
          const A=at(i,r),B=at(i+1,r),C=at(i,r-.062),D=at(i+1,r-.062);
          body.face(A,B,[B[0],1.449,B[2]],[A[0],1.449,A[2]],base);
          body.face(C,D,B,A,graphite);
          body.face(C,D,[1.008*s,D[1],D[2]],[1.008*s,C[1],C[2]],gasket);
        }
        box(s*1.086,.816,z,.193,.433,1.147,'#596e87');
        box(s*1.086,1.052,z,.21,.042,1.145,silver);
      }
      trim(prev,b);
      wall(s,a,b,1.449,1.495,1.25,graphite);
      wall(s,a,b,1.495,2.475,1.245,'#0b1927',pane,'#425b6f');
      wall(s,a,b,2.475,2.511,1.25,graphite);
      box(1.188*s,1.04,(a+b)*.5,.057,.82,b-a,'#cedae1');
      box(1.188*s,1.455,(a+b)*.5,.105,.101,b-a,graphite);
    }
    for(const s of [-1,1]){
      const cuts=s===1?[[-4.87,-1.3],[0,3.82]]:[[-4.87,4.87]];
      for(const [a,b] of cuts){
        panel(s,a,b,lacquer);
        for(const p of [a+.055,b-.055,...[-3.58,-2.17,-.72,.805,3.107].filter(v=>v>a+.24&&v<b-.24)]){
          box(1.218*s,1.986,p,.065,.99,.06,graphite);
        }
      }
      // One narrow white line along the waist, ending at the sign housings.
      wall(s,-4.87,4.87,2.511,2.556,1.25,graphite);
      wall(s,-4.87,4.87,2.556,2.56,1.25,porcelain);
      wall(s,-4.87,4.87,2.56,2.615,1.25,mist);
      wall(s,-4.87,4.87,2.615,3.068,1.25,porcelain);
      wall(s,-4.87,4.87,3.068,3.109,1.242,graphite);
      wall(s,-4.87,-3.628,1.445,shoulder,1.253,lacquer);
      wall(s,-4.87,-3.628,shoulder,2.556,1.253,porcelain);
      for(let k=0;k<6;k++)box(1.254*s,0.723+k*.05,-4.239,.012,.02,.73,lowerTrim);
      box(s*1.255,.865,3.75,.024,.052,.127,'#f1a35a');
      box(s*1.255,.866,-3.849,.024,.062,.127,'#f1a35a');
    }
    // Keep the 4.20 m beam clear at both ends of the open saloon.
    const profile=z=>{
      const f=Math.min(1,Math.max(0,(Math.abs(z)-2.66)/1.85));
      return 3.787+.108*f*f*(3-2*f);
    };
    const hoop=(x,y,z,xx,yy,zz,r,tone)=>{
      const a=new B.Vector3(x,y,z),b=new B.Vector3(xx,yy,zz),dir=b.subtract(a).normalize();
      const side=B.Vector3.Cross(dir,Math.abs(dir.y)>.93?B.Axis.X:B.Axis.Y).normalize().scale(r);
      const up=B.Vector3.Cross(dir,side);
      const ring=(v,i)=>v.add(side.scale(Math.cos(i*Math.PI/3))).add(up.scale(Math.sin(i*Math.PI/3))).asArray();
      for(let i=0;i<6;i++)body.face(ring(a,i),ring(a,i+1),ring(b,i+1),ring(b,i),tone);
    };
    // Keep each side of the open deck independent of the body. On a
    // shoulder shot, only the side between the lens and rider can occlude it.
    const rail=batch(solid),glassSide=batch(screen),rightRail=batch(solid),rightGlass=batch(screen);
    for(const s of [-1,1]){
      const trim=s<0?rail:rightRail,windowSide=s<0?glassSide:rightGlass;
      // A single dipped rail and a rounded, raked windshield frame the open gallery.
      const side=(v,h=0)=>[s*(1.223-h*.135),profile(v)+h,v];
      const foot=v=>[s*1.237,3.108,v+Math.sign(v)*.134*Math.max(0,(Math.abs(v)-3.864)/.857)];
      const p=[-4.721,-3.59,-2.17,-.72,.805,2.334,3.864,4.721];
      for(let i=1;i<p.length;i++){
        const u=p[i-1],v=p[i];
        if(i>1)trim.box(s*1.231,(profile(u)+3.107)*.5,u,.04,profile(u)-3.107,.044,graphite);
        const count=Math.abs(u)>2||Math.abs(v)>2?8:1;
        for(let k=0;k<count;k++){
          const a=u+(v-u)*k/count,b=u+(v-u)*(k+1)/count;
          windowSide.face(foot(a),foot(b),side(b,-.042),side(a,-.042),'#172b3c',undefined,'#5a7788');
          trim.face(side(a,-.042),side(b,-.042),side(b),side(a),graphite);
          trim.face(side(a),side(b),side(b,.066),side(a,.066),lacquer);
          trim.face(side(a,.066),side(b,.066),[s*1.194,profile(b)+.088,b],[s*1.194,profile(a)+.088,a],lacquer);
          trim.face([s*1.194,profile(a)+.088,a],[s*1.194,profile(b)+.088,b],[s*1.168,profile(b)+.088,b],[s*1.168,profile(a)+.088,a],lacquer);
        }
      }
      const bottom=contour(keels.at(-1),s),end=contour([3.895,1.223,4.998,.277],s);
      const brow=contour([3.961,1.214,4.973,.274],s);
      const crown=contour([3.983,1.194,4.947,.272],s);
      for(let j=0;j<11;j++){
        const glass=j===5;
        (glass?scenery:body).face(bottom[j],bottom[j+1],end[j+1],end[j],glass?'#102131':lacquer,undefined,glass?'#4d6779':lacquer);
        body.face(end[j],end[j+1],brow[j+1],brow[j],lacquer);
        body.face(brow[j],brow[j+1],crown[j+1],crown[j],lacquer);
        const lip=4.664;
        body.face(crown[j],crown[j+1],[crown[j+1][0],3.983,s*lip],[crown[j][0],3.983,s*lip],lacquer);
      }
      // Raked quarter pillars use the same vertices as the glass so the
      // seal meets the dipped rail on both sides without a triangular seam.
      for(const end of [-1,1]){
        const seal=(z,h)=>[s*1.241,h,z*end];
        trim.face(seal(4.784,3.107),seal(4.859,3.107),seal(4.722,3.896),seal(4.652,3.896),graphite);
      }
      const edge=(k,y)=>[k*(y===3.108?1.027:.946),y,s*(y===3.108?5.067:5.001)];
      for(const k of [-1,1]){
        const inset=(y)=>{const x=edge(k,y);x[0]-=k*.045;return x};
        body.face(edge(k,3.108),inset(3.108),inset(3.895),edge(k,3.895),graphite);
      }

      for(const z of [3.85,2.62,1.39,.16,-1.07,-2.30,-3.53]){
        if(s>0&&z< -1.3)continue;
        const x=s*.687;
        box(x,3.106,z,.576,.152,.448,navy);
        box(x,3.197,z,.726,.095,.588,cloth);
        box(x,3.398,z-.29,.725,.438,.103,navy,-.117);
        box(x,3.402,z-.237,.676,.421,.081,cloth,-.117);
        box(x,3.57,z-.303,.619,.095,.149,'#c6aa85',-.117);
        box(x,3.55,z-.383,.429,.054,.01,white,-.117);
        box(x-.36*s,3.314,z-.065,.036,.032,.398,satin);
      }
    }
    // The stair occupies the former rear starboard seat bays. Leave an
    // opening in both the deck and the lower ceiling, with a landing aft.
    for(let j=0;j<12;j++){
      const y=.641+.199*j,z=-1.686-.204*j;
      box(.623,y+.096,z-.103,.925,.199,.207,navy);
      box(.623,y+.193,z-.102,.92,.022,.211,'#af835c');
      box(.623,y+.198,z-.006,.92,.012,.014,satin);
    }
    for(const x of [.15,1.09]){
      for(const z of [-4.126,-1.697])hoop(x,3.01,z,x,3.61,z,.022,satin);
      hoop(x,3.61,-4.126,x,3.61,-1.697,.024,satin);
      hoop(x,3.047,-4.126,x,.671,-1.697,.048,graphite);
      hoop(x,3.56,-4.126,x,1.29,-1.697,.023,satin);
    }
    hoop(.15,3.61,-1.697,1.09,3.61,-1.697,.024,satin);
    // Narrow posts and flush, shaded glass on two sets of powered doors.
    for(const [i,start,end] of [[0,3.82,4.87],[1,-1.3,0]]){
      const mid=(start+end)/2,w=(end-start)/2;
      box(1.078,.56,mid,.368,.138,w*2,cool);
      box(1.215,.64,mid,.07,.02,w*2,'#eef7fc');
      for(const side of [-1,1]){
        const z=mid+side*w/2,frame=batch(solid),window=batch(glazing);
        frame.box(1.242,2.537,z,.055,.064,w,graphite);
        frame.box(1.25,2.479,z,.026,.055,w,graphite);
        frame.box(1.242,.688,z,.051,.298,w,graphite);
        frame.box(1.247,1.463,z,.039,.041,w,graphite);
        for(const edge of [-1,1])frame.box(1.24,1.67,z+edge*(w/2-.022),.055,1.67,.047,gasket);
        wall(1,z-w/2+.02,z+w/2-.02,.835,2.466,1.245,gasket,window,'#344e61');
        const part='door:'+i+':'+side;
        bus.doors[i].push(frame.finish(root,part),window.finish(root,part));
      }
    }
    // The narrow front entrance is next to a rounded nose. Both panels
    // telescope towards the rear instead of sliding past the windscreen.
    const movePanels=bus.setDoorOpen;
    bus.setDoorOpen=(value,index)=>{
      movePanels(value,index);if(index===1)return;
      const a=bus.doorOpen[0];
      for(const m of bus.doors[0]){
        const leading=m.metadata.part.endsWith(':1');
        m.position.x=(leading ? .219 : .141)*Math.min(1,a*5);
        m.position.z=-(leading ? 1.06 : .535)*a;
      }
    };
    // A static soft contact gradient sits on the same pitched frame as both
    // axles. One transparent draw covers the chassis and all four tire patches.
    function contact(){
      const shade=material('contact'),data=new B.VertexData(),n=32;
      shade.disableLighting=true;shade.emissiveColor=color('#101927');
      shade.transparencyMode=B.Material.MATERIAL_ALPHABLEND;
      shade.disableDepthWrite=true;
      const positions=[],colors=[],indices=[],normals=[];
      const spot=(x,z,w,d,exponent,stops)=>{
        const base=positions.length/3,signPow=a=>Math.sign(a)*Math.pow(Math.abs(a),exponent);
        for(let k=0;k<stops.length;k++)for(let i=0;i<n;i++){
          const t=i*2*Math.PI/n,[scale,alpha]=stops[k];
          positions.push(x+w*scale*signPow(Math.cos(t)),.046,z+d*scale*signPow(Math.sin(t)));
          colors.push(1,1,1,alpha);normals.push(0,1,0);
          const b=base+k*n,j=b+i,l=b+(i+1)%n;
          if(k)indices.push(j-n,l-n,j,l-n,l,j);
        }
      };
      spot(0,0,1.64,5.53,.255,[[0,.52],[.61,.45],[.78,.29],[.89,.115],[1,0]]);
      for(const p of bus.wheelPivots)spot(p.position.x,p.position.z,.35,.56,1,[[0,.75],[.425,.53],[.68,.18],[1,0]]);
      Object.assign(data,{positions,colors,indices,normals});
      const shadow=new B.Mesh('tour-contact',scene);data.applyToMesh(shadow);shadow.material=shade;
      shadow.parent=root;shadow.hasVertexAlpha=true;shadow.isPickable=shadow.checkCollisions=false;
      shadow.metadata={part:'contact',renderRole99:'actor',tour144:true};bus.renderMeshes.push(shadow);
    }
    contact();
    // Wheel rims, inset hubs and seven sockets rotate together with each axle.
    for(const pivot of bus.wheelPivots){
      const s=Math.sign(pivot.position.x),q=batch(solid);
      const ring=(x,r,u,v,tone,n=24,dy=0,dz=0)=>{
        const pt=(d,r,i)=>[s*d,dy+r*Math.sin(i*Math.PI*2/n),dz+r*Math.cos(i*Math.PI*2/n)];
        for(let i=0;i<n;i++)q.face(pt(x,r,i),pt(x,r,i+1),pt(u,v,i+1),pt(u,v,i),tone);
      };
      ring(-.162,.455,-.148,.49,'#252e39');ring(-.148,.49,.039,.49,'#202934');
      ring(.039,.49,.089,.455,'#283341');ring(.089,.455,.095,.326,'#192432');
      ring(.095,.326,.113,.315,silver);ring(.113,.315,.109,.29,white);
      ring(.109,.29,.093,.263,'#778c9c');ring(.093,.263,.108,.115,cool);
      ring(.108,.115,.125,.092,silver,16);ring(.125,.092,.125,0,graphite,16);
      ring(-.162,.455,-.162,0,graphite,16);
      for(let j=0;j<7;j++)ring(.106,.036,.106,0,'#566c82',6,.207*Math.sin(j*Math.PI*2/7),.207*Math.cos(j*Math.PI*2/7));
      bus.wheels.push(q.finish(pivot,'wheel:'+s+':'+pivot.position.z));
    }
    // Short, level lamps follow the nose around its rounded corner.
    function nose(x1,x2,y1,y2,z,hex){
      body.face([x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z],hex);
    }
    // Build each rounded lens in the shell batch. The u coordinate is
    // distance along the face, continuing round the 0.38 m corner.
    function lens(side,end,u,y,w,h,r,depth,tone){
      const at=(x,v)=>{
        const a=Math.max(0,x-.87)/.38;
        return [side*(Math.min(.87,x)+(.38+depth)*Math.sin(a)),v,
          end*(4.87+(.38+depth)*Math.cos(a))];
      };
      const left=u-w/2,right=u+w/2;
      const spans=[left,left+.293*r,left+r,right-r,right-.293*r,right];
      for(const cut of [.87,.936,1.002])if(cut>left+r&&cut<right-r)spans.push(cut);
      spans.sort((a,b)=>a-b);
      const half=x=>h*.5-r+Math.sqrt(Math.max(0,r*r-Math.max(0,r-Math.min(x-left,right-x))**2));
      for(let i=1;i<spans.length;i++){
        const a=spans[i-1],b=spans[i],ha=half(a),hb=half(b);
        body.face(at(a,y-ha),at(b,y-hb),at(b,y+hb),at(a,y+ha),tone);
      }
    }
    for(const s of [-1,1]){
      lens(s,1,.838,.956,.434,.134,.046,.010,'#162e4c');
      lens(s,1,.838,.957,.373,.070,.030,.017,'#f4f5e9');
      // Mirror cameras on swept arms, with a painted housing and dark lenses.
      hoop(s*1.211,2.479,4.85,s*1.439,2.456,4.96,.044,graphite);
      box(1.429*s,2.323,4.958,.123,.289,.19,graphite,.11);
      box(1.428*s,2.332,4.855,.098,.237,.022,silver,.11);
      // Two standalone tail lamps leave the central badge clear.
      lens(s,-1,.789,.956,.146,.384,.052,.010,'#162d47');
      lens(s,-1,.789,.998,.083,.217,.032,.016,'#df4953');
      lens(s,-1,.789,.836,.078,.036,.012,.016,'#dbe3e7');
    }
    nose(-.882,.882,1.22,1.363,5.249,graphite);
    nose(-.568,.568,.518,.674,5.254,graphite);
    nose(-.234,.234,.543,.654,5.26,'#e5ac4d');
    for(const s of [-1,1]){
      nose(-.88,.88,2.484,2.868,s*5.135,graphite);
      nose(-.88,.88,2.865,3.11,s*5.105,porcelain);
    }
    box(0,1.283,4.971,2.107,.211,.44,'#485e73');
    box(-.57,1.424,4.637,.463,.067,.285,graphite,.26);
    // The aisle stays clear in the guide and passenger cameras.
    function seat(x,z){
      box(x,.803,z,.15,.316,.327,'#53677b');
      box(x,.955,z,.732,.093,.655,'#c3d1dc');
      box(x,1.022,z,.725,.101,.666,cloth);
      box(x,1.312,z-.342,.738,.611,.116,navy,-.114);
      box(x,1.302,z-.264,.647,.535,.098,cloth,-.114);
      box(x,1.569,z-.376,.632,.174,.144,'#cfaa76',-.114);
      box(x,1.559,z-.462,.422,.067,.04,'#244758',-.114);
      box(x,1.573,z-.482,.294,.033,.014,silver,-.114);
      box(x-Math.sign(x)*.369,1.178,z-.107,.06,.059,.438,graphite);
    }
    for(const a of bus.seatAnchors){
      if(a.position.x>0&&a.position.z< -1.3)continue;
      seat(a.position.x,a.position.z);
    }
    seat(-.648,4.234);
    for(const s of [-1,1]){
      box(s*.914,2.609,-.09,.036,.036,9.19,silver);
      for(const z of [-4.422,-1.397,1.057,3.534])box(s*.914,2.78,z,.035,.338,.035,silver);
      for(const z of [-3.06,-1.889,-.35,.74,3.028]){
        box(s*.914,2.522,z,.029,.179,.044,navy);
        box(s*.914,2.307,z,.034,.032,.164,cloth);
        for(const f of [-1,1])box(s*.914,2.382,z+f*.048,.031,.157,.024,cloth,-f*.42);
      }
    }
    box(-.218,1.076,3.875,.042,.851,.042,silver);
    box(-.606,1.486,3.875,.815,.042,.043,silver);
    box(-.993,1.076,3.875,.042,.851,.042,silver);
    // All markings share one small local atlas. The logo is the existing 3NU wordmark.
    const atlas=new B.DynamicTexture('tour-lettering144',{width:1024,height:512},scene,true);
    own.push(atlas);
    const ctx=atlas.getContext(),logo=new Image();logo.src='assets/title105/logo.webp';
    try{await logo.decode();}catch{}
    const uv=(x,y,w,h)=>[(x+1)/1024,1-(y+h-1)/512,(x+w-1)/1024,1-(y+1)/512];
    function brand(x,tone){
      ctx.save();ctx.beginPath();ctx.rect(x,0,512,168);ctx.clip();if(logo.naturalWidth){
        ctx.drawImage(logo,x+6,6,498,154);ctx.globalCompositeOperation='source-in';
        ctx.fillStyle=tone;ctx.fillRect(x,0,512,168);
      }else{ctx.fillStyle=tone;ctx.font='900 164px Arial';ctx.fillText('3NU',x+29,142);}
      ctx.restore();return uv(x,0,512,168);
    }
    const wordmark=brand(0,porcelain);
    function caption(y,h,text,pt,tone){
      ctx.fillStyle=tone;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='800 '+pt+'px "Helvetica Neue", Arial, sans-serif';ctx.fillText(text,512,y+h*.508,979);
      return uv(0,y,1024,h);
    }
    const upper=caption(333,174,'CAMPUS TOUR',100,white);
    atlas.update(true);atlas.hasAlpha=true;signs.useAlphaFromDiffuseTexture=true;
    signs.transparencyMode=B.Material.MATERIAL_ALPHATEST;signs.diffuseTexture=atlas;
    signs.emissiveColor=new B.Color3(.115,.115,.115);
    function label(x,y,z,w,h,a,tex){
      const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2;
      print.face([x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz],'#ffffff',tex);
    }
    // Keep the front clear between the lights.
    label(0,.94,-5.259,.678,.222,0,wordmark);
    for(const s of [-1,1]){
      label(0,2.671,s*5.148,1.764,.293,s>0?Math.PI:0,upper);
      // Centre the mark on the uninterrupted panel, clear of the sliding doors.
      label(1.257*s,.99,s>0?1.34:.05,1.05,.343,s>0?-T:T,wordmark);
    }
    bus.leftRail=[rail.finish(root,'view-rail'),glassSide.finish(root,'view-glass')];
    bus.rightRail=[rightRail.finish(root,'right-rail'),rightGlass.finish(root,'right-glass')];
    body.finish();pane.finish();scenery.finish();print.finish();
    function castMember(id,x,y,z,angle,scale,post){
      const group=new B.TransformNode('tour-'+id,scene);group.parent=root;group.position.set(x,y,z);
      group.rotation.y=angle;group.scaling.setAll(scale);
      const actor=cast.model(B,scene,id,group);actors.push(actor);actor.pose('',0,post);
      bus.renderMeshes.push(actor.mesh);return actor;
    }
    const guide=castMember(guideId,.195,.656,3.393,Math.PI+.047,1.01,'');
    castMember('galpi',-.65,1.038,4.242,0,.92,'seat');
    const rider=castMember('bori',-.65,1.038,.574,-.43,.908,'seat');
    castMember('dahong',.65,1.038,.55,.613,.932,'seat');
    castMember('ohu',-.65,1.038,-3.45,-.546,.919,'seat');
    const leadCat=castMember('dahong',-.687,3.24,3.979,0,.584,'seat');
    bus.frontPassenger=leadCat;
    castMember('bori',.687,3.24,1.545,.53,.576,'seat');
    castMember('ohu',-.687,3.24,-.934,-.61,.596,'seat');
    castMember('galpi',-.687,3.24,-3.384,.18,.562,'seat');
    // The opening borrows these exact seat occupants, then returns them to this cabin.
    bus.gateCast={guide,passengers:[actors[4],rider,leadCat],active:false};
    // At panorama distances the cabin is only a few pixels wide. Keep the
    // chassis, moving doors and branding, but stop submitting the cast.
    const inv=B.Matrix.Identity(),localEye=B.Vector3.Zero();
    let clock=0,frame=0,detailed=true;
    const tick=scene.onBeforeRenderObservable.add(()=>{
      if(!root.isEnabled()||document.hidden)return;
      const cam=scene.activeCamera;
      if(cam){
        const eye=cam.parent?cam.globalPosition:cam.position;
        const d2=B.Vector3.DistanceSquared(eye,root.position);
        if(d2<38){
          root.getWorldMatrix().invertToRef(inv);B.Vector3.TransformCoordinatesToRef(eye,inv,localEye);
          const inside=Math.abs(localEye.x)<1.29&&Math.abs(localEye.z)<5.23&&localEye.y<4.18;
          glazing.alpha=inside ? .04 : .70;
          screen.alpha=inside ? .035 : .33;
        }else{glazing.alpha=.70;screen.alpha=.33;}
        const nearby=d2<(detailed?48*48:41*41);
        if(nearby!==detailed){
          detailed=nearby;
          for(const actor of actors)actor.mesh.setEnabled(detailed);
        }
      }
      if(!detailed||bus.gateCast.active)return;
      clock+=Math.min(100,scene.getEngine().getDeltaTime())*.001;
      if(clock<frame)return;
      frame=clock+.08;guide.pose('',clock,'','idle143');rider.pose('',clock+3,'seat','idle143');
    });
    root.onDisposeObservable.addOnce(()=>{
      scene.onBeforeRenderObservable.remove(tick);
      for(const actor of actors)actor.dispose();
      for(const res of own)res.dispose();
    });
    return bus;
  }};
  window.TourBus144=api;
})();
