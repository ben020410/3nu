import numpy as np
from math import pi
from kit import Model,sections,stacked,texcoords,smooth,mix,rgb
from cats import eyes

def wing_shape(m,nd,side,mat,small=False):
    # A broad leading feather and three graduated primaries fan from a common root.
    ivory=m.mat('Secondary feather ivory','f0eee3')
    length=.54 if small else .79
    for j,(end,rise,width,depth) in enumerate([(1.,.32,.088,.065),(.84,.140,.086,.055),(.65,.016,.081,.048),(.44,-.066,.073,.042)]):
        def feather(u,v):
            theta=2*pi*u;r=.5-.5*np.cos(pi*v)
            envelope=np.maximum(0,np.sin(pi*r))**.61
            sx=length*(.015+end*r)
            cy=.080*np.sin(pi*r)+rise*r*r-.012*j*(1-r)
            cz=-.115*end*r+.009*j
            return stacked(side*sx,cy+width*envelope*np.cos(theta),cz+depth*envelope*np.sin(theta))
        m.surface('Primary feather '+str(side)+' '+str(j),nd,feather,mat if j in (0,2) else ivory,20,29,side<0)

def magic_wings(m,y,z,small=True):
    pearl=m.mat('Pearl flight feathers','f7f4e8');m.wings=[]
    for s in (-1,1):
        n=m.node('Flight wing '+str(s),m.pelvis,(s*.165,y,z),scale=(.0001,)*3)
        wing_shape(m,n,s,pearl,small);m.wings.append((s,n))

