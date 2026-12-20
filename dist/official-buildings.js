/* Per-building photo schedules. Unseen elevations and dimensions remain marked estimates. */
function buildOfficialBuilding(B,scene,b,height){
 if(b.officialProfile.style==='barrel')return buildBarrelBuilding(B,scene,b,height);
 const s=b.officialProfile,V=(x,y,z)=>new B.Vector3(x,y,z),center=b.center,datum=b.siteDatum??height(...center),base=b.foundationDatum46??(Math.min(...b.p.map(p=>height(...p)))-.7),top=datum+s.height,groups={};b.base=base;b.top=top+(s.roof27?.rise||0);
 const survey=Facades130.prepare(b);
 const material=(name,color)=>{const m=new B.StandardMaterial('official-'+b.id+'-'+name,scene);m.diffuseColor=B.Color3.FromHexString(color);if(name==='glass')m.backFaceCulling=false;m.specularColor=name==='glass'?new B.Color3(.25,.3,.3):B.Color3.Black();return m;};const mats={wall:material('wall',s.wall),frame:material('frame','#d6d5c8'),glass:material('glass',s.style==='glass'?'#62878b':'#566f70'),roof:material('roof','#969c91'),dark:material('dark','#57615b')};

 if(survey)Facades130.materials(B,scene,survey,mats);
 if(s.finish66){for(const m of Object.values(mats))m.metadata={facade53:true};const colors=b.id==='167660634'?['#d5d4c8','#ced3ce','#547c7f']:b.id==='167606938'?['#d6d6cd','#dedfd6','#577178']:b.id==='179742149'?['#c9a180','#e1dfd2','#3f6269']:b.id==='439703618'?['#d3d1c4','#bac6c1','#54777a']:['#bd9272','#d9ddd4','#587a80'];for(const [i,k]of['wall','frame','glass'].entries())mats[k].diffuseColor=B.Color3.FromHexString(colors[i]);
 if(['439703618','167660634','167606938'].includes(b.id)){const tex=new B.DynamicTexture('stone66-'+b.id,{width:256,height:256},scene,true),ct=tex.getContext();ct.fillStyle=colors[0];ct.fillRect(0,0,256,256);ct.strokeStyle='rgba(80,83,78,.16)';ct.lineWidth=.8;for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64)ct.strokeRect(x+.5,y+.5,63,63);tex.update();mats.wall.diffuseTexture=tex;mats.wall.diffuseColor=B.Color3.White();}
 }
 if(s.finish67){for(const m of Object.values(mats))m.metadata={facade53:true};mats.wall.diffuseColor=B.Color3.FromHexString('#dddcd3');mats.glass.diffuseColor=B.Color3.FromHexString('#53777d');mats.frame.diffuseColor=B.Color3.FromHexString('#c4ccc8');}
 if(s.finish68){for(const m of Object.values(mats))m.metadata={facade53:true};mats.glass.diffuseColor=B.Color3.FromHexString('#5e7c80');mats.frame.diffuseColor=B.Color3.FromHexString(b.id==='320669392'?'#647378':'#d1d5ca');mats.dark.diffuseColor=B.Color3.FromHexString(b.id==='320669392'?'#b49a68':'#668e89');}
 if(s.finish69){for(const m of Object.values(mats))m.metadata={facade53:true};const brick=['436516327','436516337','435330210'].includes(b.id),color=({'436516338':'#d7d4c5','436516327':'#a76e57','436516336':'#cbd0c9','436516337':'#a26a56','435330210':'#b37b58'})[b.id];mats.wall.diffuseColor=B.Color3.FromHexString(color);mats.frame.diffuseColor=B.Color3.FromHexString(b.id==='436516337'?'#cdb8ac':b.id==='436516327'?'#dddacf':'#aab7b4');mats.glass.diffuseColor=B.Color3.FromHexString(b.id==='436516338'?'#465c60':'#54767d');mats.dark.diffuseColor=B.Color3.FromHexString('#747f7b');
 const tex=new B.DynamicTexture('masonry69-'+b.id,{width:512,height:256},scene,true),ct=tex.getContext();ct.fillStyle=color;ct.fillRect(0,0,512,256);ct.strokeStyle=brick?'rgba(235,218,197,.22)':'rgba(80,88,85,.18)';ct.lineWidth=.7;const dy=brick?8:64,dx=brick?24:64;for(let row=0,y=0;y<256;row++,y+=dy)for(let x=brick&&row%2?-dx/2:0;x<512;x+=dx)ct.strokeRect(x+.4,y+.4,dx-.8,dy-.8);tex.update();mats.wall.diffuseTexture=tex;mats.wall.diffuseColor=B.Color3.White();
 }
 if(s.finish70){for(const m of Object.values(mats))m.metadata={facade53:true};const brick=b.id==='430040354',color=brick?'#b77a55':b.id==='430040359'?'#d8d2bf':'#d4d9d3';mats.wall.diffuseColor=B.Color3.FromHexString(color);mats.frame.diffuseColor=B.Color3.FromHexString('#bdc8c5');mats.glass.diffuseColor=B.Color3.FromHexString(b.id==='430040359'?'#447478':'#4e7074');mats.dark.diffuseColor=B.Color3.FromHexString('#aa5e55');
 const tex=new B.DynamicTexture('finish70-'+b.id,{width:512,height:256},scene,true),ct=tex.getContext();ct.fillStyle=color;ct.fillRect(0,0,512,256);ct.strokeStyle=brick?'rgba(235,218,197,.22)':'rgba(80,88,85,.16)';ct.lineWidth=.7;const dy=brick?8:64,dx=brick?24:64;for(let row=0,y=0;y<256;row++,y+=dy)for(let x=brick&&row%2?-dx/2:0;x<512;x+=dx)ct.strokeRect(x+.4,y+.4,dx-.8,dy-.8);tex.update();mats.wall.diffuseTexture=tex;mats.wall.diffuseColor=B.Color3.White();
 }
 function box(k,x,y,z,w,h,d,angle=0){if(h<=0)return;const v=k==='glass'?{positions:[-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],indices:[0,1,2,0,2,3],normals:[0,0,1,0,0,1,0,0,1,0,0,1]}:B.VertexData.CreateBox({width:w,height:h,depth:d}),m=B.Matrix.RotationY(angle).multiply(B.Matrix.Translation(x,y,z)),g=groups[k]||(groups[k]={p:[],i:[],n:[]}),off=g.p.length/3;for(let i=0;i<v.positions.length;i+=3){const q=B.Vector3.TransformCoordinates(V(...v.positions.slice(i,i+3)),m),n=B.Vector3.TransformNormal(V(...v.normals.slice(i,i+3)),m);g.p.push(...q.asArray());g.n.push(...n.asArray());}g.i.push(...v.indices.map(i=>i+off));}
 const shape=b.p.map(p=>V(p[0],0,p[1]));const body=B.MeshBuilder.ExtrudePolygon('building-'+b.id,{shape,holes:(b.holes||[]).map(h=>h.map(p=>V(p[0],0,p[1]))),depth:top-(s.lowerGlassHeight?datum+s.lowerGlassHeight:base),sideOrientation:B.Mesh.DOUBLESIDE},scene,earcut);body.position.y=top;body.material=mats.wall;if((s.finish70&&b.id==='430040354')||(s.finish69&&['436516327','436516337','435330210'].includes(b.id))){const pp=body.getVerticesData(B.VertexBuffer.PositionKind),nn=body.getVerticesData(B.VertexBuffer.NormalKind),uv=[];for(let i=0;i<pp.length;i+=3)uv.push((Math.abs(nn[i])>.5?pp[i+2]:pp[i])/5,pp[i+1]/5);body.setVerticesData(B.VertexBuffer.UVKind,uv);}Tunnel80.cut(B,body,b.id);body.freezeWorldMatrix();if(s.lowerGlassHeight){const core=b.p.map(p=>V(center[0]+(p[0]-center[0])*.90,0,center[1]+(p[1]-center[1])*.90)),lower=B.MeshBuilder.ExtrudePolygon('building-'+b.id+'-recessed-base',{shape:core,depth:datum+s.lowerGlassHeight-base,sideOrientation:B.Mesh.DOUBLESIDE},scene,earcut);lower.position.y=datum+s.lowerGlassHeight;lower.material=mats.glass;lower.freezeWorldMatrix();}
 // Source nodes were matched to the exterior and a nearby walking route offline.
 const doors=(s.entrances129||[]).flatMap(entry=>{
  const [x,z]=entry.p,[nx,nz]=entry.out;
  const y=height(x+nx*.85,z+nz*.85);
  return Number.isFinite(y)&&Math.abs(y-datum)<1.05?[{x,z,nx,nz,y}]:[];
 });
 const area=b.p.reduce((a,p,i)=>a+p[0]*b.p[(i+1)%b.p.length][1]-b.p[(i+1)%b.p.length][0]*p[1],0),sign=area>0?1:-1;
 const replaced149=Exteriors149.build(B,scene,b,datum,s.height) || Exteriors150.build(B,scene,b,datum,s.height);
 for(let e=0;e<b.p.length;e++){
 if(replaced149?.has(e))continue;
 const a=b.p[e],d=b.p[(e+1)%b.p.length],dx=d[0]-a[0],dz=d[1]-a[1],len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);if(len<2)continue;const position=(t,o)=>[a[0]+dx*t+sign*dz/len*o,a[1]+dz*t-sign*dx/len*o];const bar=(k,t,y,w,h,depth,offset=.08)=>{const [x,z]=position(t,offset);box(k,x,y+h/2,z,w,h,depth,angle)};
 // The glazed wall sits inside the footprint recess between the brick wings.
 // Nominal panel dimensions are visual only and do not introduce an entrance.
 if(e===s.recessGlazingEdge){
  let floor=datum;
  for(let row=0;row<s.rows;row++){
   const panelHeight=s.floorHeights[row]-.48;
   bar('glass',.5,floor+.16,len-.22,panelHeight,.12);
   bar('frame',.5,floor+.15,.08,panelHeight,.16,.15);
   bar('dark',.5,floor+panelHeight+.14,len-.17,.11,.19,.15);
   floor+=s.floorHeights[row];
  }
  continue;
 }
 if(survey&&Facades130.face(survey,{b,s,e,a,d,len,datum,top,bar,position,doors}))continue;
 const count=Math.max(1,Math.round(len/s.windowSpacing)),bay=len/count,side=len<12,blank=len<(s.shortBlankMax||0);if(blank){bar('frame',.5,datum,len,.3,.3);bar('frame',.5,top-.1,len,.3,s.eaveDepth||.8);continue;}
 for(let row=0;row<s.rows;row++){if(s.lowerGlassHeight&&s.floorHeights.slice(0,row).reduce((a,v)=>a+v,0)<s.lowerGlassHeight)continue;const floor=datum+s.floorHeights.slice(0,row).reduce((a,v)=>a+v,0),fh=s.floorHeights[row];let wh=s.style==='glass'?fh-.15:s.style==='deep'?1.7:s.style==='sparse'?1.2:1.85,sill=s.style==='glass'?.1:1.05;wh=s.windowHeight??wh;sill=s.windowSill??sill;if(s.finish70&&b.id==='439704946'&&(a[1]+d[1])/2<-459){wh=1.1;sill=1.6;}const crown=s.crownGlass&&row===s.rows-1;if(crown){wh=fh-.35;sill=.15;}
 for(let j=0;j<count;j++){if(s.style==='sparse'&&(side||j%3!==1))continue;const slit67=s.finish67&&s.height>10&&sign*dz/len>.65&&len>15&&floor>=datum+7.2;if(slit67&&j%4!==1)continue;const t=(j+.5)/count,centerX=a[0]+t*dx,centerZ=a[1]+t*dz; if(row===0&&doors.some(q=>Math.hypot(q.x-centerX,q.z-centerZ)<bay*.5+.90))continue;const ww=bay*(s.windowRatio??({frame:.8,band:.92,punched:.58,glass:.94,deep:.43,sparse:.32,fins:.65,balcony:.86,shed:.7}[s.style]||.6));bar('glass',t,floor+sill,slit67?.42:crown?bay*.96:ww,wh,.12,s.style==='staggered'?.12+(j+row)%2*.22:.08);if(s.finish70&&b.id==='424949442'&&len>30)bar('frame',t,floor+sill+wh+.07,ww+.22,.10,.66,.28);if(s.style==='staggered'){bar('frame',t-ww*.5/len,floor+sill,.12,wh,.34,.22+(j+row)%2*.22);bar('frame',t,floor+sill+wh,ww,.10,.38,.23);}if(['punched','deep','sparse'].includes(s.style)){bar('frame',t,floor+sill-.1,ww+.2,.1,.28,.15);bar('frame',t,floor+sill+wh,ww+.2,.1,.22,.15);for(const side of[-1,1])bar('frame',t+side*(ww/2+.05)/len,floor+sill,.1,wh,.28,.15);}if(!slit67&&(s.style==='glass'||s.style==='band'||s.style==='frame')){for(const delta of [-.2,.2])bar('frame',t+delta*ww/len,floor+sill,.055,wh,.19,.16);}if(s.style==='balcony'){bar('frame',t,floor+.3,ww,.18,1.2,.4);bar('dark',t,floor+1.15,ww,.08,.11,.98);}}
 if(['frame','band','glass','balcony'].includes(s.style))bar(s.finish69&&['436516337','435330210'].includes(b.id)?'wall':'frame',.5,floor+fh-.4,len,s.finish69?.18:.4,s.frameDepth??(s.style==='frame'?.65:.26),.22);
 if(s.finish69&&b.id==='436516337'){for(let j=1;j<count;j++)bar('frame',j/count,floor+sill,bay*.18,wh,.13,.12);}

 }
 if(s.style==='frame'||s.style==='fins'||s.style==='deep')for(let j=0;j<=count;j++)bar(s.style==='frame'?'frame':'wall',j/count,datum,.32,s.height,.5,.23);
 if(s.finish66&&['167606938','179742149'].includes(b.id)){for(let row=1;row<s.rows;row++){const yy=datum+s.floorHeights.slice(0,row).reduce((a,v)=>a+v,0);bar('frame',.5,yy-.18,len,.18,b.id==='167606938'?.65:.32,.16);}}
 if(s.finish70&&b.id==='430040359'){
  // Segmented edges 0/1 and 3/4 are straight runs, not extra corners.
  if([0,2,3,5].includes(e))bar('dark',.23/len,datum,.46,s.height-.12,.46,.19);
  if(e===0||e===1)bar('dark',.5,datum,.39,s.height-.12,.4,.18);
 }
 if(s.finish68&&len>14&&sign*dz/len>.6){for(let row=1;row<=s.rows;row++){const yy=datum+s.floorHeights.slice(0,row).reduce((a,v)=>a+v,0);for(let j=0;j<4;j++)bar(b.id==='320669392'?'dark':'frame',.5,yy-.85+j*.18,len,.075,.8,.38);}if(b.id==='347806722')bar('dark',.5,top-.07,len,.14,1.05,.32);}
 bar('frame',.5,top-.1,len+.4,.25,(s.eaveDepth||.8)*2,.2);bar('roof',.5,top+.15,len,.3,.22,0);
 }
 for(const door of doors){
  const {x,z,nx,nz,y}=door,angle=Math.atan2(nx,nz);
  // A closed exterior door at the existing walk height, sharing the building's materials.
  const part=(mat,side,up,width,high,depth,out)=>box(mat,x+nz*side+nx*out,y+up+high/2,z-nx*side+nz*out,width,high,depth,angle);
  part('frame',0,0,1.78,2.48,.12,.085);
  for(const side of [-.405,.405])part('glass',side,.12,.74,1.97,.02,.153);
  part('glass',0,2.17,1.58,.20,.02,.153);
  part('frame',.12,.92,.05,.34,.095,.184);
 }
 const specialRoof=survey&&Facades130.roof(B,scene,b,top,mats,survey);
 const roof=specialRoof||B.MeshBuilder.CreatePolygon('roof-'+b.id,{shape,holes:(b.holes||[]).map(h=>h.map(p=>V(p[0],0,p[1]))),sideOrientation:B.Mesh.DOUBLESIDE},scene,earcut);roof.position.y=top+.13;if(!specialRoof)roof.material=mats.roof;if(s.roof27){const old=roof.getVerticesData(B.VertexBuffer.PositionKind),ix=roof.getIndices(),pts=[],ind=[],xs=b.p.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs),ridge=(x,z)=>{let d=Infinity;for(let e=0;e<b.p.length;e++){const a=b.p[e],q=b.p[(e+1)%b.p.length],dx=q[0]-a[0],dz=q[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));}return s.roof27.rise*Math.min(1,d/7);};function tri(a,c,d,depth){if(depth){const ac=a.map((v,i)=>(v+c[i])/2),cd=c.map((v,i)=>(v+d[i])/2),da=d.map((v,i)=>(v+a[i])/2);tri(a,ac,da,depth-1);tri(ac,c,cd,depth-1);tri(da,cd,d,depth-1);tri(ac,cd,da,depth-1);return;}const off=pts.length/3;for(const p of [a,c,d])pts.push(p[0],p[1]+ridge(p[0],p[2]),p[2]);ind.push(off,off+1,off+2);}for(let i=0;i<ix.length;i+=3)tri(old.slice(ix[i]*3,ix[i]*3+3),old.slice(ix[i+1]*3,ix[i+1]*3+3),old.slice(ix[i+2]*3,ix[i+2]*3+3),3);const norm=[];B.VertexData.ComputeNormals(pts,ind,norm);const vd=new B.VertexData();vd.positions=pts;vd.indices=ind;vd.normals=norm;vd.applyToMesh(roof);mats.roof.diffuseColor=B.Color3.FromHexString('#7e898e');}roof.freezeWorldMatrix();
 for(const [k,g]of Object.entries(groups)){const m=new B.Mesh('building-'+b.id+'-detail-'+k,scene),v=new B.VertexData();v.positions=g.p;v.indices=g.i;v.normals=g.n;v.applyToMesh(m);m.material=mats[k];if(s.finish70)m.metadata={buildingId:b.id,labelSurfaceId49:b.id,exterior70:true};if(s.finish69)m.metadata={buildingId:b.id,labelSurfaceId49:b.id,exterior69:true};if(s.finish68)m.metadata={buildingId:b.id,labelSurfaceId49:b.id,exterior68:true};if(s.finish67)m.metadata={buildingId:b.id.split('-part')[0],labelSurfaceId49:b.id.split('-part')[0],exterior67:true};if(s.finish66)m.metadata={buildingId:b.id,labelSurfaceId49:b.id,exterior66:true};Tunnel80.cut(B,m,b.id);m.freezeWorldMatrix();if(k==='glass'||k==='frame')m.addLODLevel(500,null);}
 Tunnel80.build(B,scene,b,height);
 b.heightRecord={groundDatum:datum,structureHeight:specialRoof?b.top-datum:s.height+(s.roof27?.rise||0),roofElevation:b.top,source:s.source,uncertainty:s.heightStatus};
}
function buildBarrelBuilding(B,scene,b,height){
 const s=b.officialProfile,datum=height(...b.center),base=Math.min(...b.p.map(p=>height(...p)))-.6,[cx,cz,ux,uz,zm,width]=s.roofFrame;
 const level=(x,z)=>datum+6.5+12*Math.sqrt(Math.max(0,1-Math.pow((-(x-cx)*uz+(z-cz)*ux-zm)/(width/2),2)));
 const mat=(n,c)=>{const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.specularColor=new B.Color3(.22,.24,.23);m.backFaceCulling=false;return m;},roofMat=mat('posco-metal','#afb7b2'),glassMat=mat('posco-glass','#709592');
 function mesh(name,p,ix,material){const m=new B.Mesh(name,scene),v=new B.VertexData(),norm=[];B.VertexData.ComputeNormals(p,ix,norm);v.positions=p;v.indices=ix;v.normals=norm;v.applyToMesh(m);m.material=material;m.freezeWorldMatrix();return m;}
 const roof=mesh('roof-'+b.id,s.roofVertices.map((v,i)=>i%3===1?v+datum:v),s.roofIndices,roofMat),smooth=[];for(let i=0;i<s.roofVertices.length;i+=3){const x=s.roofVertices[i],z=s.roofVertices[i+2],q=Math.max(-.9999,Math.min(.9999,(-(x-cx)*uz+(z-cz)*ux-zm)/(width/2))),slope=-24*q/(width*Math.sqrt(1-q*q)),normal=new B.Vector3(slope*uz,1,-slope*ux).normalize();smooth.push(...normal.asArray());}roof.setVerticesData(B.VertexBuffer.NormalKind,smooth);const pos=[],ix=[];
 for(let e=0;e<b.p.length;e++){const a=b.p[e],d=b.p[(e+1)%b.p.length],n=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/1.5);for(let j=0;j<n;j++){const t=j/n,u=(j+1)/n,x=a[0]+(d[0]-a[0])*t,z=a[1]+(d[1]-a[1])*t,xx=a[0]+(d[0]-a[0])*u,zz=a[1]+(d[1]-a[1])*u,k=pos.length/3;pos.push(x,base,z,xx,base,zz,xx,level(xx,zz),zz,x,level(x,z),z);ix.push(k,k+1,k+2,k,k+2,k+3);}}
 mesh('building-'+b.id,pos,ix,glassMat);b.base=base;b.top=datum+18.5;b.heightRecord={groundDatum:datum,structureHeight:18.5,roofElevation:b.top,source:s.source,uncertainty:s.heightStatus};
}
if(typeof module==='object')module.exports={buildOfficialBuilding,buildBarrelBuilding};
