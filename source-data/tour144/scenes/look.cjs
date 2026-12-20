// Camera program for independent, silent landmark inserts. The tour renders the road live.
module.exports=function look(cue,local,span){
  const {world}=window.__campus,V=(...p)=>new BABYLON.Vector3(...p),portrait=false,duration=span,into=0;
  let eye,aim,fov=.85;
  const frames={
   45:[2,76,18],250:[-65,70,39],395:[-55,95,64],565:[-36,66,42],735:[-30,113,57],
   935:[50,57,19],1230:[42,19,16],1600:[-72,85,48],1960:[75,90,30],
   2270:[-103,84,62],2480:[-125,62,57],2640:[-82,68,46],2800:[-45,49,29],
   2970:[-26,9,4],3180:[-24,27,14],3460:[13,94,54],3740:[-115,68,68],4010:[75,52,43],
   4240:[-41,46,40],4440:[80,35,29],4650:[64,41,32],4880:[42,-75,7],5060:[8,65,19]
  };
    const [x,z]=cue.target,[dx,dz,dy]=frames[cue.s],u=clamp((local-into)/Math.min(span,duration-into),0,1);
    const angle=.23*(u-.5),k=(portrait?clamp(.73/aspect,1.15,1.75):1)*(1.055-.09*u);
    const ground=world.terrain(x,z),h=ground+cue.height;
    eye=V(x+(dx*Math.cos(angle)-dz*Math.sin(angle))*k,h+dy*k,z+(dz*Math.cos(angle)+dx*Math.sin(angle))*k);
    aim=V(x,h-(portrait?1:0),z);fov=portrait?1.09:.77;
    // The low exhibition wings and the dish vanish behind roofs or tree crowns from the orbit.
    const pan=2*u-1;
    if(cue.s===45){
     eye=V(-318+pan*4,94-1.7*pan,portrait?900:883);aim=V(-319,98.9,821);fov=portrait?1.16:.69;
    }else if(cue.s===735){
     // Library-local coordinates along the facade, across the roof and up.
     // Hold the main hall in the opening, then follow the glass to the pier.
     const library=(a,d,y)=>V(-13.932+.7264905*a-.6871765*d,88.6593+y,-46.323+.6871765*a+.7264905*d);
     if(local<5.7){
      const t=local/5.7;
      eye=V(x-46+17*t,h+68-14*t,z+122-17*t);
      aim=V(x+3,h+3+3*t,z-5-6*t);fov=.785;
     }else if(local<11.25){
      const t=(local-5.7)/5.55;
      eye=library(111-16*t,35-6*t,32-3*t);
      aim=library(65-8*t,14,34-2*t);fov=.79;
     }else{
      const t=(local-11.25)/(span-11.25);
      eye=library(156+6*t,55-12*t,29-10*t);
      aim=library(109+9*t,14,31-5*t);fov=.89;
     }
    }else if(cue.s===250){
     eye=V(-196+pan*5,108,441+2*pan);aim=V(-162,97.034,372);fov=portrait?1.24:.59;
    }else if(cue.s===565){
     eye=V(-64+pan*3,portrait?120:112,94+pan*3);aim=V(-32,91,69);fov=portrait?1.25:.82;
    }else if(cue.s===935){
     eye=portrait?V(-184+pan,121,-327+pan*2):V(-200-2*pan,106,-326+pan*4);aim=V(-240,portrait?101:100,-324);fov=portrait?1.376:.87;
    }else if(cue.s===1960){
     eye=portrait?V(-5.11-3*pan,134.2,-1212+pan):V(-47-4*pan,123-2*pan,-1244+3*pan);aim=V(-118,104,-1298);fov=portrait?1.16:.7;
    }else if(cue.s===2640){
     eye=portrait?V(-7+2*pan,130,-883+2*pan):V(21+2*pan,113,-877+2*pan);aim=portrait?V(57,105,-895):V(57.6,105.9,-893.9);fov=portrait?1.29:.97;
    }else if(cue.s===2800){
     eye=V(34+3*pan,111.5-2*pan,-538+2*pan);aim=V(60,100.8,-559);fov=portrait?1.15:.69;
    }else if(cue.s===3460){
     // From the stalls towards the shell, pull back to reveal the terraces.
     const l=u*u*(3-2*u);
     eye=V(327+17*l,94+25*l,-96-28*l);aim=V(302+6*l,91.8,-66-8*l);fov=portrait?1.21:.64+.17*l;
    }else if(cue.s===3740){
     eye=portrait?V(392.72+3*pan,173.14,324.04+3*pan):V(442+6*pan,136,273+5*pan);aim=V(498,93.8,215);fov=portrait?1.13:.90;
    }else if(cue.s===4240){
     // Along the west bank, keep both jets and the pavilion above the captions.
     eye=V(-12+4.6*u,91.5-.4*u,191.7+6.1*u);aim=V(19-.3*u,92.6-.4*u,178-5.4*u);fov=portrait?1.18:.73+.1*u;
    }else if(cue.s===4440){
     eye=portrait?V(166+2*pan,109,676+2*pan):V(176+2*pan,103,677+pan*4);aim=V(224.8,98,668);fov=portrait?1.341:.78;
    }else if(cue.s===4650){
     eye=portrait?V(-86.72+2*pan,96.04,647.28-4*pan):V(-68+2*pan,95.5-pan,639-5*pan);aim=V(-16,94,616);fov=portrait?1.16:.57;
    }else if(cue.s===4880){
     // Match the north end photograph: the sky gap under the long truss
     // is more apparent at pedestrian height than from the ring road.
     eye=portrait?V(-167+2*pan,92.8,763+pan):V(-172+1.9*pan,92.5-pan,770+pan);
     aim=V(-188.5,95.85,803);fov=portrait?1.25:.74;
    }else if(cue.s===2970){
     eye=V((portrait?87:83)+pan,portrait?90.52:91.8,-583-.5*pan);aim=V(104.5,portrait?92.6:91.8,-589.8);fov=portrait?1.19:.805;
    }else if(cue.s===3180){
     eye=V(247,96.752,-498+pan);aim=V(268,96.533,-494);fov=portrait?1.12:.6;
    }

  // Leave enough room around these long facades for the diagonal crop.
  // Keep the entrance visible above the caption panel in a narrow window.
  const setback={250:[1.16,3],565:[1.34,9],935:[1.42,10],2640:[1.42,10],4440:[1.32,13],4650:[1.45,12]}[cue.s];
  if(setback){
    eye=aim.add(eye.subtract(aim).scale(setback[0]));
    eye.y+=setback[1];fov*=1.08;
  }
  return {eye,aim,fov:2*Math.atan(Math.tan(fov/2)*1.157)};
}
