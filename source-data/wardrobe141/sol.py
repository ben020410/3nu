"""Sol, the freshman chipmunk. Run python3 -B source-data/wardrobe141/bake.py sol."""
from math import pi
import numpy as np
from kit import Model, sections, rgb, mix, smooth, texcoords, stacked
from cats import eyes, add_body
from props import rounded_box
from birds import magic_wings
from wardrobe import varsity_s

# A shorter brow, rounder occiput and cushion-like cheek pouches for a chipmunk.
shape=[(-.118,.001,.001,.001,.091),(-.107,.128,.115,.132,.080),(-.070,.258,.200,.215,.059),(-.008,.373,.272,.277,.038),(.068,.454,.315,.333,.027),(.154,.497,.337,.367,.017),(.225,.489,.346,.377,.012),(.312,.449,.35,.375,.002),(.416,.405,.337,.358,-.003),(.507,.360,.291,.325,-.009),(.59,.297,.233,.27,-.017),(.661,.204,.155,.191,-.023),(.698,.098,.073,.101,-.028),(.705,0,0,0,-.029)]
def face(u,v,detail=False):
    y=-.118+.823*(.5-.5*np.cos(v*pi));w,f,b,o=np.moveaxis(sections(shape,y),-1,0)
    a=(u-.5)*pi*2;c=np.cos(a);x=w*np.sin(a);z=o+np.where(c>0,f,b)*c
    z+=puff(x,y,c)
    return (x,y,z,a,c) if detail else stacked(x,y,z)
def puff(x,y,c):
    return (.037*np.exp(-(x/.116)**2-((y-.138)/.091)**2)+.021*np.exp(-((abs(x)-.247)/.143)**2-((y-.112)/.082)**2))*np.maximum(c,0)**2
def plane(x,y):
    w,f,b,o=np.moveaxis(sections(shape,y),-1,0); c=np.sqrt(np.maximum(.001,1-(x/w)**2))
    return o+f*c+puff(x,y,c)
def painted():
    u,v=texcoords(1080,640);x,y,z,a,c=face(u,v,detail=True);absx=abs(x)
    C=np.broadcast_to(rgb('da8b48'),(*x.shape,3))
    def color(h,mask):
        nonlocal C
        C=mix(C,rgb(h),np.clip(mask,0,1))
    front=smooth(.15,.6,c)
    color('cc7436',.65*smooth(.05,.63,y))
    color('e8a967',.88*np.exp(-((absx-.178)/.185)**2-((y-.314)/.226)**2)*front)
    color('ae592e',.75*smooth(.55,-.54,c)*smooth(-.1,.64,y))
    # Follow the curvature of the skull. Let each stripe narrow and lose
    # contrast before its tip so the fur colour comes through at the ends.
    arc=.92+.08*np.sin(8*z)-.29*smooth(.115,.355,z)-.12*smooth(.12,.36,-z)
    for offset,width,end,nape,h,alpha in [(.096,.035,.466,.105,'a5542d',.88),
                                     (0,.031,.475,.136,'f9c88b',.75),
                                     (.180,.038,.523,.193,'f6b666',.62)]:
        taper=np.where(z>0,smooth(end,end+.142,y),smooth(nape,nape+.21,y))
        breadth=width*(.19+.81*taper)
        distance=abs(absx-offset*arc)
        color(h,alpha*smooth(breadth+.007,breadth-.007,distance)*taper**.4)
    color('fff2cf',smooth(.007,-.007,y-(.13+.059*np.exp(-(x/.154)**2)+.028*np.cos(a*4.5+.25)*np.sin(a)**2-.104*smooth(1.14,2.6,abs(a)))))
    # The temple markings rise with the cheek, then turn down behind the ear.
    # Stagger the light and dark tips so they don't meet in a hard corner.
    angle=abs(a)
    sweep=.061*np.exp(-((angle-1.49)/.72)**2)
    for base,start,stop,h,alpha in [(.242,.55,2.38,'a35530',.86),
                                   (.303,.61,2.26,'ffe2a8',.78)]:
        taper=smooth(start,start+.34,angle)*smooth(stop,1.54,angle)
        breadth=.032*(.16+.84*taper)
        color(h,alpha*taper**.45*smooth(breadth+.007,breadth-.007,abs(y-base-sweep)))
    color('ff8c85',.58*np.exp(-((absx-.27)/.080)**2-((y-.147)/.049)**2)*front)
    # Curved smile.
    d=absx/.057;line=.105-.011*np.sin(d*pi)+.013*d**2.8
    color('733f34',front*smooth(.007,.003,abs(y-line))*smooth(1.07,.95,d))
    color('733f34',front*smooth(.006,.003,np.hypot(x,y-np.clip(y,.104,.149))))
    return C
