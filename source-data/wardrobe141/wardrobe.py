from kit import sections,stacked
import numpy as np
from math import pi
from clothes import dress as original
styles=['scarf','hood','varsity','winter','degree','photo']
def varsity_s(m,b,pt,sign,col):
    # Cut the felt along straight chamfers. Subdivide the face to follow the coat.
    upper=[(.36,.188),(.36,.359),(.219,.5),(-.219,.5),(-.36,.359),(-.36,.064),(-.245,-.051),(.151,-.142),(.151,-.265),(.113,-.303),(-.111,-.303),(-.151,-.263),(-.151,-.188)]
    outline=upper+[(-x,-y) for x,y in upper]
    ys=sorted(set(y for x,y in outline))
    poly=list(zip(outline,outline[1:]+outline[:1]))
    P=[];T=[]
    for low,high in zip(ys,ys[1:]):
        mid=(low+high)*.5
        def xpos(edge,y):
            (x1,y1),(x2,y2)=edge
            return x1+(x2-x1)*(y-y1)/(y2-y1)
        edges=sorted([e for e in poly if min(e[0][1],e[1][1])<mid<max(e[0][1],e[1][1])],key=lambda e:xpos(e,mid))
        for left,right in zip(edges[::2],edges[1::2]):
            idx=len(P)
            for y in (low,high):
                for x in np.linspace(xpos(left,y),xpos(right,y),9):
                    P.append(pt(x,y))
            for i in range(idx,idx+8):T.extend([(i,i+9,i+1),(i+1,i+9,i+10)])
    m.mesh('Angled S felt',b,P,T,col)
    P=[];T=[]
    for a,z in poly:
        idx=len(P)
        for t in np.linspace(0,1,9):
            x,y,w=pt(*((1-t)*np.array(a)+t*np.array(z)))
            P.extend([(x,y,w),(x,y,w-sign*.012)])
        for i in range(idx,idx+16,2):T.extend([(i,i+2,i+1),(i+1,i+2,i+3)])
    m.mesh('S bound edge',b,P,T,m.mat('Oatmeal felt','d5c3a3'))
