/* General campus, off the narrated route. See the matching building's
 * officialPhoto in campus.json (Seoul National University campus map).
 * Proportions and unseen returns are estimates. No new traversable doors,
 * wall footprints, collision or image downloads. One indexed mesh per building. */
(() => {
  'use strict';
  function create(B,scene,world,data){
    if(scene._campusDetails144)return scene._campusDetails144;
    const meshes=[],cube=B.VertexData.CreateBox({size:1}),palette=new Map();
    const ivory='#e2e1d6',bone='#d2d2c7',ash='#a4b1b0',ink='#364e58',steel='#75898b',
          silver='#c0cecc',charcoal='#47585d',bronze='#a77448';
    const material=new B.StandardMaterial('campus-details144',scene);
    material.specularColor=new B.Color3(.055,.06,.058);
    const at=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    const byId=new Map(data.buildings.map(b=>[b.id,b]));
    function detail(id,paint){
      const b=byId.get(id);
      if(!b||!Number.isFinite(b.siteDatum)||!b.p?.length)return;
      const positions=[],normals=[],indices=[],colors=[];
      // Keep a right-handed tangent basis even when the footprint winds backwards.
      // All measures are in scene metres from the original façade and entry datum.
      function frame(p){
        const n=p.length,side=Math.sign(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%n][1]-z*p[(i+1)%n][0],0))||1;
        return p.map(([x,z],i)=>{
          const dx=p[(i+1)%n][0]-x,dz=p[(i+1)%n][1]-z,L=Math.hypot(dx,dz),a=dx/L,d=dz/L;
          function box(u,out,y,w,depth,h,hex,tilt=0){
            const cs=Math.cos(tilt),sn=Math.sin(tilt),start=positions.length/3,q=cube.positions,nm=cube.normals;
            if(!palette.has(hex))palette.set(hex,B.Color3.FromHexString(hex));
            const c=palette.get(hex);
            for(let j=0;j<q.length;j+=3){
              const s=u+cs*w*q[j]-sn*h*q[j+1],t=-side*out+depth*q[j+2];
              positions.push(x+s*a-t*d,b.siteDatum+y+sn*w*q[j]+cs*h*q[j+1],z+s*d+t*a);
              const ns=cs*nm[j]-sn*nm[j+1];
              normals.push(a*ns-d*nm[j+2],sn*nm[j]+cs*nm[j+1],d*ns+a*nm[j+2]);
              colors.push(c.r,c.g,c.b,1);
            }
            for(const j of cube.indices)indices.push(start+j);
          }
          return {L,box,x,z,a,d,side};
        });
      }
      paint(frame(b.p),b.p,frame,b);
      if(!positions.length)return;
      const m=new B.Mesh('campus-details-'+id,scene),vd=new B.VertexData();
      Object.assign(vd,{positions,normals,colors,indices});vd.applyToMesh(m);
      m.material=material;m.isPickable=false;
      m.metadata={buildingId:id,labelSurfaceId49:id,campusDetails144:true};
      m.freezeWorldMatrix();meshes.push(m);
    }
    // The open coping is a characteristic feature of the older brick wings.
    // Span only long elevations. Posts sit on the lip, not in mid-air.
    function parapet(faces,top,span,pitch,depth){
      for(const i of span){
        const {L,box}=faces[i],n=Math.max(1,Math.round((L-.46)/pitch));
        const e=faces[i],prev=(i+faces.length-1)%faces.length,next=(i+1)%faces.length;
        function miter(k){
          if(!span.includes(k))return 0;
          const o=faces[k],denom=1+e.a*o.a+e.d*o.d;
          return Math.max(-1.35,Math.min(1.35,e.side*(e.a*o.d-e.d*o.a)/Math.max(.25,denom)));
        }
        const near=miter(prev),far=miter(next),run=depth-.24;
        box(L/2+(near+far)*depth/4,depth*.48,top-.08,L+(far-near)*depth/2+.13,depth+.11,.31,ivory);
        box(L/2+(near+far)*(depth-.065)/2,depth-.065,top+.075,L+(far-near)*(depth-.065)+.09,.13,.07,ash);
        box(L/2+(near+far)*run/2,run,top+.73,L+(far-near)*run+.18,.33,.23,bone);
        for(let j=0;j<=n;j++){
          if(j===n&&span.includes(next))continue;
          const u=near*run+.07+(L+(far-near)*run-.14)*j/n;
          box(u,run,top+.36,.25,.32,.60,ivory);
          if(j===0&&near<-.33)box(u,run,top-.065,.48,.52,.30,ivory);
        }
      }
    }
    // 7, 11, 24, 25. Slotted concrete upstands and deep projecting eaves.
    // 7 shares the north-west wall with a neighbour. Leave the party wall alone.
    detail('238937021',f=>parapet(f,12.05,[3,4,7,8],4.85,1.51));
    detail('146155734',f=>parapet(f,15.65,[1,2,3,4],5.1,1.66));
    detail('161957772',f=>parapet(f,15.65,[0,1,2,3,4,5,6,7],5.85,1.52));
    detail('238937635',f=>parapet(f,16,[0,1,2,3,4,5,6,7],4.95,1.65));
    // 140. The sheltered walk links the two already modelled doors on the
    // south-east wall. The blue-grey raised return is only on the short end.
    detail('386889980',f=>{
      const {L,box}=f[3],u=L*.498,width=L*.94;
      box(u,1.49,3.57,width,3.12,.25,'#c7cccc');
      box(u,3.04,3.58,width+.10,.16,.39,steel);
      box(u,3.135,3.75,width+.08,.04,.07,silver);
      box(u,1.52,3.414,width-.24,2.9,.075,'#8d9c9d');
      for(let j=0;j<=12;j++)box(u+(width-.32)*(j/12-.5),1.52,3.33,.105,2.94,.105,ash);
      for(const t of [.2685,.721]){
        box(L*t,.14,2.81,2.58,.29,.35,ink);
        for(const s of [-1,1])box(L*t+1.115*s,.107,1.32,.097,.19,2.60,silver);
      }
      const start=u-width/2;
      for(let j=0;j<6;j++){
        const x=start+.54+j*1.05,h=.42+.28*Math.sin((j+.5)*Math.PI/6);
        box(x,2.96,3.76+h*.5,1.046,.087,h,'#89abb6');
        box(x,2.96,3.76+h,1.054,.145,.073,ash);
      }
      box(u,.6,11.87,L+.03,1.35,.77,ivory);
      box(u,.68,11.42,L,1.22,.14,charcoal);
      box(u,.35,7.6,L,.78,.13,ash);
      for(const side of [.014,.982])box(L*side,.34,7.65,.68,.74,7.87,bone);
    });
    // 86. Re-use the existing seven-fin module at the end of the glazed plinth.
    detail('439687813',f=>{
      const side=f[2],end=f[3],{L,box}=end,w=L*.72;
      for(let j=0;j<7;j++){
        const x=L*.5+(j-3)*w/7;
        box(x,.78,12.18,.32,1.21,10.12,'#c58c4d');
        box(x,1.398,12.18,.33,.09,10.12,bronze);
        box(x,.76,17.71,.19,1.79,.26,charcoal);
      }
      box(L*.5,.59,17.56,w+1.14,1.65,.39,ivory);
      for(const {L,box} of [side,end]){
        box(L*.5,.5,6.47,L+.34,1.17,.57,'#d8c9ae');
        box(L*.5,.48,6.12,L+.23,1.12,.15,'#726354');
        box(L*.5,.28,3.26,L,.69,.105,silver);
      }
      // Canopy over the glazed corner only. Its supporting edges fold back to
      // the building above head height, leaving the approach unobstructed.
      const span=15.6,u=side.L-span/2;
      side.box(u,1.71,3.54,span,3.55,.29,ivory);
      side.box(u,3.49,3.56,span,.18,.46,'#cec0a9');
      for(let j=0;j<8;j++)side.box(u+(j-3.5)*2.12,1.8,3.32,.105,3.22,.13,silver);
      for(let j=0;j<=8;j++)side.box(u+(j-4)*1.82,.28,4.85,.094,.52,2.5,silver);
      for(const x of [u-span*.49,u+span*.49]){
        side.box(x,1.77,3.41,.17,3.61,.36,ivory);
        side.box(x,.13,1.69,.24,.43,3.43,ivory);
      }
    });
    // 38. The inset lobby has its own footprint, scaled about the *vertex*
    // mean exactly as in engineering-cluster.js. Columns and the aisle stay clear.
    detail('93549089',(faces,p,frame)=>{
      const c=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);
      const inner=frame(p.map(q=>at(c,q,.78)));
      for(const i of [0,1,2,3,4]){
        const {L,box}=faces[i],n=Math.round(L/4.2);
        box(L*.5,.195,7.61,L,.53,.32,silver);
        for(let j=0;j<n;j++){
          box((j+.055)*L/n,.225,17.23,.125,.43,19.13,'#9cb7c1');
          box((j+.055)*L/n,.46,17.23,.066,.064,19.12,'#557782');
        }
        for(const floor of [7.5,12.4,17.3,22.2]){
          box(L/2,.22,floor+.61,L-.03,.28,.92,'#436e87');
          box(L/2,.36,floor+1.04,L,.16,.12,silver);
          box(L/2,.293,floor+3.14,L,.174,.093,'#84a6ad');
        }
        const g=inner[i],m=Math.max(2,Math.round(g.L/2.32));
        for(let j=0;j<=m;j++)g.box(g.L*j/m,.094,3.76,.087,.20,7.45,'#adc2c5');
        for(const y of [.28,2.97,4.17,6.75])g.box(g.L/2,.106,y,g.L,.207,.116,ash);
        g.box(g.L/2,.038,3.57,g.L-.12,.067,1.03,'#527b8d');
      }
    });
    // 21. Keep the canopy aligned with the verified entry node, even where
    // the wall polyline splits exactly at its centre.
    detail('167598052',(f,p,frame,b)=>{
      const entry=b.officialProfile?.entrances129?.find(d=>String(d.node)==='4332551622');
      if(!entry)return;
      const [x,z]=entry.p,[nx,nz]=entry.out;
      const bearing=frame([[x-nz,z+nx],[x+nz,z-nx],[x+nz-nx,z-nx-nz]])[0];
      const box=(u,o,y,w,d,h,k)=>bearing.box(1+u,o,y,w,d,h,k);
      const floor=world.terrain(x+nx*.85,z+nz*.85)-b.siteDatum;
      box(0,1.13,floor+2.96,6.6,2.45,.43,ivory);
      box(0,2.31,floor+2.95,6.62,.20,.63,bone);
      for(let j=-5;j<=5;j++)box(.57*j,1.22,floor+2.718,.22,1.96,.065,'#817668');
      for(const side of [-1,1])box(1.32*side,.08,floor+1.32,.20,.26,2.62,bone);
      box(0,.108,floor+2.56,2.74,.23,.21,charcoal);
    });
    // 58. The white overhang sits at the approach end of the red-brick wing.
    // No precise exterior-door centre is recorded. Keep the arcade open below.
    detail('185936759',f=>{
      const {box,L}=f[10],width=L/3+.47;
      box(width/2,1.51,3.42,width,3.12,.34,ivory);
      box(width/2,3.06,3.42,width,.136,.4,bone);
      box(width/2,1.56,3.22,width-.23,2.89,.07,'#93887b');
      for(let j=0;j<8;j++)box(.58+j*(width-1.16)/7,1.5,3.15,.10,2.97,.1,'#c6b6a0');
      // Use wall returns in the three blind strips between the paired windows.
      for(const x of [.54,L/6,L/3-.36]){
        box(x,.125,1.61,.49,.53,3.22,ivory);
        box(x,1.4,3.145,.46,2.8,.28,ivory);
        box(x,.13,.19,.51,.54,.38,ash);
      }
    });
    // 203. Two tall glazed bays at the short end, retaining the original
    // six rows of windows. Spandrels span just the opaque intervals between.
    detail('439696422',f=>{
      for(const i of [2,3]){
        const {L,box}=f[i],u=L/2,w=L-.89;
        box(u,1.04,25.37,L+.07,2.44,.26,'#c8b492');
        box(u,.96,25.18,L-.22,2.08,.14,'#9b7051');
        for(let j=0;j<9;j++)box(u+(j-4)*(L-.7)/8,1.09,25.04,.13,2.24,.18,steel);
        for(const y of [4.5,8.5,12.5,16.5,20.5]){
          const lower=y===4.5?2.9:y-1.10;
          box(u,.253,(lower+y+1.05)/2,w,.214,y+1.05-lower,'#63858e');
          box(u,.49,y-.09,w,.18,.17,silver);
        }
        for(let j=0;j<=4;j++)box(u+(j-2)*w/4,.29,12.56,.146,.56,24.85,'#b9cdcf');
        box(u,.296,24.25,w,.17,1.69,'#789aa7');
        box(u,.33,24.8,w,.14,.12,silver);
        // The narrow brick spine distinguishes the two glazed flights.
        const spine=i===2?L-.305:.305;
        box(spine,.37,12.51,.596,.77,25.02,'#bc825c');
        for(let j=0;j<6;j++)box(u,.5,(j===0?0:4.5+(j-1)*4)+2.59,w,.14,.078,ash);
      }
    });
    // 101. Follow the actual inset of the two brick slabs in Facades58,
    // not the wider podium. Roof grille, thin cheeks and band above the plinth.
    detail('231168241',(f,p,frame)=>{
      const axis=(t,u)=>at(at(p[0],p[1],t),at(p[7],p[5],t),u);
      const wing=frame([axis(0,.025),axis(.88,.025),axis(.88,.89),axis(0,.89)]);
      for(const i of [0,1,2,3]){
        const {L,box}=wing[i],n=Math.max(1,Math.round(L/3.25));
        box(L/2,.17,20.45,L+.25,.52,.28,charcoal);
        box(L/2,.03,20.83,L+.15,.27,.55,'#526266');
        box(L/2,.08,21.19,L+.28,.52,.16,bone);
        for(let j=0;j<n;j++){
          box((j+.12)*L/n,.105,12.47,.21,.33,15.46,'#926e53');
          box((j+.12)*L/n,.095,20.84,.113,.33,.61,steel);
        }
      }
      for(const {L,box} of f)box(.5*L,.38,4.36,L,.86,.31,'#c0a584');
    });
    // 132. Fine red transoms across the existing glazing and a lower
    // shadow line at each sill, tied into the existing red corner piers.
    detail('430040359',f=>{
      for(const {L,box} of f){
        for(const y of [0,4.5,8.5,12.5,16.5]){
          box(.5*L,.215,y+1.57,L-.13,.13,.105,'#844f46');
          box(.5*L,.147,y+1.005,L-.12,.31,.105,'#565350');
        }
      }
    });
    // 12. Pale vertical blades follow the polygonal turn of the existing
    // lecture rooms. Leave its entire open storey clear below the fascia.
    detail('238936704',f=>{
      for(const i of [0,2,9,10,11,12,13,14,15]){
        const {L,box:raw}=f[i],n=Math.max(2,Math.round(L/3.4));
        const box=(u,d,h,...rest)=>raw(u,d,h+1.22,...rest);
        box(L/2,.29,15.88,L+.34,1.32,.28,ivory);
        box(L/2,.26,12.69,L+.27,.83,.25,bone);
        box(L/2,.25,9.61,L+.29,.6,.25,silver);
        for(let k=0;k<n;k++){
          box((k+.5)*L/n,.21,14.15,.062,.13,1.29,steel);
          box((k+.5)*L/n,.21,11.25,.062,.13,2.42,steel);
          box(k*L/n,.57,12.75,.245,.81,6.37,ivory);
        }
        for(let k=0;k<n*2;k++)box((k+.5)*L/n/2,.006,4.93,.065,.11,1.14,silver);
      }
    });
    // 33. The glazed stair bay separates a short trio from the longer
    // classroom run; use the existing grid and roof plane for all edges.
    detail('347804717',f=>{
      parapet(f,15.69,[7,0,1],5.35,1.41);
      const {box,L}=f[7],bay=L/Math.round(L/5.9),u=L-3.5*bay;
      box(u,.54,7.88,bay-.29,.18,15.31,'#416369');
      for(const s of [-1,1])box(u+s*(bay/2-.08),.48,7.86,.34,.59,15.59,ivory);
      for(let i=0;i<3;i++)box(u+(i-1)*1.19,.647,7.88,.087,.092,15.32,'#b5d0cc');
      for(let i=1;i<8;i++)box(u,.66,i*1.956,bay-.34,.11,i%2?.09:.25,i%2?ash:silver);
    });
    // 76: the complete lobby is now built once in storefront-west147,
    // on the elevation facing the main stair, on both mobile and desktop.
    // 44-1. Continuous shades and slim outriggers above the three ribbons.
    // Segments 3 and 4 share a tangent but have separate window modules.
    detail('347806722',f=>{
      for(const i of [1,3,4]){
        const {box,L}=f[i],n=Math.round(L/3.44);
        for(const y of [3.57,7.18,10.97]){
          box(L/2,.54,y,L,1.32,.105,ash);
          box(L/2,1.21,y+.09,L,.085,.21,ivory);
          for(let j=0;j<n;j++){
            const u=(j+.5)*L/n;
            box(u,.62,y-.102,.082,1.27,.118,steel);
            box(u,1.024,y+.19,.074,.079,.45,steel);
          }
          box(L/2,1.024,y+.4,L,.062,.059,bone);
        }
        box(L/2,.23,12.23,L,.62,.24,'#749891');
      }
    });
    // 85. The two faces of the low glazed link have their own floor pitch.
    detail('238937965',f=>{
      const H=22.85*.55;
      for(const i of [14,2]){
        const {box,L}=f[i],n=Math.round(L/2.9);
        box(L/2,.18,H/2,L-.17,.17,H-.34,'#396674');
        for(let k=0;k<=n*2;k++)box(k*L/n/2,.31,H/2,.071,.132,H-.37,k%2?ink:charcoal);
        for(let j=0;j<3;j++){
          const y=(j+1)*H/3;
          box(L/2,.32,y-.55,L-.09,.155,.78,'#2f525d');
          box(L/2,.42,y-.18,L,.205,.117,steel);
          box(L/2,.38,y-2.41,L,.091,.09,ink);
        }
        box(L/2,.28,H+.098,L+.07,.63,.236,bone);
      }
    });
    // 138. The meeting of the short wings in the court facing the pitch
    // is the stone stair core. Keep the ground and the registered door free.
    detail('436516336',f=>{
      const {L,box}=f[6],u=L*.5;
      box(u,.14,8.63,L-.05,.34,17.24,'#b9b4a5');
      box(u,.25,10.32,3.16,.69,16.79,'#b6af9d');
      box(u,.29,18.68,3.27,.89,.19,'#c8c1b0');
      box(u,.79,9.87,1.73,.55,13.97,'#305967');
      for(const s of [-1,1]){
        box(u+s*.83,.89,9.87,.091,.51,14.04,ink);
        for(const y of [2.29,6.43,10.44,14.51]){
          box(u+s*L*.33,.33,y,1.41,.115,.98,'#324f58');
          box(u+s*L*.33,.41,y,.061,.092,1,steel);
        }
      }
      for(let j=0;j<=11;j++)box(u,1.08,2.91+1.269*j,1.76,.1,.07,charcoal);
      box(u,1.091,9.87,.069,.135,13.97,steel);
      box(u,.42,2.77,3.52,1.39,.19,ink);
      box(u,.29,1.35,3.16,.69,2.7,'#9e988b');
      box(u,.31,.22,3.26,.79,.44,'#837e72');
      // Dark vents on the paired window jambs of the flanking wings.
      for(const i of [5,7]){
        const {box,L}=f[i],n=Math.round(L/3.8),pitch=L/n;
        for(const y of [1.975,6.475,10.475,14.475]){
          for(let j=0;j<n;j++)box((j+.279)*pitch,.175,y,.37,.16,1.84,'#304952');
        }
      }
    });
    // 13. Brick classroom façades start 6.65 m above the precinct datum.
    // Both long sides and the short return had independent pier and window
    // counts. Use each run of structural piers as the reference for the pairs.
    detail('251646340',f=>{
      const offset=6.651;
      parapet(f,offset+15.7,[0,1,2,3,4,5,6,7],5.05,1.55);
      for(const i of [2,6,7]){
        const {box,L}=f[i],n=Math.round(L/9.2),step=L/n;
        for(let j=0;j<=n;j++)box(step*j,.386,offset+9.45,.4,.385,11.63,bone);
        for(let r=1;r<=3;r++){
          const y=offset+r*3.7;
          box(L/2,.361,y+.14,L+.04,.54,.28,ivory);
          for(let j=0;j<n;j++){
            const c=(j+.5)*step;
            box(c,.136,y+1.9,step-.42,.087,2.14,'#564d48');
            for(const side of [-1,1]){
              const x=c+side*step*.229;
              box(x,.206,y+1.91,step*.357,.114,1.76,'#46626d');
              box(x,.299,y+1.91,.073,.082,1.8,ash);
              box(x,.265,y+1,step*.361,.256,.094,silver);
            }
          }
        }
      }
    });
    // 10. Recessed classroom ribbons, deep white reveals and a lighter
    // projecting eave. Keep the side entrance and its clear passage intact.
    detail('180954536',f=>{
      const {box,L}=f[0],n=Math.round(L/5.4),bay=L/n;
      box(L/2,.63,15.58,L+.66,1.92,.27,ivory);
      box(L/2,1.55,15.76,L+.7,.13,.135,silver);
      for(const y of [4.2,7.8,11.4]){
        box(L/2,.45,y-.20,L+.27,1.10,.4,ivory);
        for(let j=0;j<n;j++){
          const u=(j+.5)*bay;
          box(u,.094,y+.43,bay-.32,.22,.83,'#755649');
          box(u,.082,y+2.94,bay-.32,.21,.98,'#67524d');
          box(u,.25,y+.855,bay-.34,.54,.092,ash);
          box(u,.19,y+1.652,.069,.2,1.48,bone);
        }
      }
      for(let j=0;j<=n;j++){
        const h=j%2?3.6:11.4;
        box(j*bay,.655,4.12+h/2,.303,j%2?1.08:.79,h,ivory);
      }
    });
    // 120. Official map record 133, archived as official-photos/133.png.
    // Keep the blank service wall along the road. Only profile the existing
    // blue verge, eave shadow, concrete plinth and shallow render joints.
    detail('439704950',f=>{
      const top=4.85+.13,rise=Math.min(1.65,f[1].L*.21);
      const blue='#426982',shadow='#2c4656';
      for(const i of [0,1,2,3]){
        const {box,L}=f[i];
        box(L/2,.032,.227,L+.118,.118,.53,'#a7ada7');
        box(L/2,.047,.083,L+.12,.122,.19,'#818e8b');
        box(L/2,.058,.503,L+.13,.129,.045,'#b6bdb8');
        if(i%2){
          const pitch=Math.atan2(rise,L/2),run=L/2+.48;
          for(const dir of [-1,1]){
            box(L/2+dir*run/2,.053,top+rise-run*rise/L-.085,run/Math.cos(pitch)+.078,.274,.286,blue,-dir*pitch);
          }
          continue;
        }
        box(L/2,.17,top-.211,L+.352,.555,.114,shadow);
        box(L/2,.409,top-.116,L+.374,.193,.226,blue);
        box(L/2,.44,top+.002,L+.384,.19,.036,'#60839a');
        const bays=Math.round(L/3.2);
        for(let j=1;j<bays;j++)box(j*L/bays,.013,2.596,.025,.036,4.14,'#bbc0b7');
        for(const y of [1.92,3.33])box(L/2,.009,y,L,.031,.022,'#c5c7ba');
        for(const u of [.048,L-.048])box(u,.043,2.596,.116,.117,4.14,'#cbcfc4');
      }
    });
    const res=scene.metadata?.residency123;
    if(res){
      let revision=-1;
      const sync=()=>{
        const next=res.geometryRevision();if(next===revision)return;revision=next;
        for(const m of meshes)m.isVisible=res.isBuildingReady(m.metadata.buildingId);
      };
      sync();scene.onBeforeRenderObservable.add(sync);
    }
    return scene._campusDetails144={meshes,stats:{buildings:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)}};
  }
  window.CampusDetails144={create};
})();