def bird(id,detail=1.):
    crane=id=='jaha';m=Model('자하' if crane else '동동');m.detail=detail;sp=m.pelvis
    m.wings=[];m.arms={};m.legs={};m.legrest={};m.armrest={}
    feather=m.mat('Ivory feathers' if crane else 'Butter feathers','f3f1e8' if crane else 'f5d791')
    highlight=m.mat('Feather edging','dddeda' if crane else 'e7be78')
    ink=m.mat('Slate feet' if crane else 'Marigold feet','465365' if crane else 'd69650')
    upperBill=m.mat('Ochre beak' if crane else 'Apricot bill','dca64c' if crane else 'e6a354');billEdge=m.mat('Bill seam','a77949' if crane else 'b77844');lowerBill=m.mat('Lower bill','c89147' if crane else 'd99950')
    # One flowing breast/neck. Head pivot is buried where the feather mass meets the neck.
    if crane:
        rows=[(.33,0,-.059,.005,.006),(.38,0,-.069,.122,.169),(.49,0,-.089,.235,.292),(.63,0,-.083,.279,.323),(.75,0,-.040,.258,.288),(.87,0,.042,.195,.213),(.98,0,.095,.136,.145),(1.10,0,.102,.108,.112),(1.24,0,.099,.107,.104),(1.42,0,.133,.111,.107)]
        hp=(0,1.28,.130);hr=[(-.068,.012,.02,.025,.009),(-.040,.130,.134,.132,.01),(.023,.230,.213,.210,.005),(.125,.307,.266,.257,0),(.213,.335,.279,.270,-.006),(.282,.321,.267,.264,-.013),(.363,.268,.218,.226,-.02),(.422,.188,.153,.165,-.021),(.467,.089,.080,.076,-.021),(.477,.002,.003,.004,-.018)]
        eye=(.195,.116,.041,.048);wy=.896;ly=.51
    else:
        rows=[(.143,0,-.068,.009,.015),(.181,0,-.081,.160,.201),(.272,0,-.105,.278,.329),(.402,0,-.107,.345,.405),(.521,0,-.083,.365,.405),(.636,0,-.032,.343,.361),(.756,0,.042,.285,.274),(.858,0,.101,.217,.193),(.993,0,.120,.152,.153),(1.085,0,.118,.015,.014)]
        hp=(0,.888,.134);hr=[(-.098,.004,.01,.01,.012),(-.069,.203,.163,.150,.019),(.018,.330,.263,.256,.012),(.14,.393,.318,.315,0),(.276,.394,.326,.337,-.008),(.408,.352,.282,.304,-.014),(.509,.249,.204,.220,-.015),(.561,.126,.104,.11,-.014),(.57,.002,.004,.004,-.014)]
        eye=(.240,.140,.048,.054);wy=.723;ly=.345
    if crane:
        rows=[(.356,0,-.053,.008,.012),(.360,0,-.055,.062,.073),(.387,0,-.067,.125,.148),(.486,0,-.072,.214,.248),(.627,0,-.063,.257,.280),(.768,0,-.022,.238,.241),(.893,0,.031,.188,.186),(1.016,0,.071,.120,.127),(1.13,0,.083,.096,.096),(1.25,0,.106,.100,.100),(1.43,0,.127,.123,.108)]
        hr=[(y,w*.936,f*.94,b*.918,o) for y,w,f,b,o in hr]
        eye=(.192,.110,.040,.047)
    else:
        rows=[(.171,0,-.062,.009,.012),(.172,0,-.065,.095,.101),(.193,0,-.068,.195,.202),(.259,0,-.084,.277,.298),(.372,0,-.079,.342,.362),(.485,0,-.066,.349,.366),(.608,0,-.037,.326,.308),(.714,0,.005,.275,.252),(.793,0,.050,.228,.197),(.905,0,.082,.155,.153),(.946,0,.093,.016,.014)]
        hr=[(y*.928,w*1.015,f*.943,b*.936,o) for y,w,f,b,o in hr]
        hp=(0,.881,.116);eye=(.205,.152,.049,.054);wy=.701
    m.breast=rows
    m.loft('Breast and neck' if crane else 'Duck breast',sp,rows,feather,46,33)
    m.face=m.node('Head',sp,hp)
    def secdata(u,v):
        y=hr[0][0]+(hr[-1][0]-hr[0][0])*(.5-.5*np.cos(pi*v));w,f,b,o=sections(hr,y).transpose(2,0,1);a=(u-.5)*2*pi;c=np.cos(a)
        return stacked(w*np.sin(a),y,o+np.where(c>0,f,b)*c)
    u,v=texcoords(576,320);P=secdata(u,v);x,y,z=P.transpose(2,0,1)
    coat=np.broadcast_to(rgb('f3f1e8' if crane else 'f4d99b'),(*u.shape,3)).copy()
    cheek=np.exp(-((np.abs(x)-(.193 if crane else .214))/.054)**2-((y-(.127 if crane else .152))/.024)**2)*smooth(.08,.21,z)
    coat=mix(coat,rgb('e2ad9a' if crane else 'e7b283'),cheek*(.81 if crane else .64))
    if not crane:
        brow=np.exp(-((np.abs(x)-.140)/.035)**4-((y-(.311+.205*(abs(x)-.14)))/.007)**2)*smooth(.12,.24,z)
        coat=mix(coat,rgb('a68464'),.72*brow)
    m.surface('Forehead and cheeks',m.face,secdata,m.mat('Face with painted cheeks',image=coat),64,38)
    def faceZ(x,y):
        w,f,_,o=sections(hr,y).transpose(2,0,1);return o+f*np.sqrt(np.maximum(.001,1-(x/w)**2))
    eyes(m,m.face,id,*eye,facefun=faceZ,iris='565361' if crane else '85654d')
    # Separate upper/lower profile facets share a perimeter; the beak reads as one bill in profile.
    baseZ=.158 if crane else .213;by=.123 if crane else .116
    zlen=.262 if crane else .241;bwid=.106 if crane else .194
    def bill(top):
        def fn(u,v):
            a=2*pi*u;p=.5-.5*np.cos(pi*v)
            if crane:r=np.sin(pi*p)**.60*(1.15-.62*p)
            else:r=np.sin(pi*p)**.52*(.78+.36*p)
            x=bwid*r*np.cos(a);widthH=(.055 if crane else .060)*r
            mid=by+(.009*np.sin(pi*p)-.019*p if crane else -.010+.005*np.sin(pi*p)-.016*p)
            if top:y=mid+.005+np.where(np.sin(a)>=0,np.sin(a)*widthH,np.sin(a)*.007*r)
            else:y=mid-.003+np.where(np.sin(a)>=0,np.sin(a)*.006*r,np.sin(a)*widthH*.62)
            return stacked(x,y,baseZ+zlen*p)
        return fn
    m.surface('Upper bill',m.face,bill(True),upperBill,32,28)
    m.surface('Lower bill',m.face,bill(False),lowerBill,32,28)
    if crane:
        m.stroke('Swept crown plume',m.face,[(0,.441,-.050),(-.014,.488,-.060),(-.030,.523,-.100),(-.033,.533,-.140)],[.026,.031,.024,.002],feather,14,17)
    if not crane:
        for s in (-1,1):
            m.ell('Nostril',m.face,(s*.059,by+.034,baseZ+.102),(.011,.0037,.012),billEdge,14,8)
    # Tail primaries grow from the body and give the rear a readable silhouette.
    tail=m.node('Tail',sp,(0,.558 if crane else .406,-.248 if crane else -.336));m.tail=tail
    def tailform(u,v):
        t=.5-.5*np.cos(pi*v);a=(u-.5)*2*pi
        r=np.sin(pi*t)**.75*(1.32-.78*t)
        return stacked(.173*np.sin(a)*r,(-.049 if crane else -.044)+(.122 if crane else .194)*t**2.3+(.121 if crane else .164)*r*np.cos(a),.172-(.426 if crane else .454)*t)
    m.surface('Tapered tail',tail,tailform,feather,44,32)
    for s in (-1,1):
        pos=(s*(.113 if crane else .146),ly,-.015);leg=m.node('Leg '+str(s),sp,pos);m.legs[s]=leg;m.legrest[s]=pos
        if crane:
            m.stroke('Tapered shin',leg,[(0,.018,0),(0,-.105,-.008),(s*.010,-.224,-.041),(s*.006,-.314,-.012),(0,-.429,.025)],[.037,.033,.027,.026,.031],ink,14,18)
            m.ell('Foot',leg,(0,-.453,.059),(.077,.052,.113),ink)
            for toe in (-1,0,1):m.stroke('Toe',leg,[(toe*.018,-.457,.074),(toe*.040,-.475,.125),(toe*.053,-.479,.162-abs(toe)*.022)],[.019,.015,.005],ink,9,12)
        else:
            m.stroke('Duck ankle',leg,[(0,.014,0),(0,-.095,-.007),(s*.011,-.202,.006),(s*.011,-.273,.036)],[.043,.043,.038,.040],ink,16,16)
            def foot(u,v):
                a=(u-.5)*2*pi;h=np.sin(pi*v);width=.108*(1+.19*np.cos(a));r=.105+.024*np.cos(3*a)*smooth(-.2,.65,np.cos(a))
                return stacked(s*.009+h*width*np.sin(a),-.303-np.cos(pi*v)*.039,.064+h*r*np.cos(a))
            m.surface('Webbed foot',leg,foot,ink,40,18)
        arpos=(s*(.150 if crane else .222),wy-.013,.041);arm=m.node('Folded wing pivot '+str(s),sp,arpos,(.46 if crane else .82,0,s*.045),scale=(1,.96,1.20));m.arms[s]=arm;m.armrest[s]=arpos
        for layer in (0,1):
            L=(.577 if crane else .481) if not layer else (.416 if crane else .339)
            def plume(u,v):
                a=2*pi*(u-.5);t=.5-.5*np.cos(pi*v)
                r=np.sin(pi*t)**(.70 if crane else .59)*(.62+.71*t)
                w=(.065 if crane else .062) if not layer else .050
                d=(.134 if crane else .119) if not layer else .103
                return stacked(s*(.027+.103*(1-t)+.064*np.sin(pi*t)+.042*layer)+w*r*np.sin(a),.054-L*(1-t),-.076*(1-t)+.018*layer+d*r*np.cos(a))
            m.surface('Layered wing '+str(layer),arm,plume,feather if layer else m.mat('Wing shade','e7e2d6' if crane else 'f1c774'),36,29)
    if crane:magic_wings(m,.835,-.078,False)
    else:magic_wings(m,.746,-.143)
    return m
