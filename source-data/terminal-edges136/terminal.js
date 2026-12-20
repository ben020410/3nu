 // Indexed finish ownership at mapped access ends. Split the existing source
 // faces in their own plane and preserve the uncut vertices, layers and normals.
 let endCells=new Map();
 const endCellSize=48;
 function indexMappedTerminalEdges(rules){
   endCells=new Map();
   for(const rule of rules||[]){
     const [from,to,yLow,yHigh,poly]=rule;
     const xs=poly.map(v=>v[0]),zs=poly.map(v=>v[1]);
     const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
     const item={to,yLow,yHigh,poly,bounds};
     for(const material of from){
       let cells=endCells.get(material);if(!cells)endCells.set(material,cells=new Map());
       for(let x=Math.floor(bounds[0]/endCellSize);x<=Math.floor(bounds[2]/endCellSize);x++)
         for(let z=Math.floor(bounds[1]/endCellSize);z<=Math.floor(bounds[3]/endCellSize);z++){
           const key=x+','+z;let list=cells.get(key);if(!list)cells.set(key,list=[]);list.push(item);
         }
     }
   }
 }
 function endOverlap(a,b){return a[2]>b[0]&&a[0]<b[2]&&a[3]>b[1]&&a[1]<b[3];}
 function endArea(poly){
   if(poly.length<3)return 0;
   let sum=0;const a=poly[0];
   for(let i=2;i<poly.length;i++){const b=poly[i-1],c=poly[i];sum+=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);}
   return Math.abs(sum*.5);
 }
 function terminalFinish(pos,indices,kind){
   const original=[{pos,indices,kind}],cells=endCells.get(kind);
   if(!cells||!indices.length)return original;
   let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
   for(let i=0;i<pos.length;i+=3){minX=Math.min(minX,pos[i]);maxX=Math.max(maxX,pos[i]);minZ=Math.min(minZ,pos[i+2]);maxZ=Math.max(maxZ,pos[i+2]);}
   const bbox=[minX,minZ,maxX,maxZ],near=new Set();
   for(let x=Math.floor(minX/endCellSize);x<=Math.floor(maxX/endCellSize);x++)
     for(let z=Math.floor(minZ/endCellSize);z<=Math.floor(maxZ/endCellSize);z++)
       for(const r of cells.get(x+','+z)||[])if(endOverlap(bbox,r.bounds))near.add(r);
   if(!near.size)return original;
   const groups=new Map(),touched=new Set();
   function emit(poly,mat){
     if(endArea(poly)<1e-10)return;
     let g=groups.get(mat);if(!g)groups.set(mat,g={pos:[],indices:[],kind:mat,vertices:new Map()});
     const ids=poly.map(v=>{const key=v.join(',');let id=g.vertices.get(key);if(id===undefined){id=g.pos.length/3;g.pos.push(...v);g.vertices.set(key,id);}return id;});
     for(let i=2;i<poly.length;i++)if(endArea([poly[0],poly[i-1],poly[i]])>1e-10)g.indices.push(ids[0],ids[i-1],ids[i]);
   }
   for(let i=0;i<indices.length;i+=3){
     const poly=[];
     for(let j=0;j<3;j++){const a=indices[i+j]*3;poly.push([pos[a],pos[a+1],pos[a+2]]);}
     const [a,b,c]=poly;
     const triBox=[Math.min(a[0],b[0],c[0]),Math.min(a[2],b[2],c[2]),Math.max(a[0],b[0],c[0]),Math.max(a[2],b[2],c[2])];
     let remaining=[poly],changed=false;
     for(const rule of near){
       if(!endOverlap(triBox,rule.bounds))continue;
       const next=[];
       for(const piece of remaining){
         let inside=piece;
         for(let j=0;j<rule.poly.length&&inside.length>=3;j++)inside=clip(inside,rule.poly[j],rule.poly[(j+1)%rule.poly.length],true);
         if(endArea(inside)<1e-9||inside.some(v=>v[1]<rule.yLow||v[1]>rule.yHigh)){next.push(piece);continue;}
         let outside=piece;
         for(let j=0;j<rule.poly.length&&outside.length>=3;j++){
           const a=rule.poly[j],b=rule.poly[(j+1)%rule.poly.length],part=clip(outside,a,b,false);
           if(endArea(part)>1e-10)next.push(part);
           outside=clip(outside,a,b,true);
         }
         emit(inside,rule.to);changed=true;
       }
       remaining=next;
       if(!remaining.length)break;
     }
     if(changed){touched.add(i);for(const piece of remaining)emit(piece,kind);}
   }
   if(!touched.size)return original;
   const kept=[];
   for(let i=0;i<indices.length;i+=3)if(!touched.has(i))kept.push(indices[i],indices[i+1],indices[i+2]);
   // Feed downstream batches compact buffers, preserving shared source vertices.
   const result=[];
   if(kept.length){
     const p=[],ix=[],remap=new Map();
     for(const old of kept){let id=remap.get(old);if(id===undefined){id=p.length/3;remap.set(old,id);p.push(pos[old*3],pos[old*3+1],pos[old*3+2]);}ix.push(id);}
     const rest=groups.get(kind);
     if(rest){
       const off=p.length/3;
       for(const v of rest.pos)p.push(v);
       for(const j of rest.indices)ix.push(j+off);
       groups.delete(kind);
     }
     result.push({pos:p,indices:ix,kind});
   }
   for(const {pos,indices,kind} of groups.values())result.push({pos,indices,kind});
   return result;
 }