def ear_img():
    u,v=texcoords(256,128);a=(u-.5)*pi*2
    f=smooth(.45,.93,np.cos(a)) * smooth(.12,.28,v)*smooth(.916,.790,v)
    C=mix(rgb('a35530'),rgb('de8649'),smooth(-.4,.4,np.cos(a)))
    C=mix(C,rgb('f4b471'),smooth(.17,.40,f))
    return mix(C,mix(rgb('e89876'),rgb('ba674e'),v),smooth(.50,.69,f))
def ear(u,v):
    a=(u-.5)*pi*2;q=pi*(v-.5)
    x=.117*np.sin(a)*np.cos(q);y=.143*np.sin(q);z=.078*np.cos(a)*np.cos(q)
    d=np.sqrt((x/.084)**2+(y/.104)**2)
    return stacked(x,y,z-.048*smooth(1,.28,d)*smooth(.55,.83,np.cos(a)))
def fur(id,part):
    u,v=texcoords(352,176);a=(u-.5)*pi*2
    if part=='tail':
        s=np.cos(a-.9)
        C=mix(rgb('b66332'),rgb('dc8844'),smooth(-1,1,s))
        for w,h in [(.38,'f7be78'),(.08,'9d4f2e')]:
            C=mix(C,rgb(h),smooth(.10,.045,abs(abs(s)-w)))
        return mix(C,rgb('fff0c7'),smooth(.84,.855,v+.015*np.cos(a*4)))
    if part=='body':return mix(rgb('c97640'),rgb('fce7bd'),smooth(1.16,.78,abs(a)))
    if part.startswith('mitten'):
        C=mix(rgb('aa532d'),rgb('d48341'),smooth(.10,.45,v))
        radial=np.sqrt(1-np.clip(1-v/.44,0,1)**2)
        xx=-radial*np.cos(a); yy=.56+radial*np.sin(a)*(-1 if part=='mitten left' else 1)
        patch=(xx/.345)**2+((yy+.207-.05*np.cos(xx*8))/.177)**2
        dye=smooth(1.10,.82,patch)
        for x0 in (-.36,0,.36):
            bean=((xx-x0)/.136)**2+((yy-(.203-.093*abs(x0)/.36))/.115)**2
            dye=np.maximum(dye,smooth(1.15,.77,bean))
        return mix(C,rgb('ffd3a5'),dye*smooth(.37,.28,v)*.80)
    C=mix(rgb('9c5030'),rgb('c37540'),smooth(0,.55,v))
    return mix(C,rgb('794229'),.56*np.exp(-((abs(a)-.36)/.105)**2-((v-.19)/.067)**2))

