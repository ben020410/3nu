// Live campus appearance. Gameplay surfaces, routes and picking IDs stay intact.
(function (win) {
'use strict';
const views = {
  gate: [-321.35576,90.46,851.08219,-319.00178,95.56,820.1586,0.86],
  moa: [-222,93,760,-199,94,809,0.739],
  kyu: [-131,103.5,434,-160,97.5,355,0.69],
  art: [83,93,261,90,96,315,0.739],
  jaha: [-11.3,93,189,9,93,184,0.83],
  library: [-143.72646,102.65926,195.67369,-25.08081,103.65926,61.50883,0.65],
  acro: [-74,93.6,85,-16,97,51,0.737],
  sci: [-135,92,-52,-149,91,-114,0.76],
  field: [330,95.6,-96,303,91.5,-65,0.72],
  observ: [240,95,-500,285,95,-491,0.65],
  falls: [72,91.5,-581,102,92,-588,0.633],
  avenue: [-164,93,-539,-190,93,-780,0.62],
  upper: [-5,108,-1120,32,116,-1018,0.77]
};
const vertex = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
#ifdef PAVING
attribute vec2 uv;
uniform mat4 pavingMatrix;
varying vec2 pavingUV;
#endif
#ifdef TINT
attribute vec4 color;
#endif
#include<instancesDeclaration>
uniform mat4 viewProjection;
uniform vec3 base;
varying vec3 p,n,C;
void main(){
 #include<instancesVertex>
 vec4 w = finalWorld * vec4(position,1.);
 p=w.xyz; n=normalize(mat3(finalWorld)*normal);
 C=base;
 #ifdef PAVING
 pavingUV=(pavingMatrix*vec4(uv,1.,0.)).xy;
 #endif
 #ifdef TINT
 C*=color.rgb;
 #endif
 gl_Position=viewProjection*w;
}`;
const common = `
precision highp float;
uniform float night,time,winter;
uniform vec3 eye;
uniform sampler2D grain;
float hash(vec2 x){vec3 a=fract(vec3(x.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec3 haze(){return mix(vec3(.822,.862,.946),vec3(.258,.352,.552),night);}
vec3 mist(vec3 c,float d){return mix(c,haze(),min(.94,1.-exp(-max(0.,d-9.)*.00185)));}`;
const skyFS=common+`
varying vec3 p,n,C;
void main(){
 vec3 v=normalize(p-eye);
 float h=max(0.,v.y);
 float west=smoothstep(-.6,.8,v.x-v.z*.33);
 vec3 day=mix(vec3(1.,.936,.877),vec3(.428,.679,.962),smoothstep(-.025,.41,h));
 day=mix(day,vec3(.273,.524,.911),smoothstep(.29,1.15,h));
 day+=vec3(.11,.049,.017)*west*exp(-5.*h);
 vec2 q=v.xz/(h+.045)*vec2(.045,.116);
 vec4 cirrus=texture2D(grain,q);
 float cloud=smoothstep(.53,.84,cirrus.g*.46+cirrus.b*.22+cirrus.a*.32)*smoothstep(.07,.26,h);
 day=mix(day,vec3(1.,.977,.97),cloud*.57);
 vec3 dusk=mix(vec3(.346,.464,.754),vec3(.059,.159,.369),smoothstep(-.05,.45,h));
 dusk=mix(dusk,vec3(.018,.056,.183),smoothstep(.2,.94,h));
 dusk+=vec3(.137,.037,.012)*(.46+.54*west)*exp(-6.1*h);
 vec2 uv=v.xy/(abs(v.z)+.45)*140.;vec2 i=floor(uv);
 float star=smoothstep(.958,.999,hash(i))*(1.-smoothstep(.013,.17,length(fract(uv)-.5)))*smoothstep(.08,.2,h);
 gl_FragColor=vec4(mix(day,dusk+star*.67+cloud*.032,night),1.);
}`;
const ridgeFS=common+`
varying vec3 p,n,C;
void main(){
 vec3 N=normalize(n);
 vec2 x=p.xz+vec2(p.y*.58,p.y*.27);
 vec4 w=texture2D(grain,x*.0015);
 vec4 t=texture2D(grain,x*.00031);
 float d=distance(p,eye);
 float a=smoothstep(.287,.89,.17*N.y+.21*N.x+.197*t.g+.157*w.g+.207*w.r+.17*t.a);
 a=clamp(a*.92+.065*sin(x.x*.09)*t.g,0.,1.);
 float trees=texture2D(grain,vec2(x.x+x.y*.5,p.y*1.8)*.0013).r;
 vec3 col=mix(vec3(.204,.359,.512),vec3(.927,.969,.999),smoothstep(.27,.741,a))*(.924+trees*.116);
 vec3 dark=mix(vec3(.072,.136,.245),vec3(.332,.458,.661),a*(.52+.48*winter))*(.73+trees*.36);
 gl_FragColor=vec4(mix(mix(col,dark,night),haze(),min(.74,.06+d*.000276)),1.);
}`;
// Surface types: snowfield, paved path, asphalt, branches, stone, glass,
// gate, architectural finish, seating, our vertex-painted geometry, far trees.
// The central lawn (.25), gate (1.25), tinted recesses (5.125) and 301 glass
// (5.25) use separate values within their parent material ranges.
const landFS=common+`
varying vec3 p,n,C;
uniform float kind;
// Ground-specific settled snow, margin accumulation and wet albedo.
uniform vec3 retention;
uniform vec4 localAxis;
uniform vec3 foot;
uniform sampler2D pools, campusMap;
#ifdef PAVING
uniform sampler2D paving;
varying vec2 pavingUV;
#endif
uniform vec4 mapBase;
vec3 lightField(vec2 x){
 vec2 uv=(x-vec2(-359.,789.))/80.;
 vec2 shift=vec2(0.);
 if(x.y<700.){
   if(x.x<-57.){uv=(x-vec2(-197.,114.))/138.;shift=vec2(0.,.5);}
   else{uv=(x-vec2(-28.,147.))/76.;shift=vec2(.5,0.);}
 }
 if(min(uv.x,uv.y)<.001||max(uv.x,uv.y)>.999)return vec3(0.);
 return texture2D(pools,uv*.5+shift).rgb;
}
void main(){

 vec3 N=normalize(n);float d=distance(eye,p),opacity=1.;
 // Some roof polygons and sloping lawns in the campus model have reversed winding.
 bool lawn=kind==18.&&C.g>1.135*C.r&&C.g>1.14*C.b;
 if((kind==16.||lawn)&&N.y<-.39)N=-N;
 vec3 L=normalize(p.z>620.?vec3(1.,.68,-.26):vec3(-.38,.75,-1.));
 float dotN=dot(N,L),lit=max(dotN,0.);
 float top=smoothstep(.06,.87,N.y);
 
 vec2 uv=p.xz+p.y*vec2(.263,.81);
 // The channels are independent value noise at four frequencies. Offset the
 // grain in world space so the little wind lips stay put as the camera moves.
 vec2 sweep=mat2(.85,-.527,.527,.85)*uv;
 vec4 coarse=texture2D(grain,sweep*vec2(.013,.032));
 vec4 detail=texture2D(grain,uv*.189);
 float b=dot(coarse.gba-.5,vec3(.024,.031,.039))+dot(detail.rg-.5,vec2(.021,.021));
 vec3 f=lightField(p.xz);
 vec2 wuv=(p.xz-mapBase.xy)*mapBase.zw;
 vec3 site=texture2D(campusMap,wuv).rgb;
 float shade=clamp(f.r*1.14+site.r*(kind<2.5?1.12:.16)+.041+max(0.,-dotN)*.47,0.,1.);
 vec3 local=p-foot;
 if(kind<2.5 && abs(local.y)<.42){
    vec2 delta=(local.xz+vec2(.68,-.213))*vec2(.78,1.9);
    delta.y+=delta.x*.63;
    float tail=exp(-dot(delta,delta)*2.);
    float core=exp(-dot(local.xz,local.xz)*6.);
    shade=clamp(shade+.846*tail+1.08*core,0.,1.);
 }
 float depth=clamp(1.-abs(p.y-(p.z>680.?88.7:p.x<-57.?93.:89.))*.088,0.,1.);
 float glow=f.g*depth*(p.z>700.?1.:winter)+site.g*(kind<2.5?1.04:.26);
 float edge=smoothstep(.13,.7,dotN);
 float fleck=smoothstep(.868,.997,detail.r)*smoothstep(.35,.93,detail.g)*.092;
 // Bright diffuse sky on snow. Keep the blue bounce in shade, with
 // headroom for the sunlight and warm pools added below.
 vec3 ice=mix(vec3(.968,.985,.999),vec3(.664,.806,.97),shade)+b*.37+fleck*.49;
 vec3 dusk=mix(vec3(.619,.745,.937),vec3(.358,.475,.69),shade)+b*.42;
 vec3 snow=mix(ice,dusk,night)*(.819+top*.138+.043*edge);
 vec3 col=C*(vec3(.744,.769,.864)+vec3(.421,.346,.245)*lit+top*.08);
 vec3 moon=C*(vec3(.316,.426,.639)+vec3(.16,.184,.226)*lit+vec3(.083,.097,.132)*top);
 col=mix(col,moon,night);
 if(kind<2.5){
  vec3 ground=C;
  #ifdef PAVING
   ground*=texture2D(paving,pavingUV).rgb;
  #endif
  if(winter<.5){
   col=ground*vec3(.633,.756,.952)*(.829+.171*lit)*(1.-.35*shade);
  }else{
   // Wind ridges stay in world coordinates. On cleared surfaces they only
   // break up the snow line around the edges, not the entire walking lane.
   vec4 wind=texture2D(grain,sweep*vec2(.047,.149)+.067*coarse.ba);
   float drift=dot(coarse.ab-.5,vec2(.53,.386))+dot(wind.bg-.5,vec2(.137,.08))+.046*(detail.g-.5);
   float traffic=smoothstep(.213,.654,site.b+.175*drift);
   float depthMask=retention.x+retention.y*(1.-traffic);
   bool green=kind<.5&&retention.x>0.;
   if(green){
    // Exposed grass varies from shaded green to dry sunlit tips.
    float grass=smoothstep(.016,.123,ground.g-ground.r);
    vec4 patches=texture2D(grain,uv*.005+coarse.ba*.006);
    float sun=smoothstep(.15,.84,patches.b*.75+coarse.b*.25);
    vec3 straw=mix(vec3(.361,.553,.263),vec3(.718,.656,.352),sun);
    ground=mix(ground,straw*(.74+.42*ground.g),.59*grass);
    depthMask+=dot(patches.ab-.5,vec2(.61,.34))+.154*drift-.061*site.r-.046*traffic-.298*(1.-abs(N.y));
    if(kind==.25){
     // Central lawn. Snow holds at the perimeter and around the snowman
     // and its footprints, while the open grass thaws in broad patches.
     vec2 d=p.xz-localAxis.xy;
     vec2 q=vec2(dot(d,localAxis.zw),dot(d,vec2(localAxis.w,-localAxis.z)));
     float rim=min(45.-abs(q.x),27.-abs(q.y));
     float bank=1.-smoothstep(.1,6.7,rim+4.9*drift);
     float ridge=abs(q.x-7.2+1.5*sin(.17*q.y))+.34*max(0.,9.-q.y);
     float trail=1.-smoothstep(2.4,10.7,ridge+9.6*drift+4.4*(patches.b-.5));
     float shelter=1.-smoothstep(1.65,5.2,length(q-vec2(9.47,13.5))+drift*3.6);
     depthMask+=.222*bank+.204*trail*smoothstep(-3.,9.,q.y)+.28*shelter;
     ground=mix(ground,vec3(.511,.639,.292)*(.89+.21*patches.b),.33);
    }
   }else if(kind==1.25){
    // A cleared approach widens around the inlaid seal, while undisturbed
    // snow remains at the sides and the footprints sit in packed snow.
    vec2 point=p.xz-localAxis.xy;
    vec2 localGate=vec2(dot(point,localAxis.zw),dot(point,vec2(-localAxis.w,localAxis.z)));
    float shoulder=abs(localGate.x-1.24*sin(localGate.y*.197))-(4.3+.77*cos(localGate.y*.285));
    float perimeter=length(localGate-vec2(0.,13.))-8.1;
    float border=smoothstep(-2.,3.,min(shoulder,perimeter)+drift*4.);
    float approach=-localGate.y+.11*localGate.x*localGate.x+drift*6.;
    float packedSnow=smoothstep(1.,10.,approach);
    depthMask=retention.x+retention.y*mix(border,1.,packedSnow)+.154*drift;
   }else{
    depthMask+=drift*(.657-.324*traffic)-.056*traffic;
   }
   // Limit the transition to the snow line. Exposed stone, asphalt
   // and grass retain their own colour right up to the bank.
   float margin=depthMask-(green?.51:.452);
   float blur=.011+.028*smoothstep(24.,112.,d);
   float cover=smoothstep(-blur,blur,margin);
   float layer=cover*smoothstep(.16,.84,abs(N.y))*step(.001,retention.x);
   vec3 gray=mix(vec3(.965,.963,1.01),vec3(.648,.759,.932),shade);
   vec3 blue=vec3(.569,.691,.842)*(1.-.32*shade);
   float facing=(.765+.145*lit+.14*top)*(1.+b*.35+.024*(wind.b-.5));
   vec3 cleared=ground*mix(gray,blue,night)*facing*retention.z;
   float crystal=pow(detail.r,12.)*smoothstep(.46,.88,wind.r)*.109+(detail.g-.5)*.009;
   float ripple=(wind.b-.5)*.012+(wind.a-.5)*.016;
   vec3 settled=snow+(ripple+crystal)*(1.-shade*.65)*(1.-night*.55);
   // A cool edge and a small raised lip along broad drifts.
   float shoulder=smoothstep(.0,.034,margin);
   settled-=vec3(.129,.069,.008)*(1.-shoulder);
   settled+=vec3(.024,.014,.006)*shoulder*(1.-smoothstep(.052,.107,margin));
   col=mix(cleared,settled,layer);
  }
 }else if(winter>.5&&(kind==3.25||(kind==7.25&&C.g>max(C.r*1.045,C.b*1.08)))){
  // Leaves stay green on the flanks. Snow settles only on upward sprays.
  float warmth=clamp(.4+1.6*(C.r-C.b)+.56*(coarse.b-.5),0.,1.);
  vec3 leaf=mix(vec3(.096,.339,.284),vec3(.423,.534,.214),warmth);
  leaf*=(.772+.383*lit+.23*top+.183*(detail.g-.5));
  float tip=N.y+.258*(detail.g-.5)+.398*(coarse.g-.5)+.16*(coarse.b-.5)+.54*(C.r-.235);
  float cap=smoothstep(.516,.672,tip);
  vec3 mantle=snow-vec3(.125,.064,.021)*(1.-smoothstep(.39,.81,tip));
  col=mix(leaf*mix(vec3(1.),vec3(.44,.63,.89),night),mantle,cap);
 }else if(kind<4.5||kind==10.||(kind==9.&&C.g>1.22)){
  bool rock=kind>3.5&&kind<4.5;
  float cap=smoothstep(rock?.27:.019,rock?.644:.421,N.y+b*2.+(coarse.b-.5)*.539);
  vec3 trunk=vec3(.363,.254,.202)*(1.+b*1.65)+vec3(.066,.044,.025)*lit;
  bool bark=C.r>C.g*1.017;
  bool powder=C.r>1.49;
  // Near the gate and pond, green above one marks needles in the shared prop mesh.
  float green=kind==9.?C.g-1.51:C.g;
  vec3 needles=bark?trunk:mix(vec3(.056,.186,.187),vec3(.183,.441,.323),green);
  vec3 dark=rock?vec3(.45,.46,.526)*(.41+C.r):needles;
  if(bark&&!rock)cap=smoothstep(.406,.764,N.y+b*2.+(coarse.b-.5)*.41);
  if(!rock&&!bark&&!powder){
    cap=smoothstep(.106,.469,N.y+(detail.b-.45)*.29+(coarse.b-.5)*.23);
    dark*=.813+.33*coarse.b+.104*(detail.a-.5);
  }
  if(powder)cap=1.;
  if(rock&&C.r>C.g*1.11&&C.g>C.b*1.08)dark=trunk;
  if(winter>.5)col=mix(dark*mix(vec3(.75+lit*.54),vec3(.332,.451,.682),night),snow*(.956+.044*lit),cap);
 }else if(kind<5.5||(kind==17.&&C.b>C.r*1.14&&C.g>C.r*1.18&&C.b>.316&&C.b<.72&&abs(N.y)<.25)){
  bool library=p.x<10.&&p.z<100.;
  vec2 tangent=vec2(N.z,-N.x);
  vec2 q=vec2(library?dot(p.xz,vec2(.72649,.68718)):dot(p.xz,tangent),p.y);
  vec2 cell=vec2((q.x+.54)/(p.y>116.?1.8:3.2),q.y/(p.y>116.?3.:3.91));
  vec2 id=floor(cell); float h=hash(id+vec2(39.,2.));
  vec3 blue=mix(vec3(.321,.45,.574),vec3(.662,.775,.9),.27+b*2.3+h*.23);
  col=blue;
  if(night>.5){
    // The 301 curtain walls are single panes behind a frame. Follow the
    // model's mullions and every third transom instead of cutting a lit
    // room in half at the world-space grid, including the recessed facade.
    if(kind==5.25){
      vec3 model=vec3(localAxis.xy-p.xz,p.y-localAxis.z)/localAxis.w;
      if(model.y>281.){
        bool central=model.x>15.&&model.x<85.&&model.y<286.;
        bool side=abs(N.x)>.8;
        float span=central?(model.x-16.)*20./68.:
          side?(model.y-285.)*16./112.:(model.x-(model.x<15.?-3.:86.))*6./17.;
        float story=central?(model.z-46.)*15./134.:model.z*21./190.;
        cell=vec2(span*(side?1.:.5),story);
        id=floor(cell)+vec2(side?15.:.0,central?12.:.0);
        h=hash(id+vec2(39.,2.));
      }
    }
    // Vary neighbouring rooms together, then shade ceiling and blinds.
    float wing=hash(floor(cell*vec2(.394,1.))+vec2(6.12,.13));
    float room=hash(id+2.3);
    float full=.67*h+.33*wing;
    float level=mix(.49,.639,smoothstep(104.,131.,p.y));
    float lamp=smoothstep(level-.07,level+.07,full);
    lamp*=(kind==5.125 ? .055 : 1.)*(1.-smoothstep(.36,.86,abs(N.y)));
    if(kind==5.25)lamp*=.88;
    float v=fract(cell.y);
    float blind=smoothstep(.26,.81,fract(cell.x*4.));
    float light=.807+.196*smoothstep(.09,.86,v)+.084*blind+.049*room;
    light*=.836+.164*smoothstep(.0,.12,min(v,1.-v));
    vec3 gold=mix(vec3(1.047,.562,.247),vec3(1.06,.841,.558),.64*wing+.36*room);
    vec3 inside=gold*light+vec3(.084,.072,.041)*smoothstep(.68,.87,v);
    vec3 dim=vec3(.093,.175,.319)+h*.079+vec3(.101,.052,.012)*wing;
    col=mix(dim,inside,lamp);
  }
  col+=vec3(.065,.076,.086)*smoothstep(.87,.99,fract(cell.y*2.))*(1.-night*.55);
 }else if(kind<6.5){
  float foot=exp(-max(0.,p.y-89.)*.39);
  col=mix(vec3(.789,.81,.887)*(.972+.192*dotN),vec3(.556,.667,.914)*(.938+.363*dotN),night);
  col+=night*vec3(1.,.591,.174)*foot*(.108+.205*glow);
  col*=1.-.105*smoothstep(0.,.823,abs(N.y));
  col+=vec3(.138,.089,.026)*(1.-night)*smoothstep(.106,.83,N.x);
 }else if(kind<7.5||kind==17.||kind==18.){
  float cover=smoothstep(.65,.94,N.y+.08*(coarse.a-.5));
  if(C.g>C.r*1.135&&C.g>C.b*1.06)cover=max(cover,smoothstep(-.36,.29,N.y+b*3.6)*.94);
  if(lawn)cover=max(cover,smoothstep(.06,.52,N.y));
  // Exposed handles, furniture and ledges show their original finish.
  float amount=(lawn?.698:.424)+.234*(coarse.a-.36)+.142*(coarse.b-.5);
  col=mix(col*(.965+.042*coarse.r),snow,cover*amount*winter);
 }else if(kind<8.5){
  col=mix(col,snow,smoothstep(.57,.87,N.y+b*2.)*.26*winter);
 }else if(kind>10.5){
  if(kind==19.){
   if(night>.5)col=vec3(1.,.812,.461);
  }else if(kind>15.5){
   float roof=.494+.308*smoothstep(.255,.688,coarse.a*.57+coarse.b*.43-.05*lit);
   col=mix(col,snow,smoothstep(.41,.82,abs(N.y))*roof*winter);
  }else if(kind>14.5){
   float a=pow(clamp(1.-abs(p.y-91.58)*.306,0.,1.),1.28);
   col=mix(C*(.82+lit*.136),vec3(.141,.181,.262)+vec3(.614,.336,.127)*a,night);
  }else if(kind<11.5){
   // Filtered U-glass in front of the Art Museum.
   if(kind==11.375){
    // One continuous gallery behind translucent glazing. Narrow light
    // pools fade up the wall without imposing a second office-window grid.
    float run=dot(p.xz-vec2(-197.703,796.003),vec2(.872,.49));
    float glowRow=.5+.5*cos(run*1.79-1.57);
    float wash=1.-smoothstep(1.,6.15,abs(p.y-99.43));
    vec3 dayWall=mix(vec3(.265,.419,.466),vec3(.425,.585,.645),.22+.64*wash);
    vec3 gallery=mix(vec3(.133,.22,.305),vec3(1.,.732,.40),.12+wash*(.45+.26*glowRow));
    col=mix(dayWall,gallery,night);
   }else{
    // The outer pane sits in front of MoA's real steelwork.
    // Keep its front clearer than its side, even under warm indoor light.
    opacity=kind==11.?mix(.34,.52,night):mix(.57,.64,night);
    vec2 u=mat2(.872,-.49,.49,.872)*p.xz;
    float rib=fract((u.x+u.y)*3.56),wall=sin(.436*u.x+.314*u.y);
    float haze=smoothstep(.05,.82,fract((u.x+u.y)*.034+.149));
    vec3 pane=mix(vec3(.31,.484,.598),vec3(.75,.872,.938),.48+.32*haze+wall*.042);
    float band=smoothstep(.06,.42,fract((p.y-88.6)*.253));
    float lobby=.464+.178*wall+.117*coarse.b+.092*band-.2*smoothstep(99.,105.,p.y);
    vec3 inside=mix(vec3(.078,.23,.383),vec3(1.04,.768,.409),min(1.,lobby*1.16+.065));
    col=mix(pane,inside,night)*(.812+.188*smoothstep(.01,.114,rib));
   }
  }else if(kind<12.5){
   float edge=smoothstep(.29,.81,N.y+(coarse.b-.5)*.35);
   float seam=sin(dot(p.xz,vec2(.947,.322))*18.);
   vec3 tile=mix(vec3(.226,.301,.391),vec3(.058,.117,.195),night);
   col=mix(tile,snow,edge*(.489+seam*.13+.24*coarse.a)*winter);
  }else{
   float crest=texture2D(grain,p.xz*.17).b;
   col=mix(vec3(.278,.517,.629),vec3(.065,.181,.327),night)+b;
   col=mix(col,snow,smoothstep(.6,.94,crest*.41+coarse.b*.59)*.846*winter);
  }
 }else{
  if(C.b>1.8){col=mix(vec3(.965,.922,.827),vec3(1.,.815,.432),night);}
  else if(C.r>1.5){
   // The ground shadow also covers the snowman's footprint. Use its
   // rounded normals for the body so that the face still catches skylight.
   vec3 body=mix(vec3(.75,.852,.992),vec3(.969,.986,1.),clamp(.15+.73*lit+.28*N.y,0.,1.))+b*.28;
   col=winter<.5?vec3(.148,.197,.246):mix(body,(dusk+vec3(.09,.071,.031))*(.967+.103*lit+.085*dotN),night);
  }
  else if(C.r>1.02){col=mix(vec3(.59,.643,.82),vec3(.061,.133,.271),night);}
  else if(C.r>.54 && C.g<.34 && p.z>740.)col=C*mix(vec3(1.,.94,.98),vec3(.816,.539,.745),night)*(.864+.24*lit);
  else col*=1.04;
 }
 // Lift dark steps, branches and facades without bleaching warm windows.
 col+=night*(1.-smoothstep(.31,.81,max(col.r,col.b)))*vec3(.079,.102,.127);
 // Warm reflected light on snow and stone. Keep the core creamy rather
 // than clipping broad areas of snow to pure white.
 if(night>.5){
   float pool=glow*(1.34-abs(N.y)*.155);
   float spread=pool/(1.+.587*pool);
   col+=spread*(vec3(1.07,.578,.117)-col*vec3(.535,.345,.247));
 }
 vec3 highlights=max(col-.842,vec3(0.));
 col+=night*(highlights/(1.+5.4*highlights)-highlights);
 col+=vec3(.034,.012,.004)*lit*(1.-night);
 gl_FragColor=vec4(mist(col,d),opacity);
}`;


const pondVS=`
precision highp float;
attribute vec3 position;
uniform mat4 world,viewProjection,mirrorVP;
varying vec3 p;
varying vec4 reflected;
void main(){
 vec4 pos=world*vec4(position,1.);
 p=pos.xyz;
 gl_Position=viewProjection*pos;
 reflected=mirrorVP*pos;
}`;
const pondFS=common+`
uniform sampler2D reflection;
varying vec3 p;
varying vec4 reflected;
float bank(vec2 a,vec2 b){
 vec2 x=p.xz-a,d=b-a;
 return length(x-d*clamp(dot(x,d)/dot(d,d),0.,1.));
}
void main(){
 vec3 v=normalize(p-eye);
 float d=length(p-eye);
 vec2 q=p.xz;
 float t=time*.013;
 vec4 wave=texture2D(grain,vec2(q.x*.154+t,q.y*.038-t*.27));
 vec4 fine=texture2D(grain,vec2(.489*q.x-t,.146*q.y+t*.54));
 // The live reflection is local. Fade to rippled sky before it leaves
 // the render list so a distant pond never samples an empty/stale mirror.
 float farWater=smoothstep(40.,61.,distance(eye.xz,vec2(8.,184.)));
 vec3 farTint=mix(vec3(.479,.672,.806),vec3(.134,.272,.443),night)+.054*(wave.b-.5);
 if(farWater>=1.){gl_FragColor=vec4(mist(farTint,d),1.);return;}
 vec2 ripple=(wave.gb-.5)*vec2(.007,.024)+(fine.gr-.5)*vec2(.005,.018);
 vec2 uv=reflected.xy*.5/max(.0001,reflected.w)+.5;
 vec3 refl=texture2D(reflection,clamp(uv+ripple,.002,.998)).rgb;
 float gleam=smoothstep(.54,.95,wave.b*.56+fine.g*.44);
 float fresnel=pow(1.-abs(v.y),2.);
 vec3 tint=mix(vec3(.175,.449,.597),vec3(.076,.206,.357),night);
 vec3 col=mix(tint,refl,.42+fresnel*.49)+(.011+gleam*.053)*vec3(.61,.87,1.);
 col+=night*vec3(.324,.165,.042)*smoothstep(.49,.74,refl.r);
 vec2 A=vec2(-12.106,188.409),B=vec2(-.0177,174.906),C=vec2(20.8364,167.314),D=vec2(28.6566,179.882),E=vec2(-1.9175,201.6896);
 float shore=min(min(min(bank(A,B),bank(B,C)),min(bank(C,D),bank(D,E))),bank(E,A));
 vec4 frost=texture2D(grain,q*.18);
 float edge=shore-frost.b*.79-frost.a*.28-frost.g*.15;
 col=mix(col,mix(vec3(.767,.867,.954),vec3(.192,.351,.585),night),winter*.31*(1.-smoothstep(.01,1.1,edge)));
 col=mix(col,mix(vec3(.92,.954,1.),vec3(.294,.448,.707),night),(1.-smoothstep(-.08,.018,edge))*.905*winter);
 vec2 viewDir=normalize(p.xz-eye.xz);
 float sparkle=0.;
 for(int i=0;i<7;i++){
   vec2 src=i==0?vec2(-3.7,177.8):i==1?vec2(.37,173.5):i==2?vec2(6.7,171.4):i==3?vec2(12.4,169.6):i==4?vec2(22.48,168.1):i==5?vec2(26,174.1):vec2(28.5,181.5);
   vec2 delta=src-eye.xz;
   float r=dot(delta,viewDir)-length(p.xz-eye.xz);
   float x=dot(delta,vec2(viewDir.y,-viewDir.x))+(wave.g-.5)*.68;
   sparkle+=max(0.,1.-abs(r-1.)*.105)*max(0.,1.-abs(x)*1.03);
 }
 col+=vec3(1.,.582,.163)*sparkle*night*(.42+gleam*.61);

 gl_FragColor=vec4(mix(col,mist(farTint,d),farWater),1.);
}`;
const airVS=`
precision highp float;
attribute vec3 position,normal;
attribute vec4 color;
uniform vec3 eye;
uniform float kind,time,night,winter;
uniform mat4 view,projection;
varying vec2 uv;
varying float alpha;
void main(){
 uv=normal.xy;
 vec3 p=position;
 if(kind>0.5){
    p.x+=time*.143+sin(time*.68+p.z)*(.13+.22*color.g);
    p.y-=time*(.414+.318*color.g+color.r*5.);
    p.z+=sin(time*.361+p.x)*.34;
    p=mod(p-eye+vec3(16.,11.,16.),vec3(32.,22.,32.))-vec3(16.,11.,16.)+eye;
 }
 vec4 v=view*vec4(p,1.);
 float d=length(v.xyz);
 float r=color.r*(kind>.5?clamp(d*.113,.54,1.8)*(1.+.92*smoothstep(.015,.03,color.r)):1.);
 alpha=kind>.5?(.39+color.g*.56)*smoothstep(.55,3.,d)*(1.-smoothstep(12.,16.,d)):night*(1.-smoothstep(57.,179.,d));
 if(winter<.5&&color.b>.5)alpha=0.;
 if(alpha<.003){gl_Position=vec4(2.,2.,2.,1.);return;}
 v.xy+=r*uv;if(kind<.5)v.z-=min(.46,d*.045);
 gl_Position=projection*v;
}`;
const airFS=`
precision highp float;
uniform float kind;
varying vec2 uv;
varying float alpha;
void main(){
 float r=dot(uv,uv);
 if(r>=1.)discard;
 if(kind>.5)gl_FragColor=vec4(.984,.99,1.,alpha*(1.-smoothstep(.1,1.,r)));
 else{
  float core=exp(-211.*r),halo=exp(-23.*r);
  vec3 amber=mix(vec3(1.,.486,.131),vec3(1.,.769,.375),core);
  gl_FragColor=vec4(amber,alpha*(.125*exp(-4.35*r)+.324*halo+.519*core));
 }
}`;

function install(c,options={}) {
 const B=win.BABYLON,s=c.scene,en=c.engine,V=(...a)=>new B.Vector3(...a),mobile=options.mobile??!!s.metadata.residency123;
 const own=[], created=[], swapped=new Map(), hidden=new Map(), cache=new Map(),mats=[];
 const sky=s.getMeshByName('sky-dome'),res=s.metadata.residency123;
 // Preserve painted brick and copper textures on the two faculty clubs.
 const skins=s.materials.filter(a=>/^club147-(brick|stone|copper)$/.test(a.name)).map(a=>[a,a.diffuseColor.clone(),a.emissiveColor.clone()]);
 const oldLights=s.lights.slice(0,2).map(l=>[l,l.diffuse.clone(),l.intensity]),fog=s.fogColor.clone();
 let winter=options.winter!==false,night=options.night?1:0,t=0,revision=-1;
 let seed=41592;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function noise(){
   const w=256,out=new Uint8Array(w*w*4);
   for(let ch=0;ch<4;ch++){
    let a=w>>[0,2,4,5][ch],data=Float32Array.from({length:a*a},rand);
    for(let y=0;y<w;y++)for(let x=0;x<w;x++){
     let v=x*a/w,u=y*a/w,i=v|0,j=u|0,h=v-i,k=u-j;
     h=h*h*(3-2*h);k=k*k*(3-2*k);
     const at=(x,y)=>data[(y%a)*a+(x%a)];
     out[(y*w+x)*4+ch]=255*((at(i,j)*(1-h)+at(i+1,j)*h)*(1-k)+(at(i,j+1)*(1-h)+at(i+1,j+1)*h)*k);
    }
   }
   let m=B.RawTexture.CreateRGBATexture(out,w,w,s,true,false,B.Texture.TRILINEAR_SAMPLINGMODE);
   m.wrapU=m.wrapV=B.Texture.WRAP_ADDRESSMODE;own.push(m);return m;
 }
 const grain=noise(),foot=V(0,0,0),viewer=V(0,0,0);
 const size=mobile?768:1536;
 const pools=new B.DynamicTexture('winter-contact',{width:size,height:size},s,true,B.Texture.TRILINEAR_SAMPLINGMODE);
 own.push(pools);const paint=pools.getContext();paint.fillStyle='#000';paint.fillRect(0,0,size,size);
 function stain(P,rx,rz,a,strength,green=false){
   let [x,y,z]=P;let [l,b,w,u,v]=z>700?[-359,789,80,0,0]:x<-57?[-197,114,138,0,1]:[-28,147,76,1,0];
   if(x<l-rx-rz||x>l+w+rx+rz||z<b-rx-rz||z>b+w+rx+rz)return;
   let r=size*.5/w;
   paint.save();paint.beginPath();paint.rect(u*size/2,v*size/2,size/2,size/2);paint.clip();
   paint.translate((x-l+w*u)*r,(z-b+w*v)*r);paint.rotate(a);paint.scale(rx*r,rz*r);
   let g=paint.createRadialGradient(0,0,0,0,0,1);
   let rgb=green?'0,255,0':'255,0,0';
   for(let [i,o]of [[0,1],[.32,green?.63:.83],[.67,green?.2:.44],[1,0]])g.addColorStop(i,'rgba('+rgb+','+o*strength+')');
   paint.fillStyle=g;paint.fillRect(-1,-1,2,2);paint.restore();
 }
 const bounds=c.nav.bounds,spanX=bounds[2]-bounds[0],spanZ=bounds[3]-bounds[1];
 const mapBase=new B.Vector4(bounds[0],bounds[1],1/spanX,1/spanZ);
 const campusMap=new B.DynamicTexture('winter-campus',{width:mobile?1024:2048,height:mobile?1536:3072},s,true,B.Texture.TRILINEAR_SAMPLINGMODE);
 own.push(campusMap);
 function shader(name,vs,fs,attrs,defines=[],blend=false){
   let mat=new B.ShaderMaterial('winter-'+name,s,{vertexSource:vs,fragmentSource:fs},{
     attributes:attrs,defines,uniforms:['world','viewProjection','worldViewProjection','winter','night','time','eye','base','kind','retention','localAxis','pavingMatrix','view','projection','mirrorVP','foot','mapBase'],samplers:['grain','pools','campusMap','reflection'],needAlphaBlending:blend
   });
   mat.backFaceCulling=false;mat.setTexture('grain',grain);mat.setTexture('pools',pools);mat.setFloat('winter',+winter);mat.setFloat('night',night);mat.setFloat('time',0);
   mat.setVector3('eye',viewer);mat.setVector3('foot',foot);
   mat.setTexture('campusMap',campusMap);mat.setVector4('mapBase',mapBase);
   mats.push(mat);return mat;
 }
 function surface(kind,tint=false,base=[1,1,1],paving,retention){
   const key=kind+'-'+tint+'-'+base.join(',')+'-'+(paving?.uniqueId??'')+'-'+(retention?.join(',')??'');
   if(!cache.has(key)){
    const attrs=['position','normal'],defines=[];
    if(tint){attrs.push('color');defines.push('#define TINT');}
    if(paving){attrs.push('uv');defines.push('#define PAVING');}
    const a=shader('surface-'+kind,vertex,landFS,attrs,defines,kind===11||kind===11.25);
    if(paving)a.setTexture('paving',paving).setMatrix('pavingMatrix',paving.getTextureMatrix());
    if(retention)a.setVector3('retention',V(...retention));
    if(kind===5.25){
      const {origin,scale,datum}=win.Engineering35.fits[301];
      a.setVector4('localAxis',new B.Vector4(...origin,datum,scale));
    }else if(kind===.25){
      const {center,u}=c.nav.outdoor.lawn;
      a.setVector4('localAxis',new B.Vector4(...center,...u));
    }else if(kind===1.25){
      const {center,plaza12}=c.nav.gate;
      a.setVector4('localAxis',new B.Vector4(...center,Math.cos(plaza12.angle),Math.sin(plaza12.angle)));
    }
    a.setFloat('kind',kind).setVector3('base',V(...base));cache.set(key,a);
   }
   return cache.get(key);
 }
 const skyMat=shader('sky',vertex,skyFS,['position','normal']);
 const hills=shader('peaks',vertex,ridgeFS,['position','normal']);
 function conceal(m){hidden.set(m,m.isVisible);m.isVisible=false;}
 function change(m,mat){swapped.set(m,m.material);m.material=mat;}
 // Classify by the built finish. The same path can cross stone, wood and
 // brick, and its traffic mask must never turn the adjacent turf into a road.
 const snowOn={
   meadow:[.665,.028,.99],wood:[.599,.029,.987],quad:[.43,.028,1.007],
   turf:[.055,.137,1.085],track:[.07,.146,1.018],court:[.117,.136,1.015],apron:[.302,.031,.976],
   plaza:[.194,.364,.935],walk:[.101,.399,.91],step:[.125,.208,.917],
   street:[.072,.386,.928],lot:[.131,.31,.92],brick:[.148,.198,1.015],
   gate:[.224,.56,.948],water:[0,0,.96]
 };
 function groundFinish(name,k){
   if(/^(?:ground-(?:gateWater44|water)|route144-reflecting|outdoor-reflecting-water)/.test(name))return snowOn.water;
   if(k===1.25)return snowOn.gate;
   if(/steps/i.test(name))return snowOn.step;
   if(/parking/i.test(name))return snowOn.lot;
   if(name==='outdoor-lawn-green42')return snowOn.quad;
   if(name==='route144-stadium-turf'||name==='ground-turf')return snowOn.turf;
   if(name==='ground-track')return snowOn.track;
   if(/apron/i.test(name))return snowOn.apron;
   if(/(?:court|clay|baseball|tennis|field87)/i.test(name))return snowOn.court;
   if(name==='arts-brick84'||name==='artsWalk139')return snowOn.brick;
   if(/wood$|planting|soil|bank|gravel/.test(name))return snowOn.wood;
   if(/plaza|(?:finish|gate|civic)Stone|rearPaving/i.test(name))return snowOn.plaza;
   return k===0?snowOn.meadow:k===1?snowOn.walk:snowOn.street;
 }
 function transform(m){
   if(!winter&&!night)return;
   let a=m.material, name=a?.name;
   if(!a||!name||swapped.has(m)||hidden.has(m)||name.startsWith('winter-'))return;
   if(m.metadata?.forest144){if(winter)conceal(m);return;}
   if(winter&&seasonalPlanting.has(m)){conceal(m);return;}
   // Keep both transparent emblems on their original alpha-tested materials.
   // Treating them like opaque paving would expose a rectangular backing.
   if(name==='gate12-emblem'||name==='official-sha44')return;
   if(winter&&(name==='gate12-inlay'||m.name==='core144-acro-groves'||m.name==='waterfall83-green-bank'||/^(?:pungsan48-(?:bark|leaf)|arts78-(?:wood|leaf|pine)|humanities45-(?:bark|leaf))$/.test(name))){conceal(m);return;}
   if(m===sky){change(m,skyMat);return;}
   if(name==='hills144'){change(m,hills);return;}
   if(/^cloud97/.test(name)||(winter&&/^(jaha82-spray|gate12-pine-|gate12-leaf-row|jaha82-leaves|jaha82-branches)/.test(name))){conceal(m);return;}
   if(name==='jaha82-water'||name==='ground-pondWater44'){if(water)change(m,water);return;}
   let k,base=a.diffuseColor?.asArray();
   if(m.name==='gardens144-stage')k=15;
   else if(/^(?:west147-finish|entrances147|east147-metal|out149-metal|campus-return145)$/.test(name))k=18;
   else if(name==='gwanjeong37-warm-recessed-lamp')k=19;
   else if(m.name==='core144-reading-bays'||name==='exterior149-matte')k=17;
   else if((/^roof-shared|-(?:solid-)?roof$/.test(name))&&a.alpha>.72)k=16;
   else if(name==='tour144-stone-glass')k=7;
   else if(name==='arts-brick84')k=1;
   else if(name==='ground-gateStone44')k=1.25;
   else if(name==='waterfall73-water')k=14;
   else if(name==='waterfall83-rock')k=4;
   else if(/^landmark44-uglassBack/.test(name))k=11.375;
   else if(/^landmark44-uglassFront/.test(name))k=11;
   else if(/^landmark44-uglassSide/.test(name))k=11.25;
   else if(/^kyu79-(tile|cap)/.test(name))k=12;
   else if(name==='outdoor-lawn-green42')k=.25;
   else if(/^(?:field87-dirt|route144-stadium-turf|ground-turf)$/.test(name))k=1;
   else if(/^(?:red90-tree-gravel|pungsan48-turf|engineering35-soil36)$/.test(name))k=0;
   else if(/^(?:artsWalk139|plazaWood72|plazaAbang72|pungsan48-(aisle|stage)|landmark30-paving|engineering35-plaza|outdoor-stone)/.test(name))k=1;
   else if(name==='artsDrive139')k=2;
   else if(/^(ground-|acro39-|outdoor-lawn-|route144-reflecting|outdoor-reflecting-water|plaza88-|plaza89-)/.test(name)){
     k=/road|parking/.test(name)?2:/path|steps|paving|stone|edging|plaza|apron|clay|track|court|tennis|baseball/i.test(name)?1:0;
     if(a.diffuseTexture&&!m.isVerticesDataPresent('uv'))base=[.765,.759,.74];
   }else if(/^(gate12-ivory|gate12-edge)$/.test(name))k=6;
   else if(winter&&name==='gardens144')k=7.25;
   else if(winter&&/^(?:wood-understory144|outdoor-leaf|outdoor-bed|red90-leaf|gwanjeong37-leaf|engineering35-leaf)/.test(name))k=3.25;
   else if(/^(woodland144|vine_merged|wood-understory144|outdoor-leaf|outdoor-bed)|-(leaf|green|pine|pond47low|planting|foliage)/.test(name))k=m.hasThinInstances?10:3;
   else if(/^landmark44-rock/.test(name))k=4;
   else if(name==='engineering35-glassDark')k=5.125;
   else if(name==='engineering35-glass'&&m.name.startsWith('building-228476658-')&&win.Engineering35?.fits?.[301])k=5.25;
   else if(/glass|glazing/i.test(name)&&a.alpha>.65)k=5;
   else if(/gwanjeong37-(concrete|brushed-steel|frame|satin)/.test(name)){k=7;base=base.map(v=>v*.9);}
   else if(/redbrick/.test(name)){k=7;base=[.622,.392,.312];}
   else if(/^(gwanjeong37-|library17-|exterior6\d-|student22-|core144-|civic42-|architecture144|official-|precinct29-|landmark44-)/.test(name)&&a.alpha>.65)k=7;
   else if(name.startsWith('beanbag97-'))k=8;
   else if(/^(?:wall\d+$|structure-\d+$|science13-|exterior\d+-|kyu79-|pungsan48-|engineering\d+-|arts78-|review-|\d+-finish|roof-shared|landmark30-|exterior149-|campus-details144|gardens144|tour-heritage-|tour144-|route144-fixtures|research-car-|studio130-|ground|outdoor-seat|leisure103-wood|post147-deck|red90-wood|roof-soffit|bench-seat)/.test(name)
       ||(/^building-/.test(m.name)&&/roof|frame|wall|concrete|brick|stone|silver|metal|wood/.test(name))){
     if(a.alpha<.72)return;
     k=7;
     if(a.diffuseTexture&&base?.every(x=>x>.91)){
       base=/brick|wood/.test(name)?[.638,.411,.337]:/dark|tile/.test(name)?[.346,.376,.421]:[.717,.732,.726];
     }
   }
   else return;
   const paving=k<2.5&&m.isVerticesDataPresent('uv')?a.diffuseTexture:null;
   change(m,surface(k,m.isVerticesDataPresent('color'),base,paving,k<2.5?groundFinish(name,k):null));
 }
 function refresh(){
   revision=res?.geometryRevision()??0;
   for(let m of s.meshes)transform(m);
   if(res){for(let m of swapped.keys())if(m.isDisposed())swapped.delete(m);for(let m of hidden.keys())if(m.isDisposed())hidden.delete(m);}
 }
 function restore(){
   for(const [m,v] of swapped)if(!m.isDisposed())m.material=v;
   for(const [m,v] of hidden)if(!m.isDisposed())m.isVisible=v;
   swapped.clear();hidden.clear();
 }
 // Keep one set of buffers across switches. Original daylight uses the
 // actual campus materials. The two night scenes share the same lights.
 function setAppearance(snowy,dark,initial=false){
   const rebuild=initial||winter!==snowy||(!winter&&night!==+dark);
   if(rebuild)restore();
   winter=snowy;night=+dark;
   if(rebuild){
     for(const mesh of created)mesh.isVisible=winter||!!(night&&nightFixtures.has(mesh.name));
     lastX=-1e4;mirrorRev=-1;
     if(winter||night)refresh();
     else reflect(viewer);
     s.metadata.viewRange99?.update(performance.now(),true);
   }
   glow.isVisible=!!night;
   for(const m of mats)m.setFloat('winter',+winter).setFloat('night',night);
   for(let [a,d,e] of skins){
     a.diffuseColor=night?d.multiply(new B.Color3(.46,.574,.799)):d;
     a.emissiveColor=night?e.scale(.32):e;
   }
   for(let [l,color,power] of oldLights){l.diffuse=night?new B.Color3(.487,.592,.805):color;l.intensity=night?power*1.02:power;}
   s.fogColor=night?new B.Color3(.231,.331,.512):fog;
   if(mirror){lastMirror=-1e4;mirror.resetRefreshCounter();}
   options.onChange?.(winter,!!night);
 }
 const g=c.nav.gate,l=c.nav.outdoor.lawn;
 const G=(x,y,z)=>[g.center[0]-.99449*x+.10481*z,88.65926+y,g.center[1]-.10481*x-.99449*z];
 const A=(x,y,z)=>[l.center[0]+l.u[0]*x+l.v[0]*z,l.base+l.rise+y,l.center[1]+l.u[1]*x+l.v[1]*z];
 let water=null,mirror=null,scarf=null,sol=null;
 // Opaque features are built into one local vertex buffer per landmark.
 const TAU=2*Math.PI,{cos,sin}=Math, snow=[2,1,1],lamp=[0,0,2],print=[1.3,0,0];
 const rgb=hex=>B.Color3.FromHexString('#'+hex).asArray();
 const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 const mix=(p,q,f)=>p.map((x,i)=>x+(q[i]-x)*f);
 const charcoal=rgb('242735'),pine=rgb('234235'),twig=rgb('69463a'),trunk=rgb('594641'),navy=rgb('1b396c'),crimson=rgb('ca2631');
 let P=[],I=[],N=[],K=[];
 function finish(name,material=surface(9,true),moving=false){
   const m=new B.Mesh('winter-'+name,s),data=new B.VertexData();
   Object.assign(data,{positions:P,normals:N,colors:K,indices:I});data.applyToMesh(m);
   m.material=material;m.isPickable=false;m.checkCollisions=false;
   m.metadata={renderRole99:moving?'actor':'facilities',winter156:true,renderGroup99:"winter-"+name};
   if(!moving)m.freezeWorldMatrix();
   s.metadata.viewRange99?.register(m,moving?"actor":"facilities");created.push(m);P=[];I=[];N=[];K=[];return m;
 }
 function vert(p,n,k){P.push(...p);N.push(...n);K.push(k[0],k[1],k[2],1);}
 function strip(start,segments,rows){
   for(let i=0;i<rows;i++)for(let j=0;j<segments;j++){
    let a=start+i*segments+j,b=start+i*segments+(j+1)%segments;
    I.push(a,b,a+segments,b,b+segments,a+segments);
   }
 }
 function ball(p,x,y,z,k,steps=8,rings=5,rough=0){
  let start=P.length/3;
  for(let i=0;i<=rings;i++){
   let phi=Math.PI*(i/rings-.5),r=cos(phi);
   for(let j=0;j<steps;j++){
    let a=j*TAU/steps,h=1+rough*(rand()-.5)*r;
    let X=cos(a)*r,Y=sin(phi),Z=sin(a)*r;
    vert(plus(p,x*X*h,y*Y*h,z*Z*h),[X/x,Y/y,Z/z],k);
   }
  }
  strip(start,steps,rings);
 }
 function tube(p,q,r,R,k,sides=6){
   const start=P.length/3,d=V(...q).subtract(V(...p)).normalize();
   let u=B.Vector3.Cross(d,Math.abs(d.y)<.93?B.Axis.Y:B.Axis.Z).normalize(),v=B.Vector3.Cross(u,d);
   for(let i=0;i<2;i++)for(let j=0;j<sides;j++){
     let a=j*TAU/sides,x=cos(a),z=sin(a),n=[u.x*x+v.x*z,u.y*x+v.y*z,u.z*x+v.z*z],s=i?R:r;
     vert(plus(i?q:p,n[0]*s,n[1]*s,n[2]*s),n,k);
   }
   strip(start,sides,1);
 }
 function ridge(p,q,r,R=r,k=snow){
   tube(p,q,r,R,k,8);ball(p,r,r,r,k,8,4);ball(q,R,R,R,k,8,4);
 }
 function bank(p,w,h,d){
   ball(p,w,h,d,snow,10,5,.12);stain(p,w*1.32,d*1.3,0,.48);
 }
 function branch(p,q,r,R,cap=false){
   const dir=Math.atan2(q[2]-p[2],q[0]-p[0]);
   const span=Math.hypot(q[0]-p[0],q[2]-p[2]);
   const k=Math.min(span,1.4)*(.04+.073*rand());
   const elbow=plus(mix(p,q,.438),-sin(dir)*k,-k*.57,cos(dir)*k),mid=r*.59+R*.41;
   tube(p,elbow,r,mid,twig,5);
   tube(mix(elbow,p,.02),q,mid,R,twig,5);
   if(!cap||span<.19||r<.029)return;
   // A broken ridge on the upward side, with exposed dark bark at the tips.
   const stop=.51+.49*rand(),rime=r*(.45+.28*rand());
   tube(plus(mix(p,elbow,rand()*.28),0,r*.96,0),plus(elbow,0,mid*.94,0),rime,mid*.72,snow,5);
   tube(plus(elbow,0,mid*.94,0),plus(mix(elbow,q,stop),0,R*.87,0),mid*.73,R*.28,snow,5);
 }
 function shadow(p,r,h){
  stain(p,r*.83,r*.69,0,.79);
  const angle=p[2]>700?2.95:1.19;
  for(let i=0;i<4;i++)stain(plus(p,(.3+i*.3)*cos(angle)*h,0,(.3+i*.3)*sin(angle)*h),r*1.42,r*.83,angle,.32);
 }
 // Bent leaders, asymmetric laterals and unsynchronised terminal forks.
 // The same generator also makes lightweight shared meshes for distant groves.
 function winterTree(p,h,w,habit,detail,onlyFines=false){
   const evergreen=habit>=3,spread=habit===0?1:habit===1?.69:.89;
   const yaw=rand()*TAU;
   const move=(pt,a,r,u)=>plus(pt,r*cos(a),u,r*sin(a));
   const shift=habit===4?.099:.051;
   const foot=plus(p,0,-.134,0),ankle=move(p,yaw+.8,h*shift*.51,h*.265);
   const joint=move(ankle,yaw,h*shift,h*(.204+rand()*.065));
   const elbow=move(joint,yaw+1.88,h*shift*.9,h*.181);
   const end=move(elbow,yaw+2.57,h*shift*1.13,h*(evergreen?.194:.225));
   const levels=[foot,ankle,joint,elbow,end],rad=[.025,.019,.014,.009,.003];
   function limb(a,b,r,t,fine=false){
     if(onlyFines!==fine&&detail<=1)return;
     const sides=detail>1?(r>.055?6:4):r>.116?5:3;
     const slim=r<.047,lo=slim?(mobile?.016:.012):.001;
     tube(mix(a,b,-.021),mix(a,b,1.017),Math.max(r,lo*1.53),Math.max(t,lo*.71),r>.093?trunk:twig,sides);
   }
   // Let the bark flare out into the ground instead of putting the
   // same mound of snow under every instance, including exposed grass.
   if(!onlyFines)tube(plus(p,0,-.18,0),mix(foot,ankle,.185),h*.043,h*.023,trunk,6);
   for(let i=0;i<4;i++)limb(levels[i],levels[i+1],h*rad[i],h*rad[i+1]);
   function needles(pt,angle,r,fine){
     // Consume identical jitter in both passes, even for a skipped fan.
     const start=P.length/3,seg=detail>1?16:(fine?8:12),phase=angle*2;
     // A ragged, drooping fan, with snow tucked in from its outer lip.
     const side=[];
     for(let j=0;j<seg;j++){
       const a=j*TAU/seg,x=cos(a),z=sin(a),point=j%2;
       const scale=.824+.116*point+.144*sin(3*a+phase)+.082*sin(5*a+angle)+rand()*.179;
       side.push([x*scale,z*scale,.084*sin(a+phase)+.101*rand()-.076*point,point]);
     }
     if(onlyFines!==fine&&detail<=1)return;
     // Keep the fan attached at its centre. Only the outer needles droop.
     const tilt=.119+.085*cos(phase),skew=.091*sin(angle*3.45);
     const puff=.96+.16*cos(angle*3.9+pt[1])+(fine?.112:0);
     // Let the shader settle snow from the normal. Interpolating the
     // packed snow marker across a green edge used to make a brown seam.
     const tint=[.063,(detail>1?1.51:0)+.493+.218*cos(angle+phase),.143];
     const cs=cos(angle),sn=sin(angle);
     function ring(scale,y,nY,fluff=0){
       for(let [x,z,dy,point] of side){
         const d=scale*r*(1-fluff*.18*point),dx=cs*x-sn*z*.766,dz=sn*x+cs*z*.766;
         const drop=scale*(dy-x*tilt+z*skew)-.098*scale*scale;
         vert(plus(pt,d*dx,r*(y*puff+drop),d*dz),[dx*.82,nY-point*fluff*.146,dz*.82],tint);
       }
     }
     ring(.01,-.174,-1);ring(.72,-.146,-.83);ring(1.026,-.061,-.37);
     ring(.84,.117,.269,.62);ring(.49,.263,.68,1);ring(.013,.326,1,1);
     strip(start,seg,5);
   }
   const count=evergreen?10:habit===1?8:7;
   for(let j=0;j<count;j++){
     const f=(j+.2+rand()*.48)/count,level=1+f*2.75;
     const src=mix(levels[level|0],levels[(level|0)+1],level%1);
     const theta=yaw+j*2.39996+rand()*.55;
     const run=w*(.739-.173*f)*(.78+.26*rand())*(evergreen?.94:spread);
     const rise=h*(evergreen?.106:.231)*(.73+rand()*.47)*(habit===1?1.18:1);
     const knee=move(src,theta-.185,run*.48,rise*(evergreen?.163:.387));
     const bent=move(knee,theta+.238,run*.361,rise*.274),tip=move(bent,theta,run*.16,rise*.32);
     const weight=h*.011*(1.-f*.41);
     limb(src,knee,weight,weight*.71);limb(knee,bent,weight*.77,weight*.44);
     limb(bent,tip,weight*.48,weight*.229);
     if(evergreen){
       const size=w*(.345-.082*f)*(.94+.28*rand());
       needles(tip,theta,size,false);
       for(let k=0;k<3;k++){
         // Follow the actual two sections of the parent branch at the bend.
         const a=theta+(k===1?-.87:.88)+(k===2?.45:0);
         const b=k===2?mix(bent,tip,.44):mix(knee,bent,.25+.51*k);
         const bud=move(b,a,size*(.67+.318*rand()),size*(k===2?.19:.03));
         limb(b,bud,weight*.46,weight*.11,true);
         needles(bud,a,size*(.46+rand()*.303),true);
       }
     }else{
       for(let t=0;t<4;t++){
         const dir=theta+(t%2?1:-1)*(.554+.758*rand());
         const q=t===0?mix(src,knee,.64):t===1?knee:t===2?bent:tip;
         const length=(.155+.215*rand())*w*spread;
         const fork=move(q,dir,length*.62,h*(.038+.046*rand()));
         const bud=move(fork,dir-.432,length*.539,h*(.045+.07*rand())*(1-f*.31));
         limb(q,fork,weight*.515,weight*.253,t===0);
         limb(fork,bud,weight*.281,weight*.053,t===0);
         if(detail>0){
           for(let k=0;k<(detail>1?4:3);k++){
             const a=dir+(k%2?1:-1)*(.54+.82*rand());
             const root=k===0?mix(q,fork,.49):k===1?fork:k===2?mix(fork,bud,.69):bud;
             const b=move(root,a,(.056+.172*rand())*w,h*(.021+.064*rand()));
             limb(root,b,weight*(.236-k*.022),.003,true);
             if((detail>1||!mobile)&&k%2===0){
               const u=mix(root,b,.52);
               limb(u,move(u,a+.93,w*.069,h*.049),weight*.119,.0019,true);
             }
           }
         }
       }
     }
   }
   // The centre of the terminal fan encloses the actual leader.
   if(evergreen)needles(end,yaw+.69,w*.316,false);
 }
 function tree(p,h,w,conifer=true,fine=true){
   shadow(p,w*.65,h);
   bank(p,h*.093,h*.009,h*.066);
   winterTree(p,h,w*1.16,conifer?4:0,fine?3:2);
 }
 const glows=[];
 function lantern(p,h=1.05,w=.14,power=1){
  let a=plus(p,0,h,0),b=plus(a,0,w*1.41,0);
  tube(plus(p,0,-.075,0),a,w*.79,w*.67,charcoal,8);
  tube(a,b,w*.69,w*.76,lamp,9);
  ball(b,w*1.04,w*.34,w*1.04,charcoal,8,4);
  ball(plus(b,0,w*.28,0),w*1.04,w*.35,w*1.04,snow,8,4);
  glows.push([...plus(a,0,w*.66,0),power*2.36]);
  stain(p,4.25*power,4.25*power,0,.86,true);
 }
 function footsteps(fn,count,scale){
  for(let i=0;i<count;i++){
    let f=(i+.3)/count,[X,Y,Z]=fn(f),[dx,,dz]=fn(f+.01),sign=i%2?1:-1;
    let turn=Math.atan2(dx-X,dz-Z),a=turn+sign*.141,side=sign*.112*scale;
    let ctr=[X+cos(turn)*side,Y+.005,Z-sin(turn)*side];
    for(let [x,z,w,len]of [[0,-.038,.076,.086],[-.058,.055,.027,.033],[0,.083,.032,.042],[.058,.061,.026,.032]]){
     let p=plus(ctr,scale*(x*cos(a)+z*sin(a)),0,scale*(z*cos(a)-x*sin(a)));
     ball(p,w*scale,.008*scale,len*scale,print,8,2);
     tube(plus(p,-w*scale,.001,w*scale*.56),plus(p,w*scale*.51,.001,w*scale*.78),w*.156*scale,w*.12*scale,snow,4);
    }
  }
 }

 function gate(){
  let gp=(x,y,z)=>G(x*1.2,y*1.2,z*1.2);
  for(let z of [-.98,.98]){
   for(let [x,y,u,v] of [[-9.6,.15,0,9.05],[0,9.05,8.35,1.95],[9.55,12.35,11.35,12.35],[9.55,14.35,11.35,14.35],[5.15,16.6,9.55,16.6]]){
     const a=gp(x,y+.04,z),b=gp(u,v+.04,z);
     const len=Math.hypot(u-x,v-y),n=Math.ceil(len*2.65);
     let prev=a,r=.164;
     for(let i=1;i<=n;i++){
       let at=mix(a,b,i/n),R=.156+rand()*.088;
       at[1]+=rand()*.058;tube(prev,at,r,R,snow,9);
       if(i===n||rand()<.56)ball(at,R*1.42,R*1.05,R*1.23,snow,8,5,.15);
       prev=at;r=R;
     }
   }
  }
  for(let side of [-1,1]){
    const base=gp(side*8.9,0,0);stain(base,4.5,3.73,.105,.85);
    for(let x of [-1.5,1.5])for(let z of [-1.9,1.9]){
      const a=gp(side*8.9+x,.9,z);ball(a,.243,.124,.244,snow,9,5,.105);
    }
    for(let i=0;i<12;i++){
      const a=gp(side*8.9+rand()*3.8-1.9,.113,-2.06+rand()*.3);
      bank(a,.65,.14+rand()*.22,.61);
    }
    for(let z of [-1.74,1.67]){let p=gp(side*8.9,.274,z);glows.push([...p,4.55]);stain(p,4.45,4.69,0,1,true);}
    for(let i=0;i<3;i++)lantern(G(side*7.02,0,3.1+i*5.4),.68,.105,.74);
  }
  for(let i=0;i<6;i++){
    const z=-27+i*17;
    let a=G(-15.8,5.72,z);glows.push([...a,4.26]);stain(a,7.53,6.45,0,.76,true);
    ridge(G(-16.84,5.86,z),G(-14.76,5.86,z),.12);
    tube(G(-16.72,5.701,z),G(-14.88,5.701,z),.071,.071,lamp,8);
  }
  for(let [u,v,h,r,f]of [[-19.4,-12,13,3.87,1],[-18,-5,8.34,2.55,0],[-17.5,5,9.84,2.83,1],[-17.4,13,8.4,2.41,0],[-17,24,9,3,1],[19,-10.1,10.2,3,1],[19,0,8.7,2.54,0],[20.8,11,9.2,3,1],[22,19,8.1,2.2,0]]){
     tree(G(u,0,v),h,r,!!f,v<8);
  }
  for(let j=0;j<2;j++)for(let i=0;i<48;i++){
    let p=G(j?-16.84:16.15,.02,i-17);
    bank(p,1.03+rand()*.62,.19+rand()*.42,.97+rand()*.8);
  }
  for(let i=0;i<11;i++)stain(G(3.1+i*1.25,0,1.5),3.6,1.31,.24,.184);
  footsteps(f=>[-318.93-1.75*sin(f*3.62)-f*.8,88.66,843.31-15.71*f],31,1.07);
   for(let i=0;i<16;i++){
     let a=i*2.4;
     stain(G(-8+cos(a)*4,0,-21+sin(a)*6),6.92,1.25+rand(),-.31,.17);
     stain(G(13+cos(a)*3,0,-17+sin(a)*8),5.44,1.83,-.31,.121);
   }
   finish('gate');
 }
 function shore(){
   for(let [i,o]of s.metadata.jaha82.trees.entries()){
     tree([o.x,o.y,o.z],o.h*(i===5?1.957:i===1?1.546:1.39),o.r*(i===5?1.93:i===1?1.49:1.36),[1,3,5].includes(i),!mobile||i===5||i===1);
   }
   for(let [x,z,h]of [[30.824,191.23,7.3],[38.203,179.685,7.3],[32.105,186.815,8.9],[34.802,193.876,10],[44.326,191.341,7.7]]){
     let y=c.world.floorAt(x,z,90);
     tree([x,y,z],h,h*.36,false,!mobile);
   }
   for(let [x,z]of [[-7,180.9],[-3.7,177.8],[.37,173.5],[6.7,171.4],[12.4,169.6],[18,167.7],[22.48,168.1],[26,174.1],[28.5,181.5],[20.4,186.9],[14.5,191],[8.6,195.5],[2.77,199.2]]){
     const y=c.world.floorAt(x,z,94);
     lantern([x,Math.max(y,88.84),z],.72,.119,.98);
   }
   finish('shore');
 }
 function lawn(){
   const pos=A(9.47,0,13.5),S=(u,h,z)=>A(9.47-u,h,13.5+z);
   shadow(pos,1.65,2.61);stain(S(1.63,0,-.85),3.7,.97,-.04,.55);
   ball(S(0,.647,0),.824,.817,.795,snow,24,15,.04);
   ball(S(0,1.778,0),.589,.563,.588,snow,24,16,.034);
   for(let a of [-1,1]){
     ball(S(a*.188,1.882,-.55),.046,.055,.043,charcoal,10,6);
     let o=S(a*.63,.947,0),q=S(a*1.18,1.401,.06);
     branch(o,q,.049,.034);branch(q,S(a*1.53,1.48,.023),.035,.014);
     branch(q,S(a*1.308,1.73,.055),.033,.014);
   }
   for(let a of [-2,-1,0,1,2])ball(S(a*.076,1.583+a*a*.017,-.542),.024,.023,.028,charcoal,7,4);
   for(let h of [.51,.79,1.046])ball(S(.067,h,-.793+(h-.53)**2*.397),.049,.05,.048,charcoal,8,5);
   tube(S(0,1.77,-.49),S(-.171,1.76,-.984),.107,.008,rgb('f17227'),13);
   ball(S(0,1.36,0),.576,.134,.584,navy,18,8);
   ridge(S(-.326,1.334,-.32),S(-.408,1.02,-.594),.107,.113,navy);
   ridge(S(-.408,1.02,-.594),S(-.66,.794,-.64),.118,.116,navy);
   footsteps(f=>A(9.21-3.15*sin(f*3.33)-f*4.31,0,5+21.9*f),32,1.69);
   for(let side of [-1,1]){
     for(let v of [29,35,39,44])lantern(A(side*(v===29?12.56:12.17),v<35?0:(v-34)*.18,v),1,.163,1.61);
     for(let u of [19,29,39,46]){
       let p=A(side*u,0,26.81);
       lantern(p,.876,.169,1.38);
       for(let i=0;i<10;i++){
         let q=A(side*(u+rand()*5-2.5),.24,29.73+rand()*3);
         bank(q,1.44+rand()*.9,.45+.52*rand(),1.868);
       }
       stain(A(side*u,0,28),6.2,2.48,.72,.51);
     }
   }
   for(let m of s.meshes)if(m.name.startsWith('beanbag97-')){
     let p=m.getBoundingInfo().boundingBox.centerWorld.asArray();stain(p,1.764,1.442,.281,.72);
   }
   // An overhanging branch grows from the left planting bed, outside the stair approach.
   const root=A(29,0,30),tr=A(29.4,12,30.4),bend=A(25.5,19.4,31.3),crown=A(24.7,25.2,32);
   branch(root,tr,.58,.385);branch(tr,bend,.385,.275);
   for(let j=0;j<5;j++){
     const h=10.2+j*1.91,point=j===0?mix(root,tr,.851):mix(tr,bend,(h-12)/7.4);
     const dir=j*2.45,crook=plus(point,cos(dir)*3.7,3.65,sin(dir)*3.8);
     const up=plus(crook,cos(dir+.4)*3.82,5.26,sin(dir+.4)*3.94);
     branch(point,crook,.235,.154,true);branch(crook,up,.174,.087,true);
     for(let k=0;k<4;k++){
       let a=mix(crook,up,k/4),d=dir+(k%2?1:-1),v=plus(a,cos(d)*3.17,1.42+rand()*1.7,sin(d)*3.2);
       branch(a,v,.111,.043,true);
       for(let i=0;i<4;i++)branch(mix(a,v,.43+i*.16),plus(v,1.6*sin(i*2.),rand()*2.4,cos(i*2.45)*2.),.056,.013,i%2===0);
     }
   }
   branch(bend,crown,.275,.132,true);
   for(let i=0;i<8;i++){
    let a=i*2.4;
    let base=mix(bend,crown,i/8),join=A(22-2.6*sin(a),23.76+i*.72,31+3*cos(a));
    let tip=plus(join,1.3*cos(a)-5,1.57+rand()*2.57,-3+sin(a));
    branch(base,join,.167,.123,true);branch(join,tip,.136,.075,true);
    for(let j=0;j<6;j++){
     let start=mix(join,tip,j/6),end=plus(start,-1.35-1.7*rand(),1.8*rand()-.41,-2.35+2.5*rand());
     branch(start,end,.074,.028,true);
     for(let k=0;k<4;k++){
       let spot=mix(start,end,k/4);branch(spot,plus(spot,-1.1*rand(),rand()*1.46-.52,.87*sin(k)),.028,.006,k<2);
     }
    }
   }
   for(let i=0;i<8;i++){
     stain(A(12+rand()*12,0,rand()*17),9.4,3.41,-.48,.244);
     stain(A(-19-rand()*8,0,23+rand()*5),8.4,3.1,.267,.255);
   }
   finish('lawn');
 }
 function knit(){
   sol=c.player.getChildMeshes().find(m=>m.name==='3NU-sol');
   if(!sol||!c.rig.head?.parent)return;
   for(let j=0;j<3;j++)for(let i=0;i<32;i++){
    let Q=u=>[.292*cos(u),.632+.038*j+.017*sin(u+.5),.028+.272*sin(u)];
    tube(Q(i*TAU/32-.018),Q((i+1)*TAU/32+.018),.055,.055,j===0?rgb('a61a2b'):crimson,8);
   }
   let tip=[-.618,.471,.143],top=[-.26,.672,.111];
   for(let n of [-1,0,1]){
    let a=plus(top,0,n*.039,0),b=plus(tip,0,n*.039,0);
    tube(a,b,.048,.047,crimson);tube(mix(a,b,.75),mix(a,b,.82),.05,.05,rgb('ffb68e'));
    tube(b,plus(b,-.06,-.025+rand()*.02,0),.018,.013,rgb('e24845'));
   }
   ball(top,.126,.121,.102,crimson,12,7);
   scarf=finish('scarf',surface(9,true),true);scarf.parent=c.rig.head.parent;
 }
 gate();shore();lawn();knit();
 // Keep one draw per existing hedge strip. Three offset, rounded crowns
 // follow each original planting position, fitting inside its width.
 const seasonalPlanting=new Set();
 function plantBeds(){
   const state=seed;
   for(const m of s.meshes.slice()){
     if(m.metadata?.lawnTrees?.length)seasonalPlanting.add(m);
     const sites=m.metadata?.hedgeSites||m.metadata?.lawnShrubs;
     if(!sites?.length)continue;
     seasonalPlanting.add(m);
     for(const [x,y,z,r,h,a,b,depth=r] of sites){
       const hue=rand(),scale=.79+.34*rand();
       const tint=f=>[.137+.172*f,.373+.127*f,.238-.045*f];
       // Angle each group along its bed. Offset the side sprays, including
       // their height, so the snow line doesn't repeat from bush to bush.
       for(const side of [0,-1,1]){
         const t=side?(.384+.13*rand()):.78;
         const u=r*(rand()-.5)*(side?1.16:.26),v=depth*(side*.36+(rand()-.5)*.23);
         const radius=h*scale*(side?.32+.231*rand():.608);
         const base=[x+a*u-b*v,y+radius*.75,z+b*u+a*v];
         const start=P.length;
         ball(base,r*t,radius,depth*t*.95,tint(side?.53*hue+.47*rand():hue),side?7:8,side?4:5,.34);
         for(let i=start;i<P.length;i+=3){
           const dx=P[i]-base[0],dz=P[i+2]-base[2],nx=N[i],nz=N[i+2];
           P[i]=base[0]+dx*a-dz*b;P[i+2]=base[2]+dx*b+dz*a;
           N[i]=nx*a-nz*b;N[i+2]=nx*b+nz*a;
         }
       }
     }
     finish('bed-'+m.name,surface(3.25,true));
   }
   seed=state;
 }
 plantBeds();
 let head=c.rig.head;

 // Use the original tree transforms, including the phone-specific clearance
 // and density rules. Read them once before the first frame, then restore
 // range without requesting any remote geometry or writing a setting.
 function collectTrees(){
   const groups=Array.from({length:5},()=>[]),range=c.viewDistance98,old=range.level;
   const add=(i,x,y,z,w,h,depth=w,angle=x*.32+z*2.04)=>{
     if(!Number.isFinite(x+y+z+h+w+depth+angle))return;
     // Vary neighbouring silhouettes without moving their roots or making
     // more meshes. Both the near twigs and the base use this exact matrix.
     const breeze=sin(x*1.41-z*.73),turn=cos(x*.73+z*1.87);
     const h0=w/3.4*(.957+.043*turn),h1=h/8.4*(1+.044*breeze),h2=depth/3.4*(.964-.036*turn);
     const dir=angle+.355*breeze;
     groups[i].push([h0*cos(dir),0,-h0*sin(dir),0,h1*.026*turn,h1,h1*.023*breeze,0,h2*sin(dir),0,h2*cos(dir),0,x,y,z,1]);
   };
   try{
     if(old!==5){range.set(5,false);range.update(performance.now(),true);}
     for(let m of s.meshes)if(m.metadata?.forest144){
       const i=({zelkova:0,oak:0,ginkgo:1,hornbeam:2,ash:2,maple:2,pine:3,'red-pine':4})[m.name.slice(12)];
       for(let M of m.thinInstanceGetWorldMatrices()){
         const a=M.asArray(),x=a[12],y=a[13],z=a[14];
         if(x>29&&x<45&&z>178&&z<196)continue;
         add(i??0,x,y,z,Math.hypot(a[0],a[2]),a[5]*1.012,Math.hypot(a[8],a[10]),Math.atan2(a[8],a[10]));
       }
     }
   }finally{if(old!==5){range.set(old,false);range.update(performance.now(),true);}}
   const forest=groups.reduce((n,g)=>n+g.length,0);
   for(const m of seasonalPlanting){
     let i=0;
     for(const [x,y,z,h] of m.metadata.lawnTrees||[])add(i++%3,x,y,z,2.49,h+1.27);
   }
   const nav=c.nav,lib=nav.library17;
   for(let [i,[a,b,h]] of (lib.acro39?.trees||[]).entries()){
      let x=lib.origin[0]+lib.u[0]*a+lib.v[0]*b,z=lib.origin[1]+lib.u[1]*a+lib.v[1]*b;
      const y=win.Acro39.ground(lib,x,z);
      if(Number.isFinite(y))add(i%4===1?3:i%3,x,y,z,h*.51,h*1.29);
   }
   for(let [i,q] of (nav.pungsan48?.trees||[]).entries())add(i%3,q.x,q.y,q.z,q.r,q.h);
   for(let [i,q] of (nav.humanities45?.trees||[]).entries())add(i%3,q.x,q.y,q.z,q.crown,q.height);
   for(let [i,q] of (nav.arts78?.trees||[]).entries())add(q.pine?3:i%3,q.x,c.world.terrain(q.x,q.z),q.z,q.r,q.h);
   // The spillway's solid trunks are part of the revetment mesh. Keep
   // those and grow fine branch fans directly out of their existing forks.
   const plan=[[0,2.45,1.27,.43],[2,2.98,-.8,.29],[1,2.5,1.61,.36],[3,2.33,.85,.29],
     [0,2.03,2.84,.41],[2,2.41,-1.8,.36],[1,1.9,.65,.3],[0,2.14,-1.61,.36],
     [0,2.38,-2.31,.4],[1,2.2,.48,.31],[3,3.14,-.98,.36],[2,2.68,1.26,.38],
     [2,2.72,.77,.31],[1,2.5,1.1,.37]];
   for(const [i,[x,z,h]] of (win.Waterfall73?.spec.treeRelocation.replacements||[]).entries()){
     const [type,r,dir,start]=plan[i],a=dir-Math.atan2(.21693,.976187);
     const bend=(p,d,w,k)=>plus(p,w*cos(d),k,w*sin(d));
     const p=[x,c.world.terrain(x,z)-.1,z],fork=bend(p,a,.232,h*(start+.002));
     const el=bend(fork,a,r*(type===0?.21:.16),h*(.63-start)),lead=bend(el,a-1.44,r*.135,h*.27);
     for(let j=0;j<9;j++){
       const t=j/9,at=t<.55?mix(fork,el,t/.55):mix(el,lead,(t-.55)/.45),azimuth=a+2.38*j;
       const mid=bend(at,azimuth,r*(.46-.13*t),h*(.06+rand()*.04));
       const end=bend(mid,azimuth+.36,r*(.32-.19*t),h*(.09+rand()*.06));
       branch(at,mid,.087,.058,true);branch(mid,end,.062,.027,true);
       for(let k=0;k<5;k++){
         const start=k<2?mid:end,d=azimuth+(k-2)*.71+rand()*.46;
         const tip=bend(start,d,r*(.24+.21*rand()),h*(.041+.094*rand()));
         branch(start,tip,.041,.014,k<2);
         if(type!==0){
           for(let l of [-1,1])branch(mix(start,tip,.42+.32*rand()),bend(tip,d+l*(.8+rand()),r*(.08+.19*rand()),h*(.01+.047*rand())),.018,.002);
         }else if(k<4){
           ball(tip,r*.277,r*.123,r*.292,pine,7,4,.23);
           ball(plus(tip,0,.084*r,0),r*.273,r*.098,r*.277,snow,7,4,.25);
         }
       }
     }
   }
   finish('falls-forks',surface(9,true));
   return {groups,forest};
 }
 const {groups:trees,forest}=collectTrees();
 // Every species has a shared trunk/canopy and a short-range twig pass.
 // Both use the same random sequence, so twigs always meet their parent.
 const batches=[],blocks=new Map();
 function instances(label,rows,material,reach){
   if(!rows.length){P=[];I=[];N=[];K=[];return;}
   const mesh=finish(label,material,true);
   const stream=new Float32Array(rows.length*16);
   mesh.alwaysSelectAsActiveMesh=true;mesh.isVisible=false;mesh.doNotSyncBoundingInfo=true;
   mesh.thinInstanceSetBuffer('matrix',stream,16,false);
   mesh.thinInstanceCount=0;
   // Share one spatial index per species across the two detail levels.
   let cells=blocks.get(rows);
   if(!cells){
     cells=new Map();blocks.set(rows,cells);
     for(const row of rows){
       const id=Math.floor(row[12]/64)*512+Math.floor(row[14]/64);
       if(!cells.has(id))cells.set(id,[]);
       cells.get(id).push(row);
     }
   }
   batches.push({mesh,stream,cells,reach});
 }
 const savedSeed=seed;
 for(let [i,rows] of trees.entries()){
   for(let fine of [false,true]){
     seed=30771+i*529;
     winterTree([0,0,0],8.4,3.4,i,1,fine);
     instances('grove-'+i+(fine?'-tips':''),rows,surface(3,true),fine?(mobile?42:68):(mobile?164:272));
   }
 }
 seed=savedSeed;
 let lastX=-1e4,lastZ=-1e4,lastLevel=0,lastBand=-1;
 function focusGroves(pos){
   const level=c.viewDistance98.level;
   const band=pos.y>158?2:pos.y>135?1:0;
   if(level===lastLevel&&band===lastBand&&(lastX-pos.x)**2+(lastZ-pos.z)**2<49)return;
   lastBand=band;
   lastLevel=level;lastX=pos.x;lastZ=pos.z;
   const limit=[82,144,221,419,620][level-1];
   for(let g of batches){
     const {mesh,stream,cells}=g;
     if(!winter&&mesh.name!=='winter-post'){mesh.isVisible=false;continue;}
     // Airborne views need distant silhouettes, never close-up twigs.
     const tips=g.reach<80;
     const reach=Math.min(limit,tips?(band?0:g.reach):g.reach+band*(mobile?23:69));
     let i=0;
     if(!reach){mesh.isVisible=false;mesh.thinInstanceCount=0;continue;}
     for(let x=Math.floor((lastX-reach)/64);x<=Math.floor((lastX+reach)/64);x++){
       for(let z=Math.floor((lastZ-reach)/64);z<=Math.floor((lastZ+reach)/64);z++){
         const rows=cells.get(x*512+z);
         if(rows)for(const row of rows)if((row[12]-lastX)**2+(row[14]-lastZ)**2<reach*reach)stream.set(row,16*i++);
       }
     }
     mesh.isVisible=i>0;
     mesh.thinInstanceCount=i;
     if(i){
       if(mesh.thinInstancePartialBufferUpdate)mesh.thinInstancePartialBufferUpdate('matrix',stream.subarray(0,16*i),0);
       else mesh.thinInstanceBufferUpdated('matrix');
     }
   }
 }
 // Warm pools from existing stage fittings and the stair rail, plus a
 // short row of low, snow-capped marker lights along the spillway bank.
 // The lanterns on winter-only scenery leave with the scenery.
 const winterLamps=glows.length;
 const accents=[];
 function mark(point,r){
   glows.push([...point,r]);accents.push([point[0],point[2],r]);
 }
 function stage(u,d,h){return [302+.7599342*u+.65*d,88.65926+h,-66+.65*u-.7599342*d];}
 for(let i=-6;i<=6;i++){
   const u=i*1.43,h=5.86*Math.sqrt(1-(u/12)**2)-.48;
   const point=stage(u,4.48,h);
   ball(point,.145,.117,.086,lamp,7,4);mark(point,1.42);
 }
 for(let side of [-1,1])for(let i=0;i<5;i++){
   const q=stage(side*(4.56+i*.78),13.5+i*4.5,0);
   q[1]=c.world.floorAt(q[0],q[2],93);
   lantern(q,.42,.086,.78);accents.push([q[0],q[2],1.66]);
 }
 finish('stage');
 const lib=c.nav.library17;
 for(let u of [36.82,61.18,69.82,94.18]){
   for(let v of [120,111,102,94,89]){
     const x=lib.origin[0]+lib.u[0]*u+lib.v[0]*v,z=lib.origin[1]+lib.u[1]*u+lib.v[1]*v;
     const y=win.Acro39.ground(lib,x,z);
     if(!Number.isFinite(y))continue;
     lantern([x,y,z],.488,.083,.74);accents.push([x,z,1.65]);
   }
 }
 finish('stair');
 for(let [x,z] of [[79.7,-586.8],[85.3,-586.85],[90.58,-586.2],[94.41,-583.96],[95.19,-591.18],[88.69,-591.4],[82.26,-591.89]]){
   let y=c.world.terrain(x,z);if(c.world.blocked(x,z,.28,y))continue;
   lantern([x,y,z],.51,.093,.83);accents.push([x,z,2.01]);
 }
 finish('spillway');
 for(let [x,z,h] of win.Waterfall73.spec.treeRelocation.replacements){
   const y=c.world.terrain(x,z);
   bank([x,y,z],h*.095,h*.039,h*.082);
 }
 finish('bank');
 // One campus texture for blue shadows (R), pools of light (G), and the
 // compacted walking / driving lanes (B). No extra lights per fragment.
 const lamps=[],routes=c.nav.roads,ring=win.RingRoad33.alignment(c.nav.ring33.route,true);
 // A roadside is eligible only if the whole base is outside every actual
 // carriageway, paved path and stair polygon, including junction flares.
 function makeClearance(){
   const grid=new Map(),key=(x,z)=>Math.floor(x/24)*512+Math.floor(z/24);
   const put=(x,z,item)=>{let id=key(x,z);if(!grid.has(id))grid.set(id,[]);grid.get(id).push(item);};
   for(let poly of c.nav.surfaces){
     if(!/^(road|steps|path|parking|artsWalk139|artsDrive139|water|bank|turf|clay|track|lawn)$/.test(poly.kind)||!poly.outer?.length)continue;
     let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
     for(let [x,z] of poly.outer){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);}
     for(let i=Math.floor((l-.46)/24);i<=Math.floor((r+.46)/24);i++)
       for(let j=Math.floor((t-.46)/24);j<=Math.floor((b+.46)/24);j++)put(i*24,j*24,{poly,l,r,t,b});
   }
   for(let g of trees)for(let m of g)put(m[12],m[14],{m});
   return function occupied(x,z){
     for(let u of [-2.24,2.24])for(let v of [-2.24,2.24]){
       for(let {m} of grid.get(key(x+u,z+v))||[])if(m&&(m[12]-x)**2+(m[14]-z)**2<2.22**2)return true;
     }
     for(let {m,poly,l,r,t,b} of grid.get(key(x,z))||[]){
       if(m)continue;
       if(x<l-.46||x>r+.46||z<t-.46||z>b+.46)continue;
       if(win.WalkCore.inside(x,z,poly.outer)&&!poly.holes?.some(h=>win.WalkCore.inside(x,z,h)))return true;
       for(let i=0,n=poly.outer.length;i<n;i++){
         if(win.WalkCore.segment(x,z,poly.outer[i],poly.outer[(i+1)%n]).d<.46)return true;
       }
     }
     return false;
   };
 }
 let occupied=makeClearance();
 function lampAt(x,z,y,scale,angle){
   if(lamps.some(m=>(m[12]-x)**2+(m[14]-z)**2<21*21))return;
   if(!Number.isFinite(y)||c.world.blocked(x,z,.76,y))return;
   const trail=c.world.roadAt(x,z);
   if(trail&&trail.d<1.69)return;
   if(Math.abs(y-c.world.terrain(x,z))>.39)return;
   if(occupied(x,z)||Math.abs(x+319)<28&&Math.abs(z-820)<53)return;
   const X=scale*cos(angle),Z=scale*sin(angle);
   lamps.push([X,0,-Z,0,0,scale,0,0,Z,0,X,0,x,y,z,1]);
   glows.push([x,y+3.52*scale,z,scale*4.78]);
 }
 function lightRoad(route,off,interval,scale){
   let n=0;
   for(let d=interval*.45;d<route.length;d+=interval){
     const sign=++n%2===0?1:-1;
     for(let side of [sign,-sign]){
       const {x,z,tx,tz}=route.at(d,side*off);
       const old=lamps.length;
       lampAt(x,z,c.world.terrain(x,z),scale,Math.atan2(tx,tz));
       if(lamps.length!==old)break;
     }
   }
 }
 lightRoad(ring,9.54,31,1.21);
 for(const road of routes){
   if(road.category==='steps'||road.p.length<2||road.width>10||!road.p.every(p=>p.slice(0,2).every(Number.isFinite)))continue;
   let length=0;
   for(let i=1;i<road.p.length;i++)length+=Math.hypot(road.p[i][0]-road.p[i-1][0],road.p[i][1]-road.p[i-1][1]);
   const path=road.category==='path';
   if(length<(path?32:28)||path&&road.width<2.8)continue;
   lightRoad(win.RingRoad33.alignment(road.p),road.width*.5+1.06,path?45:43,path?.674:.924);
 }
 occupied=null;
 // A compact uplight mounted between two metal collars. All posts are
 // render-only. Ground tests above exclude centre lines and doorways.
 tube([0,-.22,0],[0,.42,0],.139,.108,charcoal,7);
 tube([0,.41,0],[0,3.29,0],.088,.061,navy,7);
 tube([0,3.27,0],[0,3.36,0],.064,.187,charcoal,8);
 tube([0,3.36,0],[0,3.696,0],.148,.177,lamp,8);
 tube([0,3.696,0],[0,3.747,0],.236,.226,charcoal,8);
 ball([0,3.75,0],.237,.069,.237,snow,8,4);
 instances('post',lamps,surface(9,true),mobile?153:221);
 function bakeField(){
   const g=campusMap.getContext(),size=campusMap.getSize();
   g.fillStyle='black';g.fillRect(0,0,size.width,size.height);
   const sx=size.width/spanX,sz=size.height/spanZ;
   g.setTransform(sx,0,0,sz,-bounds[0]*sx,-bounds[1]*sz);
   g.lineCap='round';g.lineJoin='round';
   function trace(pts,dx=0,dz=0){
     g.beginPath();g.moveTo(pts[0][0]+dx,pts[0][1]+dz);
     for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0]+dx,pts[i][1]+dz);
   }
   function lane(line,width,intensity){
     trace(line);
     g.strokeStyle='rgb(0,0,'+Math.round(intensity*255)+')';g.lineWidth=width;g.stroke();
   }
   // The existing blue channel doubles as a clearance mask. Paint the
   // real courtyards and their holes first, then the busier through-routes.
   g.fillStyle='rgb(0,0,135)';
   for(const area of c.nav.surfaces){
     if(!/^(plaza|parking|rearPaving|finishStone45|artsWalk139|artsDrive139|brick84|steps)$/.test(area.kind))continue;
     trace(area.outer);g.closePath();
     for(const loop of area.holes||[]){
       g.moveTo(...loop[0]);for(let i=1;i<loop.length;i++)g.lineTo(...loop[i]);g.closePath();
     }
     g.fill('evenodd');
   }
   for(let r of routes)if(r.p.length>1){
     lane(r.p,r.width*.90,.35);lane(r.p,r.width*.65,.76);
   }
   const ringPts=c.nav.ring33.route;
   lane(ringPts,14.1,.58);lane(ringPts,12.87,.76);
   for(let side of [-1,1])for(let gap of [1.06,2.34,4.4,5.68]){
     const pts=[];
     for(let d=0;d<=ring.length;d+=2){const {x,z}=ring.at(d,gap*side);pts.push([x,z]);}
     lane(pts,.66,.998);
   }
   g.globalCompositeOperation='lighter';
   for(let b of c.data.renderBuildings){
     if(!b.p?.length||b.urban)continue;
     const h=Math.min(37,b.h||10);
     const sign=b.center[1]>620?-1:1;
     for(let step of [.12,.3,.48]){
       trace(b.p,h*step*(sign===1?.44:-1.),h*step*(sign===1?1:.26));
       g.closePath();g.fillStyle='rgb(27,0,0)';g.fill();
       g.strokeStyle='rgb(8,0,0)';g.lineWidth=2.7;g.stroke();
     }
     trace(b.p);g.closePath();
     // Green carries indirect window light. Share the three short-range
     // strokes with building shadows and add a faint falloff on the snow.
     for(const [w,r,v] of [[1.45,17,9],[3.21,17,13],[6.98,17,12],[12.7,0,9],[19.8,0,5]]){
       g.lineWidth=w;g.strokeStyle='rgb('+r+','+v+',0)';g.stroke();
     }
   }
   function disk(x,z,r,w,a){
     g.beginPath();g.ellipse(x,z,r,w,a,0,TAU);g.fill();
   }
   for(const bed of seasonalPlanting){
     g.fillStyle='rgb(77,0,0)';
     for(const [x,y,z,r,h,a,b] of bed.metadata.hedgeSites||[])
       disk(x+.22,z+.46,r*.94,r*.83,Math.atan2(b,a));
   }
   for(let rows of trees)for(let m of rows){
      const x=m[12],z=m[14],h=m[5]*8.4,r=Math.hypot(m[0],m[2])*3.4;
      const a=z>620?2.89:1.22;
      g.fillStyle='rgb(157,0,0)';disk(x,z,1.28,1.15,a);
      g.fillStyle='rgb(36,0,0)';disk(x,z,r*.61,r*.61,a);
      g.fillStyle='rgb(81,0,0)';disk(x+h*.32*cos(a),z+h*.32*sin(a),h*.4,.56,a);
      g.fillStyle='rgb(47,0,0)';
      for(let k=0;k<5;k++){
        const b=a+k*2.4,d=.68*h;
        disk(x+d*cos(a)+r*.42*cos(b),z+d*sin(a)+r*.42*sin(b),r*.77,r*.44,b);
      }
   }
   for(let [x,z,h] of win.Waterfall73.spec.treeRelocation.replacements){
     g.fillStyle='rgb(81,0,0)';disk(x,z,1.24,1.09,0);
     g.fillStyle='rgb(47,0,0)';disk(x+h*.21,z+h*.46,h*.55,.57,1.18);
     g.fillStyle='rgb(36,0,0)';disk(x+h*.36,z+h*.72,h*.48,h*.31,1.14);
   }
   // Reuse a small radial falloff stamp for every light.
   const spot=document.createElement('canvas');spot.width=spot.height=64;
   const pen=spot.getContext('2d'),gradient=pen.createRadialGradient(32,32,0,32,32,32);
   for(let [t,v] of [[0,213],[.20,165],[.38,107],[.6,48],[.78,15],[1,0]])gradient.addColorStop(t,'rgb(0,'+v+',0)');
   pen.fillStyle=gradient;pen.fillRect(0,0,64,64);
   for(let [x,z,w] of accents){
     let r=w*2.12;g.drawImage(spot,x-r,z-r,r*2,r*2);
   }
   for(let m of lamps){
     let r=11.58*m[5];g.drawImage(spot,m[12]-r,m[14]-r,r*2,r*2);
   }
   g.resetTransform();g.globalCompositeOperation='source-over';campusMap.update(false);
 }
 bakeField();
 function air(snowing){
    const mat=shader(snowing?'flakes':'lamplight',airVS,airFS,['position','normal','color'],[],true);
    mat.setFloat('kind',+snowing);mat.disableDepthWrite=true;
    if(!snowing)mat.alphaMode=B.Engine.ALPHA_ADD;
    function sprite(p,r,seasonal=0){
      let a=P.length/3,b=rand();
      for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        P.push(...p);N.push(u,v,0);K.push(r,b,seasonal,1);
      }
      I.push(a,a+1,a+2,a,a+2,a+3);
    }
    if(snowing){
      for(let i=0;i<(mobile?495:1072);i++)sprite([rand()*32,rand()*22,rand()*32],.01+rand()*.02);
    }else glows.forEach(([x,y,z,r],i)=>sprite([x,y,z],r,+(i<winterLamps)));
    const m=finish(snowing?'drift':'glow',mat,true);
    m.alwaysSelectAsActiveMesh=true;
    return m;
 }
 const glow=air(false),flakes=air(true);
 const mirrorVP=B.Matrix.Identity();
 let lastMirror=-1e4,mirrorRev=-1,queued=false;
 function initPond(){
   water=shader('pond',pondVS,pondFS,['position']);
   mirror=new B.MirrorTexture('jaha-winter-mirror',mobile?{width:384,height:256}:{width:1024,height:684},s,false);
   mirror.mirrorPlane=new B.Plane(0,-1,0,88.67);
   mirror.refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
   mirror.renderList=[];

   water.setTexture('reflection',mirror);
   water.setMatrix('mirrorVP',mirrorVP);
 }
 initPond();
 function reflect(eye){
   const cam=s.activeCamera,delta=(eye.x-8)**2+(eye.z-184)**2;
   if((!night&&!winter)||delta>62*62||eye.y<88.62||!cam.isInFrustum(pondBox)){
     if(queued){const i=s.customRenderTargets.indexOf(mirror);if(i>=0)s.customRenderTargets.splice(i,1);queued=false;}
     return;
   }
   const vp=s.getTransformMatrix();
   const changed=mirrorRev!==revision||!queued;
   if(!changed&&(t-lastMirror<(mobile?.114:.041)||vp.equals(mirrorVP)))return;
   if(!queued){s.customRenderTargets.push(mirror);queued=true;}
   if(changed){
     mirrorRev=revision;
     mirror.renderList=s.meshes.filter(m=>{
      if(!m.isVisible||!m.isEnabled()||!m.material||m.material===water||m===flakes||m.hasThinInstances||!m.getTotalVertices()||m.material.alpha<.89)return false;
      if(m===sky||m===glow)return true;
      if(m.material===hills||!/^(?:building-|winter-shore|facade-|tour-architecture|west147|range99-.*building)/.test(m.name))return false;
      let b=m.getBoundingInfo().boundingBox,p=b.minimumWorld,q=b.maximumWorld;
      let d=mobile?48:72;
      return q.y>88.71&&p.x<9+d&&q.x>9-d&&q.z>184-d&&p.z<184+d&&q.x-p.x<225&&q.z-p.z<225;
     });
   }
   lastMirror=t;mirrorVP.copyFrom(vp);
   mirror.resetRefreshCounter();
 }
 const pondBox=new B.BoundingInfo(V(-12.2,88.35,167.25),V(28.68,88.91,201.72));
 pools.update(false);
 const nightFixtures=new Set(['winter-stage','winter-stair','winter-post','winter-spillway']);
 setAppearance(winter,!!night,true);
 // The mobile loader replaces individual blocks. Only revisit those meshes.
 const pending=new Set();
 let processed=s.meshes.length;
 const onAdd=res&&s.onNewMeshAddedObservable.add(m=>pending.add(m));
 const onRemove=res&&s.onMeshRemovedObservable.add(m=>{
   pending.delete(m);swapped.delete(m);hidden.delete(m);processed=Math.max(0,processed-1);
 });
 const before=s.onBeforeRenderObservable.add(()=>{
    if(!winter&&!night){pending.clear();processed=s.meshes.length;return;}
    if(res){
      // A tile can become visible just before Babylon delivers its deferred
      // mesh-added event. Cover the append range before drawing that frame.
      revision=res.geometryRevision();
      for(let i=processed;i<s.meshes.length;i++)transform(s.meshes[i]);
      processed=s.meshes.length;
      for(const m of pending)if(!m.isDisposed())transform(m);
      pending.clear();
    }
    const eye=viewer.copyFrom(s.activeCamera.position);
    t+=Math.min(en.getDeltaTime()*.001,.06);
    foot.copyFrom(c.player.position);foot.y-=.95;
    if(head!==c.rig.head){
      head=c.rig.head;
      if(scarf){created.splice(created.indexOf(scarf),1);scarf.dispose();scarf=null;}
      knit();
    }
    if(sol&&!sol.isVisible)foot.y=-500;
    water.setFloat('time',t);flakes.material.setFloat('time',t);
    if(mobile&&winter){
      // The pond can be in the margin of the library frustum, 150 m away.
      for(let i=0;i<3;i++){
        let m=created[i],p=m.getBoundingInfo().boundingSphere.centerWorld;
        m.isVisible=(eye.x-p.x)**2+(eye.z-p.z)**2<128*128;
      }
    }
    if(scarf)scarf.isVisible=winter&&!sol.isDisposed()&&sol.isEnabled()&&sol.isVisible&&sol.visibility>.35;
    glow.isVisible=!!night;
    reflect(eye);
    focusGroves(eye);
 });
 function dispose(){
   s.onBeforeRenderObservable.remove(before);
   if(onAdd)s.onNewMeshAddedObservable.remove(onAdd);
   if(onRemove)s.onMeshRemovedObservable.remove(onRemove);
   pending.clear();
   if(mirror){const i=s.customRenderTargets.indexOf(mirror);if(i>=0)s.customRenderTargets.splice(i,1);mirror.dispose();}
   restore();
   for(let m of created)m.dispose();
   for(let m of mats)m.dispose();
   for(let tex of own)tex.dispose();
   for(let [a,d,e] of skins){a.diffuseColor=d;a.emissiveColor=e;}
   s.fogColor=fog;for(let [l,v,p] of oldLights){l.diffuse=v;l.intensity=p;}
 }
 return {dispose,setAppearance,setNight(on){setAppearance(winter,!!on)},get winter(){return winter},refresh,views,mirror,
   counts(){return {forest,types:trees.map(g=>g.length),lamps:lamps.length,drawn:batches.map(b=>b.mesh.thinInstanceCount)}},get night(){return !!night},created,mats,swapped,hidden};
}
function mount(c,preview){
 if(c.environment158)return c.environment158;
 const prefs=win.NUSettings,controls=document.getElementById('campusAppearance158');
 const season=()=>prefs.read('season')==='winter',time=()=>prefs.read('timeOfDay')==='night';
 let scene=null;
 function sync(snow,dark){
   document.body.classList.toggle('night158',dark);
   for(const el of controls.querySelectorAll('input')){
     el.checked=el.value===(el.name==='season158'?(snow?'winter':'classic'):(dark?'night':'day'));
   }
 }
 function apply(winter,night){
   if(scene)scene.setAppearance(winter,night);
   else if(winter||night)scene=install(c,{...preview,winter,night,onChange:sync});
   else sync(false,false);
 }
 apply(preview?true:season(),preview?preview.night:time());
 controls.addEventListener('change',e=>{
   const radio=e.target;
   if(!radio.checked)return;
   prefs.write(radio.name==='season158'?'season':'timeOfDay',radio.value);
   apply(controls.querySelector('[value="winter"]').checked,controls.querySelector('[value="night"]').checked);
 });
 win.addEventListener('campus-settings-reset',()=>apply(true,false));
 c.environment158={get scene(){return scene}};
 return c.environment158;
}
win.Winter156={install,mount,views};
})(window);

// Only explicit loopback preview links bypass the regular launcher.
(function(win){
 if(!/^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname))return;
 const query=new URLSearchParams(location.search);
 if(!query.has('winter'))return;
 const w=win.Winter156;
 const labels = {
   gate: '정문',
   moa: '미술관',
   kyu: '규장각',
   art: '예술복합교육연구동',
   jaha: '자하연',
   library: '중앙도서관',
   acro: '아크로폴리스',
   sci: '자연대 보행로',
   field: '버들골 풍산마당',
   observ: '전파천문대',
   falls: '공대폭포',
   avenue: '순환로 가로수길',
   upper: '301동'
 };
 const entries = {
   gate: [-318.67995,843.7221],
   moa: [-222,760],
   kyu: [-131,434],
   art: [83,261],
   jaha: [-10.3,182.2],
   library: [-142,193],
   acro: [-74,85],
   sci: [-135,-52],
   field: [330,-94.4],
   observ: [240,-500],
   falls: [72,-581],
   avenue: [-164,-539],
   upper: [-5,-1120]
 };
 const spots=Object.keys(labels);
 w.enter=function(c,walk){
   const B=win.BABYLON,s=c.scene,cam=s.activeCamera,d=c.viewDistance98,res=c.residency123;
   if(w.preview){w.preview.reopen();return;}
   const backdrop=s.getMeshByName('sky-dome');
   const oldRange=d.level,banner=s.metadata.gateBanner153,initialBanner=banner?.id;
   const study=w.mount(c,{night:query.get('winter')==='night',mobile:!!res||matchMedia('(pointer:coarse)').matches}).scene;
   const css=document.createElement('style');
   css.textContent=`
    body.winterScene156 > :not(#world):not(#winter156){visibility:hidden!important;pointer-events:none!important}
    body.winterScene156 #world{pointer-events:none!important}
    #winter156{font-family:inherit;position:fixed;z-index:12000;inset:0;pointer-events:none;user-select:none;-webkit-user-select:none}
    #winter156 button,#winter156 .wBar{display:flex;align-items:center;justify-content:center;gap:4px;color:#f8fbff;border:1px solid #ffffff47;background:#0b213ed9;box-shadow:0 5px 23px #071b431f;border-radius:24px}
    #winter156 button{font:inherit;font-size:14px;font-weight:700;letter-spacing:-.025em;padding:0 16px;min-height:43px;cursor:pointer;touch-action:manipulation;pointer-events:auto;white-space:nowrap}
    #winter156 .wBar{padding:4px;pointer-events:auto}
    #winter156 .wBar button{border:0;background:none;box-shadow:none;min-height:37px}
    #winter156 .wBar button[aria-pressed=true],#winter156 button:hover{color:#0c2c56;background:#f1f8ff}
    #winter156 .wRow{position:absolute;display:flex;align-items:center;gap:9px;top:max(15px,env(safe-area-inset-top));left:50%;transform:translateX(-50%)}
    #winter156 .wTry{position:absolute;bottom:max(23px,calc(env(safe-area-inset-bottom) + 12px));left:50%;transform:translateX(-50%)}
    #winter156 .wHide{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));font-size:18px;padding:0;width:43px}
    #winter156 .wBack{position:absolute;right:max(16px,env(safe-area-inset-right));top:calc(65px + env(safe-area-inset-top));font-size:13px}
    #winter156 .wait{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:16px;background:#122448eb;color:white;font-weight:700;padding:15px;white-space:nowrap}
    #winter156 .wRow button{font-variant-numeric:tabular-nums}
    body:not(.playing) #winter156, #winter156 [hidden],#winter156.clean .wRow,#winter156.clean .wTry,#winter156.clean .wHide,body:not(.winterScene156) #winter156 :is(.wHide,.wTry,.wRow),body.winterScene156 #winter156 .wBack{display:none!important}
    @media(min-width:626px){#winter156 .wRow{left:max(18px,env(safe-area-inset-left));transform:none;align-items:flex-start;flex-direction:column;gap:7px}#winter156 .wTry{left:auto;right:max(18px,env(safe-area-inset-right));transform:none;bottom:max(16px,env(safe-area-inset-bottom))}}
    @media(max-width:625px){#winter156 .wRow{flex-wrap:wrap;justify-content:center;gap:8px;width:100%;padding:0 12px}#winter156 .wBar button{padding:0 13px;min-height:36px}#winter156 .wHide{right:10px;top:max(15px,env(safe-area-inset-top))}#winter156 .skyToggle{position:absolute;top:53px}}
    @media(max-width:349px){#winter156 .wBar button{padding:0 9px}}
   `;
   css.textContent+=`
    #winter156 .wPlace{display:flex;align-items:center;position:relative}
    #winter156 .wPlace:after{content:"";position:absolute;right:8px;width:6px;height:6px;transform:translateY(-2px) rotate(45deg);border-right:2px solid #c8ddf7;border-bottom:2px solid #c8ddf7;pointer-events:none}
    #winter156 #wPick{font:inherit;font-size:15px;font-weight:700;line-height:1.35;color:inherit;appearance:none;-webkit-appearance:none;text-align:center;text-align-last:center;padding:6px 21px 6px 4px;background:none;border:none;border-radius:17px;width:146px;min-height:36px;cursor:pointer;letter-spacing:-.03em}
    #winter156 #wPick option{color:#102c48;background:#f7fbff}
    #winter156 .wBar .wStep{font:400 26px/1 system-ui;padding:0 0 4px;width:37px}
    @media(max-width:370px){#winter156 .wRow{justify-content:flex-start}#winter156 #wPick{font-size:14px;width:134px}#winter156 .skyToggle{left:50%;transform:translateX(-50%)}}
   `;
   document.head.append(css);
   const menu=document.createElement('div');menu.id='winter156';
   menu.innerHTML='<div class="wRow"><div class="wBar" role="group" aria-label="겨울 풍경"><button class="wStep" data-step="-1" aria-label="이전 장소">‹</button><label class="wPlace"><select id="wPick" aria-label="겨울 캠퍼스 장소 선택">'+spots.map(k=>'<option value="'+k+'">'+labels[k]+'</option>').join('')+'</select></label><button class="wStep" data-step="1" aria-label="다음 장소">›</button></div><div class="wBar skyToggle" role="group" aria-label="시간"><button data-light="day">낮</button><button data-light="night">밤</button></div></div><button aria-label="화면을 누르면 메뉴가 다시 보여요" class="wHide" title="메뉴 숨기기">⛶</button><button class="wTry">직접 걷기　→</button><button class="wBack">겨울 풍경</button><div hidden role="status" class="wait"></div>';
   document.body.append(menu);
   let key,first,showing=false,last=0;
   const q=sel=>menu.querySelector(sel),loading=q('.wait');
   const update=()=>{
     q('#wPick').value=key;
     for(let b of menu.querySelectorAll('[data-light]'))b.setAttribute('aria-pressed',(b.dataset.light==='night')===study.night);
     const url=new URL(location.href);url.searchParams.set('winter',study.night?'night':'day');url.searchParams.set('spot',key);history.replaceState(history.state,'',url);
   };
   function pose(){
     const a=w.views[key],aspect=c.engine.getAspectRatio(cam);
     cam.mode=B.Camera.PERSPECTIVE_CAMERA;
     cam.position.set(...a.slice(0,3));cam.setTarget(new B.Vector3(...a.slice(3,6)));
     const span=key==='library'?1.3:1.073;
     cam.fov=2*Math.atan(Math.tan(a[6]*.5)*Math.max(1,span/aspect));
     if(backdrop&&!backdrop.isEnabled())backdrop.setEnabled(true);
     c.rig.visibility(key==='gate'?1:0);
     if(key==='gate')c.rig.actionPose('portrait151',.66);
   }
   function visit(place){
     showing=true;key=place;first=true;document.body.classList.add('winterScene156');banner?.set('off');
     loading.textContent=labels[key]+' 준비 중…';loading.hidden=false;
     const [x,z]=entries[key];c.player.position.set(x,c.world.floorAt(x,z,94)+.95,z);
     c.player.rotation.y=key==='gate'?Math.PI-c.nav.gate.plaza12.angle+.01:0;
     pose();d.set(key==='gate'?4:3,false);
     res?.setFocus([c.player.position,cam.position],d.level,performance.now(),true);
     res?.startStreaming();d.update(performance.now(),true);update();
   }
   q('#wPick').onchange=e=>visit(e.target.value);
   menu.onclick=e=>{
     let b=e.target.closest('button');if(!b)return;
     if(b.dataset.step)visit(spots[(spots.indexOf(key)+Number(b.dataset.step)+spots.length)%spots.length]);
     if(b.dataset.light){study.setNight(b.dataset.light==='night');update();}
     if(b.matches('.wHide'))menu.classList.add('clean');
     if(b.matches('.wTry')&&loading.hidden){
       showing=false;document.body.classList.remove('winterScene156');c.rig.visibility(1);
       banner?.set(initialBanner);d.set(oldRange,false);
       const a=w.views[key];
       walk({gate:3.046,jaha:2.25,library:2.32}[key]??Math.atan2(a[3]-a[0],a[5]-a[2]));
       document.querySelector('#world').focus({preventScroll:true});
     }
     if(b.matches('.wBack'))visit(key);
   };
   document.addEventListener('pointerdown',e=>{
     if(!showing||!menu.classList.contains('clean'))return;
     menu.classList.remove('clean');e.preventDefault();e.stopPropagation();
   },true);
   win.addEventListener('keydown',e=>{
    if(!showing||e.target.closest?.('button,select'))return;
    if(e.key==='Escape')menu.classList.remove('clean');
    if(e.code==='Space')menu.classList.toggle('clean');
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
   },true);
   w.preview={study,visit,reopen(){visit(key);},get key(){return key},get showing(){return showing},
     frame(){
       const now=performance.now();
       if(now-last<(res?31:15)&&!first)return;
       last=now;pose();d.update(now);
       if(res&&!res.ready()){if(res.failure())loading.textContent='연결을 확인한 뒤 다시 열어줘.';return;}
       s.render();
       if(first){first=false;loading.hidden=true;}
     }
   };
   visit(Object.hasOwn(labels,query.get('spot'))?query.get('spot'):'gate');
 };
 {
  function start(){
    const go=document.getElementById('freshStart146');
    if(win.Title105&&go&&!go.disabled&&go.getClientRects().length)go.click();
    else if(!document.body.classList.contains('playing'))setTimeout(start,100);
  }
  start();
 }
})(window);