def dress(m,id,style):
    j=id=='jaha'; d=id=='dongdong'; cat=id=='seolgi';k=0 if j else 1 if d else 2
    b=m.upper if cat else m.pelvis;h=m.face
    def pick(*a):return a[k]
    def mat(c):return m.mat('thread '+c,c)
    navy=mat('203457');cream=mat('fff1d7');gold=mat('edb14c');ink=mat('151f36');red=mat('a84245')
    def line(name,parent,pts,r,color):
        m.stroke(name,parent,pts,[r]*len(pts),color,11,max(10,len(pts)*2))
    def skin(name,parent,fn,ma,lo=0,hi=1,nu=64,nv=12,rev=False):
        m.surface(name,parent,lambda u,v:fn((u-.5)*2*pi,lo+v*(hi-lo)),ma,nu,nv,rev)
    def oval(name,parent,x,y,z,w,t,l,ma):
        m.ell(name,parent,(x,y,z),(w,t,l),ma,24,16)
    def block(name,parent,center,size,ma,r=.22,ang=0):
        # Softly chamfered corners, flat panels, and thin bound edges.
        def shp(a,v):
            t=pi*(v-.5)
            def p(x):return np.sign(x)*np.abs(x)**r
            x=size[0]*p(np.sin(a))*p(np.cos(t));z=size[2]*p(np.cos(a))*p(np.cos(t));y=size[1]*p(np.sin(t))
            return stacked(center[0]+x*np.cos(ang)+z*np.sin(ang),center[1]+y,center[2]-x*np.sin(ang)+z*np.cos(ang))
        skin(name,parent,shp,ma,nu=60,nv=24)
    def piping(label,n,fn,t,width,col):
        line(label,n,[tuple(fn(u,t)) for u in np.linspace(-pi,pi,45)],width,col)
    def striped(name,n,fn,edges,colors,reverse=False):
        for a,z,col in zip(edges,edges[1:],colors):
            skin(name,n,fn,col,a,z,nv=max(5,int(34*(z-a))),rev=reverse)
    def cross(y):
        if cat:
            z,w,depth=np.moveaxis(sections([(.19,-.02,.255,.181),(.24,-.019,.299,.220),(.313,-.01,.319,.237),(.390,.002,.316,.236),(.475,.012,.298,.222),(.56,.021,.263,.195),(.63,.027,.224,.162),(.68,.029,.182,.133),(.73,.031,.115,.09)],y),-1,0)
        else:_,z,w,depth=np.moveaxis(sections(m.breast,y),-1,0)
        return z,w,depth
    def on(a,y,pad=.02):
        z,w,depth=cross(y)
        return stacked((w+pad)*np.sin(a),y,z+(depth+pad)*np.cos(a))
    def front(x,y,pad=.02,sign=1):
        z,w,depth=cross(y)
        return (x,y,float(z+sign*(depth+pad)*np.sqrt(max(.01,1-(x/(w+pad))**2))))
    def badge(n,cx,cy,cz,r,ma):
        oval('roundel',n,cx,cy,cz,r,r,.008,ma)
        line('mountain',n,[(cx+r*x,cy+r*y,cz+.009) for x,y in [(-.65,-.3),(-.19,.31),(.06,-.01),(.23,.14),(.57,-.29)]],r*.085,cream)
    top=pick(1.057,.845,.68); hem=pick(.473,.315,.224)
    def coat(a,t):
        return on(a,hem+(top-hem)*t,.023+.008*np.sin(pi*t)+.012*np.maximum(1-t/.22,0))
    def sleeve(c1,c2):
        if not cat:return
        for s in (-1,1):
            def fn(a,t):
                u=a/(2*pi)+.5;v=.303+t*.697;f=m.sleeves[s];P=f(u,v);c=(f(0*u,v)+f(0*u+.5,v))*.5
                return c+(P-c)*(1.16+.032*np.sin(t*pi))[...,None] 
            for lo,hi,col in [(0,.08,c2),(.08,.125,cream),(.125,.19,c2),(.19,1,c1)]:
                skin('Curved sleeve',m.arms[s],fn,col,lo,hi,36,22 if hi==1 else 6)
    if style=='scarf':
        c=pick(navy,mat('ab493c'),mat('256962'))
        if j:original(m,id)
        else:
            def collar(a,t):
                y=top+.017-.103*t-(.047+.074*t)*np.abs(np.cos(a))**5
                return on(a,y,.037+.012*t)
            striped('Mariner collar',b,collar,[0,.69,.747,.81,.876,1],[c,cream,c,cream,c],True)
            piping('Fold',b,collar,0,.009,c)
            knot=top-.197
            for s in [-1,1]:
                def tie(a,t):
                    y=knot-.148*t+.018;w=.043*np.sin(pi*t)**.57
                    x=s*(.011+.087*t**1.4)+w*np.sin(a)
                    z0,rx,rz=cross(y)
                    return stacked(x,y,z0+(rz+.038)*np.sqrt(1-(x/(rx+.038))**2)+.014*np.cos(a)*np.sin(pi*t))
                skin('Sailor tie',b,tie,c,nv=22,nu=30,rev=True)
            x,y,z=front(0,knot,.047);block('Brass keeper',b,(x,y,z),(.049,.032,.027),gold,.39)
        if j:
            def inside(a,v):
                y=1.085-.191*v-(.063+.025*v)*abs(np.cos(a))**5
                z,w,dep=cross(y);return stacked((w+.019+.006*v)*np.sin(a),y,z+(dep+.023+.011*v)*np.cos(a))
            piping('Second braid',b,inside,.718,.0048,cream)
            badge(b,0,.833,.282,.026,ink)
        return
    if style=='hood':
        c=pick(mat('719ab8'),mat('97a384'),mat('b96855'));edge=pick(mat('537999'),mat('778661'),mat('985144'))
        if d:original(m,id)
        else:
            striped('Pullover',b,coat,[0,.118,1],[edge,c]);sleeve(c,edge)
            def hood(a,t):
                v=np.cos(a);y=top+.03-(.119 if j else .093)*(1-t)-.142*np.maximum(-v,0)**3-.074*np.maximum(v,0)**4
                return on(a,y,.033+.045*np.sin(pi*t)**.66+.06*np.maximum(-v,0)**2)
            skin('Hood',b,hood,c,nv=30);piping('Hood seam',b,hood,.56,.011,edge)
            for s in [-1,1]:
                x=s*.066;y=top-.102
                q=front(x,y,.084);oval('Eyelet',b,*q,.02,.02,.008,gold)
                cord=[front(x+s*.015*t,y-(.145+s*.013)*t,.093-.047*t) for t in np.linspace(0,1,8)]
                line('Drawcord',b,cord,.009,cream);oval('Aglet',b,*cord[-1],.014,.016,.012,cream)
        low=hem+.079;high=low+pick(.130,.103,.110)
        def pocket(a,t):
            u=a/pi;return on(u*(.64-.255*t),low+(high-low)*t,.045 if not d else .049)
        skin('Kangaroo pocket',b,pocket,c,nu=48,nv=13)
        for v in [.015,.985]:
            line('Topstitch',b,[tuple(pocket(a,v)) for a in np.linspace(-pi,pi,15)],.0035,edge)
        block('Tab',b,front(-.073,low+.020,.051),(.027,.013,.005),cream)
        line('Short stitch',b,[front(x,low+.020,.057) for x in [-.086,-.073,-.06]],.003,edge)
        for s in [-1,1]:
            line('Pocket binding',b,[tuple(pocket(s*pi,t)) for t in np.linspace(.06,.95,8)],.007,edge)
        return
    if style=='varsity':
        if cat:original(m,id)
        else:
            striped('Letter jacket',b,coat,[0,.029,.052,.082,.105,.125,1],[navy,cream,navy,cream,navy,navy])
            def neck(a,t):return on(a,top-.068+t*.081-.050*np.maximum(np.cos(a),0)**4,.044)
            striped('College collar',b,neck,[0,.24,.37,.62,.75,1],[navy,cream,navy,cream,navy])
            line('Placket',b,[front(-.022,y,.037) for y in np.linspace(hem+.062,top-.09,14)],.005,ink)
            for y in np.linspace(hem+.106,top-.124,4):oval('Snap',b,*front(0,y,.037),.013,.013,.007,cream)
            for s in (-1,1):
                line('Pocket trim',b,[front(s*(.103+.066*t),hem+.104+.086*t,.038) for t in np.linspace(0,1,8)],.011,cream)
            for sign,ox,oy,H in [(1,-.099,top-.197,.119),(-1,0,top-(.195 if d else .232),.16 if d else .202)]:
                varsity_s(m,b,lambda x,y:front(ox-sign*x*H,oy+y*H,.039,sign),sign,cream)
            for sign in (-1,1):
                line('Side piping',b,[tuple(coat(sign*1.52,t)) for t in np.linspace(.105,.48,16)],.004,cream)
        if cat:
            for s in [-1,1]:
                line('Double welt',b,[front(s*(.125+.06*v),.308+.081*v,.038) for v in np.linspace(0,1,7)],.004,cream)
            for y in [.322,.404,.486]:
                oval('Gilt snap',b,0,y,front(0,y,.035)[2],.010,.010,.006,gold)
        return
    # All headwear follows the head joint. Dimensions here are in the local head frame.
    radius=pick(.303,.392,.465);depth=pick(.257,.309,.351)
    base=pick(.297,.336,.413)
    if style=='winter':
        wool=mat(pick('304a72','286457','739fc4'))
        seam=mat(pick('203353','194942','52799f'))
        fur=mat('fff1d8'); warm=mat('e6c9a7');leather=mat('774434')
        if cat:
            # A tiny fitted watch cap. Keeps the ear silhouettes and brow line exposed.
            rx=pick(.152,.181,.189);rz=pick(.143,.166,.172)
            rise=pick(.174,.190,.205);baseY=pick(.431,.489,.653)
            centerZ=pick(-.013,-.018,-.017)
            knit=mat(pick('3f608d','3c8072','8db8da'))
            turn=mat(pick('334f79','337366','80add3'))
            cord=mat(pick('263f65','2a635a','709cc6'))
            def local(x,y,z):
                return stacked(x,baseY+y,centerZ+z)
            def dome(a,t):
                v=t*pi/2
                r=np.cos(v)**.82
                r=r*(1+.047*np.sin(2*v)+.017*np.cos(a*20)*np.cos(v)**.3)
                return local(rx*r*np.sin(a),.03+rise*np.sin(v),rz*r*np.cos(a))
            skin('Soft rib crown',h,dome,knit,nu=168,nv=31)
            def brim(a,t):
                r,y=np.moveaxis(sections([(0,.74,-.002),(.13,.94,-.014),(.26,1.046,-.007),(.44,1.071,.012),(.68,1.066,.046),(.815,1.049,.063),(.92,1.013,.071),(1,.961,.065)],t),-1,0)
                r=r+.011*np.cos(26*a)*np.sin(pi*t)
                return local(rx*r*np.sin(a),y,rz*r*np.cos(a))
            skin('Rolled knit cuff',h,brim,turn,nu=181,nv=22)
            piping('Cast off seam',h,brim,.889,.0037,cord)
            def under(a,t):return local(rx*.74*t*np.sin(a),-.002-.068*(1-t),rz*.74*t*np.cos(a))
            skin('Lining',h,under,turn,nu=48,nv=6)
            def bobble(a,t):
                phi=pi*(t-.5)
                r=pick(.056,.061,.068)*(1+.049*np.sin(8*a+.6)*np.cos(phi)**2+.032*np.sin(9*phi+3*a)*np.cos(phi))
                return local(r*np.sin(a)*np.cos(phi),rise+.064+r*np.sin(phi),r*np.cos(a)*np.cos(phi))
            skin('Ivory pom',h,bobble,fur,nu=68,nv=37)
        def duffle(a,t):
            y=hem+(top-hem)*t
            return on(a,y,.031+.028*(1-t)**3+.008*np.sin(pi*t))
        skin('Wool duffle',b,duffle,wool,nv=38)
        piping('Bound hem',b,duffle,.013,.010,seam)
        if cat:
            for s in [-1,1]:
                def cuff(a,t):
                    u=a/(2*pi)+.5;v=.292+t*.708;f=m.sleeves[s];P=f(u,v);c=(f(0*u,v)+f(0*u+.5,v))*.5
                    return c+(P-c)*(1.17+.115*np.exp(-((t-.092)/.096)**4))[...,None]
                skin('Coat cuff',m.arms[s],cuff,fur,0,.177,38,13)
                skin('Coat sleeve',m.arms[s],cuff,wool,.177,1,38,29)
        def collar(a,t):
            c=np.cos(a)
            y=top+.009-.100*(1-t)-.071*np.maximum(c,0)**4-.099*np.maximum(-c,0)**4
            z=.046+.040*np.sin(pi*t)**.67+.024*np.maximum(-c,0)**4
            return on(a,y,z)
        skin('Shearling collar',b,collar,fur,nv=25)
        piping('Rolled collar',b,collar,.139,.009,warm)
        line('Coat placket',b,[front(-.014,y,.049+.010*(1-t)**2) for t,y in zip(np.linspace(0,1,15),np.linspace(hem+.014,top-.129,15))],.0055,seam)
        for t in [.26,.526]:
            y=hem+(top-hem)*t
            for s in (-1,1):
                x=s*.078
                oval('Leather tab',b,*front(x,y,.047),.027,.021,.012,leather)
                line('Loop',b,[front(x*q,y+u,.061) for q,u in [(1,0),(.45,.009),(.18,0),(.45,-.009),(.95,0)]],.005,cream)
            line('Beech toggle',b,[front(x,y+x*.105,.071) for x in [-.045,-.02,.02,.045]],.0145,mat('d99754'))
            for x in [-.045,.045]:oval('Toggle end',b,*front(x,y+x*.105,.071),.014,.014,.014,mat('d99754'))
        for s in [-1,1]:
            line('Welt',b,[tuple(duffle(s*(.73+.246*v),.171+.169*v)) for v in np.linspace(0,1,10)],.011,seam)
        def hood(a,t):
            c=np.cos(a)
            upper=top-.081-.099*np.maximum(-c,0)**4
            return on(a,upper-.126*(1-t)*(.24+.76*np.cos((a-pi)/.68)**2),.046+.021*np.sin(t*pi))
        skin('Folded hood',b,lambda a,t:hood(pi+.34*a,t),wool,nv=20)
        line('Hood piping',b,[tuple(hood(a,.12)) for a in np.linspace(pi*.66,pi*1.34,29)],.011,seam)
        return
    if style=='degree':
        velvet=mat('202b47');silk=pick(mat('79b5cd'),mat('bb5051'),mat('468882'))
        y=pick(.547,.577,.913)
        if cat:base=.573
        def crown(a,t):return stacked(radius*(.48 if cat else .93)*np.sin(a),base+(y-base)*t,depth*(.63 if cat else .95)*np.cos(a)-.015)
        skin('Graduation cap',h,crown,ink)
        piping('Cap ribbon',h,crown,.108,.008,velvet)
        r=pick(.36,.419,.327)
        block('Mortarboard',h,(0,y,0),(r,.027,r),velvet,.095,pi/4)
        oval('Fastener',h,0,y+.03,0,.033,.015,.033,gold)
        line('Cord',h,[(0,y+.031,0),(-.66*r,y+.032,.28*r),(-1.10*r,y+.031,.33*r),(-1.14*r,y-.016,.34*r),(-1.15*r,y-.18,.36*r)],.009,gold)
        x=-1.15*r;z=.36*r;oval('Tassel bead',h,x,y-.176,z,.023,.026,.023,gold)
        m.loft('Silk tassel',h,[(y-.326,x,z,.034,.034),(y-.316,x,z,.044,.044),(y-.208,x,z,.023,.023),(y-.188,x,z,.014,.014)],gold)
        def gown(a,t):
            y=hem-.046+(top-hem+.046)*t
            return on(a,y,.028+(.076+.008*np.cos(18*a))*(1-t)**3)
        skin('Pleated gown',b,gown,velvet,nv=38);sleeve(velvet,ink)
        piping('Hem',b,gown,.026,.006,ink)
        def stole(a,t):
            c=np.cos(a)
            return on(a,top-.007-(.099*t)-(.145+.032*t)*abs(c)**6,.055)
        striped('Academic hood',b,stole,[0,.10,.82,.93,1],[cream,silk,gold,silk],True)
        for s in (-1,1):
            def strip(a,t):
                y=hem+.024+t*(top-hem-.103)
                return on(s*(.40+.29*t)+a/pi*.123,y,.039+.082*(1-t)**3)
            striped('Stole',b,strip,[0,.068,.112,1],[silk,gold,silk])
        return
    if style=='photo':
        fabric=mat(pick('8fbbd7','85b6a3','e89b87'))
        thread=mat(pick('729ebf','679382','ca7763'))
        facing=mat(pick('deebf3','e1eee3','fff0df'))
        low=hem+.008; height=top-low
        def tee(a,t):
            y=low+height*t-.010*np.cos(a*2)*(1-t)**6
            return on(a,y,.023+.019*(1-t)**2)
        skin('Summer shirt',b,tee,fabric,nv=36)
        piping('Turned hem',b,tee,.024,.0035,thread)
        def neck(a,t):
            c=np.maximum(np.cos(a),0)
            return on(a,top+.006-.052*(1-t)-.040*c**5,.038+.010*np.sin(pi*t))
        skin('Camp collar stand',b,neck,facing,nv=14)
        # Each folded point follows the actual breast, leaving room for the leather loop.
        for side in (-1,1):
            def lapel(a,t):
                q=a/(2*pi)+.5
                theta=.028+q*1.31
                length=.053+.083*np.maximum(0,1-np.abs((q-.39)/.57))**1.2
                y=top-.037*(1-q)**3-t*length
                return on(side*theta,y,.051+.011*np.sin(t*pi)+.010*t)
            skin('Folded collar point',b,lapel,facing,nu=49,nv=16,rev=side>0)
            line('Collar edge',b,[tuple(lapel(a,1)) for a in np.linspace(-pi,pi,23)],.0035,facing)
        line('Button placket',b,[tuple(tee(.055,t)) for t in np.linspace(.04,.92,18)],.004,thread)
        for v in [.132,.726]:
            x,y0,z0=tee(0,v)
            oval('Pearl button',b,x,y0,z0+.005,.012,.012,.007,cream)
        if cat:
            for s in [-1,1]:
                def short(a,t):
                    u=a/(2*pi)+.5;v=.424+t*.576;f=m.sleeves[s];P=f(u,v);c=(f(0*u,v)+f(0*u+.5,v))*.5
                    return c+(P-c)*(1.13+.098*(1-t))[...,None]
                skin('Short sleeve',m.arms[s],short,fabric,nu=38,nv=23)
                def rolled(a,t):
                    u=a/(2*pi)+.5;v=.401+t*.115;f=m.sleeves[s];P=f(u,v);c=(f(0*u,v)+f(0*u+.5,v))*.5
                    return c+(P-c)*(1.24+.047*np.sin(pi*t))[...,None]
                skin('Cuff',m.arms[s],rolled,facing,nu=38,nv=10)
        # Film camera at the chest, with a stitched leather neck loop.
        y=hem+(top-hem)*(.446 if cat else .414);z=front(0,y,.092 if cat else .083)[2]
        leather=mat('864728');metal=mat('cdbfa6');chrome=mat('f0e4ca');ebony=mat('272737')
        line('Back strap',b,[tuple(on(a,top+.003,.058)) for a in np.linspace(1.77,2*pi-1.77,21)],.011,leather)
        for s in [-1,1]:
            path=[tuple(on(s*(1.77-1.43*t),top+.003-(top-y-.035)*t,.058+.017*np.sin(pi*t)+.019*t**5)) for t in np.linspace(0,1,21)]
            path.append((s*.119,y+.034,z+.004))
            line('Leather strap',b,path,.010,leather)
            oval('Camera lug',b,s*.117,y+.026,z,.015,.018,.016,gold)
        block('Film case',b,(0,y,z),(.119,.075,.045),ebony,.26)
        block('Chrome housing',b,(0,y+.047,z),(.120,.026,.046),metal,.25)
        block('Base plate',b,(0,y-.066,z),(.118,.009,.045),metal)
        block('Viewfinder',b,(-.067,y+.047,z+.046),(.026,.014,.004),ink)
        block('Shutter release',b,(.073,y+.078,z),(.021,.007,.013),chrome,.34)
        oval('Indicator',b,.082,y+.007,z+.047,.010,.010,.005,red)
        for i,(r,c) in enumerate([(.057,chrome),(.051,ebony),(.041,mat('849997')),(.035,mat('1e3041')),(.026,mat('325475'))]):
            oval('Lens',b,-.006,y-.007,z+.046+.011*i,r,r,.016,c)
        oval('Catchlight',b,-.017,y+.004,z+.105,.007,.007,.003,cream)