def sol(detail=1.):
    m = Model("솔이")
    m.detail = detail
    m.upper = m.node('Chest sway', m.pelvis)
    m.arms, m.legs, m.armrest, m.legrest, m.grips = {}, {}, {}, {}, {}
    m.face = m.node('Head', m.upper, (0, .7139, .032), scale=(.979,.85,.90))
    m.surface('Chipmunk cheeks', m.face, face,
              m.mat('Warm cinnamon', image=painted()), 112, 72)
    eyes(m, m.face, 'seolgi', .264, .173, .063, .076, facefun=plane)
    add_body(m, 'seolgi', .904, fur)
    m.loft('Small triangular nose',m.face,[(.131,0,.378,.0001,.0001),(.137,0,.38,.013,.009),(.153,0,.386,.032,.012),(.166,0,.385,.034,.011),(.170,0,.384,.024,.009),(.173,0,.384,0,0)],m.mat('Nose','643d34'),28,18)
    for side in [-1,1]:
        pivot=m.node('Ear',m.face,(side*.314,.56,-.052),(-.07,side*.30,-side*.36))
        ear_mesh=m.surface('Round ear',pivot,ear,m.mat('Velvet',image=ear_img()),48,36)
        def twitch(points,uv):
            x,y,z = points.T.copy()
            k=smooth(-.05,.14,y)
            return stacked(x-side*.027*k,y+.015*k,z+.028*k)
        m.morph(ear_mesh,'Perk ears',twitch)
    # Spring sprout leaning to one side.
    spr=m.node('First leaf',m.face,(-.042,.678,.023),(.04,-.34,.22))
    m.stroke('Stem',spr,[(0,0,0),(-.005,.058,.002),(.007,.104,.005),(.02,.122,.005)],[.017,.012,.011,.005],m.mat('Sage','598b4a'),12,24)
    for side in [-1,1]:
        anchor=m.node('Bud',spr,(0,.109,.005),(-.25*side,0,-side*(.94 if side==-1 else .74)),(.95,1.15,1) if side==-1 else (1,1,1))
        def leaf(u,v):
            a=(u-.5)*pi*2
            w=np.sin(v*pi)**.71
            return stacked(.052*w*np.sin(a),.164*v,.020*w*np.cos(a)-.012*w*np.abs(np.sin(a))-.031*v*v)
        m.surface('Leaf',anchor,leaf,m.mat('Leaf'+str(side),'94bc49' if side>0 else '69a455'),32,22)
    # S pullover follows existing seam curves. No new rig for the outfit.
    upper=m.upper
    def mat(h):return m.mat('Knit '+h,h)
    def trim(name,col,beg,end,pad):
        def panel(u,v):
            y=beg+(end-beg)*v;a=(u-.5)*pi*2
            return m.fit_harness(y,a)+stacked(pad*np.sin(a),0,pad*np.cos(a))
        m.surface(name,upper,panel,mat(col),64,19 if end>.5 else 5)
    trim('Soft hem','263860',.204,.224,.015)
    trim('Ivory rib','ffefd7',.224,.237,.015)
    trim('Knit','2a457b',.237,.679,.015)
    def crest(x,y):
        x*=-.19;y=.402+y*.19
        z,w,d=np.moveaxis(sections([(.19,-.02,.255,.181),(.24,-.019,.299,.220),(.313,-.01,.319,.237),(.390,.002,.316,.236),(.475,.012,.298,.222),(.56,.021,.263,.195),(.63,.027,.224,.162),(.68,.029,.182,.133),(.73,.031,.115,.09)],y),-1,0)
        return (x,y,float(z+(d+.031)*np.sqrt(1-(x/(w+.027))**2)))
    varsity_s(m,upper,crest,1,mat('ffefd5'))
    for side in [-1,1]:
        for lo,hi,h in [(.33,.39,'203665'),(.39,.44,'fef1d7'),(.44,1,'2a477d')]:
            def sleeve(u,v):
                f=m.sleeves[side]; t=lo+v*(hi-lo); p=f(u,t)
                c=(f(u*0,t)+f(u*0+.5,t))*.5
                return c+(p-c)*(1.14+.038*np.sin(t*pi))[...,None]
            m.surface('Cuff',m.arms[side],sleeve,mat(h),32,14 if hi==1 else 5)
    for lo,hi,h in [(0,.4,'263860'),(.4,.57,'ffefd7'),(.57,1,'263860')]:
        def collar(u,v):
            t=lo+(hi-lo)*v;a=(u-.5)*2*pi
            y=.628+.057*t-(.062-.014*t)*np.maximum(np.cos(a),0)**2
            return m.fit_harness(y,a)+stacked(.043*np.sin(a),0,.043*np.cos(a))
        m.surface('Collar',upper,collar,mat(h),50,6)
    # Lightweight cream rucksack. Two straps hug the shoulders and are visible in profile.
    sack=m.node('Bookbag',upper,(-.026,.41,-.332),(-.15,-.017,.04))
    bag=mat('e5c590');seam=mat('a66a40'); flap=mat('f3dbac'); ziph=mat('e1aa55')
    rounded_box(m,'Waterproof canvas',sack,(0,0,.012),(.445,.368,.196),bag,rad=.061)
    rounded_box(m,'Outer compartment',sack,(0,-.053,-.092),(.356,.17,.083),seam,rad=.033)
    rounded_box(m,'Front flap',sack,(0,-.039,-.102),(.350,.146,.081),flap,rad=.028)
    rounded_box(m,'Woven name',sack,(0,-.038,-.144),(.116,.065,.009),mat('233e70'),rad=.004)
    for s in [-1,1]:
        m.stroke('Embroidered peaks',sack,[(s*.039,-.048,-.15),(s*.018,-.025,-.15),(0,-.044,-.15)],[.005]*3,flap,10,14)
    m.stroke('Handle',sack,[(-.075,.155,.01),(-.054,.225,.013),(.059,.225,.013),(.078,.165,.012)],[.013]*4,seam,14,30)
    m.stroke('Piping',sack,[(-.223,-.087,-.019),(-.222,.115,-.019),(-.169,.178,-.019),(0,.184,-.019),(.158,.178,-.019),(.218,.121,-.019),(.220,-.078,-.019)],[.0055]*7,seam,10,60)
    rounded_box(m,'Brass zip',sack,(-.218,.054,-.033),(.02,.063,.023),ziph,(.15,-.17,-.08),.006)
    for s in (-1,1):
        strap=[(.51,2.84),(.564,2.55),(.61,1.97),(.639,1.33),(.608,.92),(.551,.673),(.471,.569),(.377,.629),(.322,.871),(.311,1.38),(.297,2.02),(.302,2.46),(.324,2.76)]
        def ribbon(u,v):
            # A constant-width woven strap with a soft oval cross section in the local tangent plane.
            def path(V):
                y,a=np.moveaxis(sections([(i/(len(strap)-1),y,a) for i,(y,a) in enumerate(strap)],V),-1,0)
                a*=s
                N=stacked(np.sin(a),0,np.cos(a))
                return m.fit_harness(y,a)+.028*N,N
            p,n=path(v)
            tan=path(v+.00005)[0]-path(v-.00005)[0]
            side=np.cross(tan,n)
            side/=np.linalg.norm(side,axis=-1,keepdims=True)
            z=pi*2*(u-.5)
            return p+.034*side*np.sin(z)[...,None]+.012*n*np.cos(z)[...,None]
        m.surface('Backpack strap',upper,ribbon,flap,16,56)
    # Thick curved brush held to the left of the pack.
    m.tail=m.node('Tail',upper,(.14,.216,-.142))
    spine=[(0,0,0),(-.166,-.006,-.211),(-.364,.089,-.326),(-.482,.27,-.357),(-.511,.45,-.349),(-.49,.61,-.33),(-.410,.723,-.30),(-.305,.768,-.265),(-.24,.74,-.21)]
    # In the game, +X appears on the viewer’s left when facing the camera.
    spine=[(-x,y,z) for x,y,z in spine]
    brush=m.stroke('Squirrel brush',m.tail,spine,[.071,.073,.115,.155,.168,.151,.114,.066,.0007],m.mat('Coat on tail',image=fur(None,'tail')),48,70)
    def flick(points,uv):
        x,y,z=points.T.copy()
        k=smooth(.36,.98,1-uv[:,1])
        return stacked(x+.065*k,y+.033*k,z+.054*k)
    m.morph(brush,'Tail tip flick',flick)
    # Anchor both wing roots inside the rucksack. Their resting scale is almost zero.
    magic_wings(m,.538,-.385)
    return m
