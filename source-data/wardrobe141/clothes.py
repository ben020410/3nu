import numpy as np
from math import pi
from kit import stacked,sections
def dress(m,id):
    p=m.upper if id=='seolgi' else m.pelvis
    navy=m.mat('Midnight','213059');white=m.mat('Parchment','fff3dd');gold=m.mat('Honey','e6ac53')
    sage=m.mat('Sage','97a384');rib=m.mat('Knit','778661')
    def shell(name,fn,lo,hi,mat,n=14):
        m.surface(name,p,lambda u,v:fn((u-.5)*2*pi,lo+(hi-lo)*v),mat,80,n)
    def line(name,pts,r,material,parent=p):
        m.stroke(name,parent,pts,[r]*len(pts),material,12,max(12,len(pts)*2))
    def band(a,y,rows):
        z,w,d=np.moveaxis(sections(rows,y),-1,0)
        return stacked(w*np.sin(a),y,z+d*np.cos(a))
    if id=='jaha':
        def collar(a,v):
            c=np.cos(a);y=1.085-.191*v-(.063+.025*v)*abs(c)**5
            _,z,w,d=np.moveaxis(sections(m.breast,y),-1,0)
            return stacked((w+.018+.006*v)*np.sin(a),y,z+(d+.022+.011*v)*c)
        shell('Sailor collar',collar,0,.815,navy,28)
        shell('Ivory edge',collar,.815,.865,white)
        shell('Collar border',collar,.865,1,navy)
        for t in [0,1]:
            line('Piping',[tuple(collar(a,t)) for a in np.linspace(-pi,pi,45)],.008,navy)
        for s in [-1,1]:
            def tie(u,v):
                a=2*pi*(u-.5);t=1-v;w=.047*np.sin(pi*t)**.66
                return stacked(s*(.018+.084*t-.022*np.sin(pi*t))+w*np.sin(a),.843-.216*t,.246-.023*t+.007*np.sin(pi*t)+.016*np.cos(a)*np.sin(pi*t))
            m.surface('Scarf end',p,tie,navy,26,28)
        m.loft('Scarf slide',p,[(.795,0,.249,.057,.035),(.802,0,.249,.060,.036),(.865,0,.246,.056,.032),(.872,0,.246,.052,.029)],gold)
        return
    if id=='dongdong':
        rows=[(.317,-.079,.333,.362),(.329,-.079,.352,.372),(.38,-.075,.367,.390),(.418,-.074,.374,.404),(.535,-.052,.360,.378),(.668,-.019,.323,.321),(.754,.020,.298,.277),(.832,.056,.257,.225),(.868,.082,.215,.216)]
        body=lambda a,y:band(a,y,rows)
        shell('Sweatshirt ribbing',body,.317,.385,rib)
        shell('Sage sweatshirt',body,.385,.868,sage,32)
        def hood(a,v):
            c=np.cos(a);r=np.sin(pi*v)**.63
            return stacked((.265+.066*r)*np.sin(a),.665+.162*v-.145*np.maximum(-c,0)**3-.094*np.maximum(c,0)**5,.01+(.278+.060*r)*c-.162*np.maximum(-c,0)**2)
        shell('Folded hood',hood,0,1,sage,32)
        line('Hood binding',[tuple(hood(a,.73)) for a in np.linspace(-pi,pi,45)],.014,rib)
        for s in [-1,1]:
            m.ell('Eyelet',p,(s*.085,.671,.341),(.025,.025,.012),gold)
            line('Cotton drawcord',[(s*.085,.671,.348),(s*.090,.625,.346),(s*.098,.561,.345),(s*.109,.503-.022*s,.344)],.012,white)
            m.ell('Knot',p,(s*.109,.503-.022*s,.344),(.018,.019,.018),white)
        return
    rows=[(.212,-.012,.291,.214),(.224,-.013,.316,.234),(.286,-.013,.334,.254),(.32,-.008,.335,.256),(.41,.008,.330,.251),(.53,.012,.302,.232),(.603,.022,.268,.211),(.675,.028,.206,.173),(.695,.028,.162,.148)]
    body=lambda a,y:band(a,y,rows)
    for i,(l,h) in enumerate(zip([.212,.234,.246,.263,.275,.303],[.234,.246,.263,.275,.303,.695])):
        shell('College knit',body,l,h,white if i in (1,3) else navy,32 if i==5 else 7)
    def pt(x,y,sg=1,extra=.004):
        z,w,d=sections(rows,np.array([y]))[0]
        return (x,y,z+sg*(d*np.sqrt(max(0,1-(x/w)**2))+extra))
    line('Placket',[pt(-.025,y) for y in np.linspace(.221,.653,13)],.005,m.mat('Seam','142146'))
    for y in [.322,.404,.486]:
        m.ell('Pearl snap',p,pt(0,y),(.014,.014,.008),white)
    for s in [-1,1]:
        line('Side piping',[tuple(body(s*1.52,y)) for y in np.linspace(.275,.52,16)],.004,white)
        line('Welt',[pt(s*(.125+.06*v),.323+.081*v) for v in np.linspace(0,1,5)],.012,white)
        def sleeve(u,v):
            f=m.sleeves[s];a=f(u,v);center=f(u*0,v)*.5+f(u*0+.5,v)*.5
            return center+(a-center)*1.18
        for lo,hi,mat in [(.292,.335,navy),(.335,.372,white),(.372,.41,navy),(.41,1,white)]:
            m.surface('Raglan sleeve',m.arms[s],lambda u,v:sleeve(u,lo+(hi-lo)*v),mat,40,28 if hi==1 else 7)
    from wardrobe import varsity_s
    for sign,ox,oy,H in [(1,-.092,.488,.109),(-1,0,.465,.2)]:
        varsity_s(m,p,lambda x,y:pt(ox-sign*x*H,oy+y*H,sign,.007),sign,white)
    def neck(a,v):
        return stacked((.230+.039*v)*np.sin(a),.664-.058*v-.054*np.maximum(np.cos(a),0)**4,.02+(.192+.060*v)*np.cos(a))
    for l,h,mat in [(0,.29,navy),(.29,.42,white),(.42,.64,navy),(.64,.77,white),(.77,1,navy)]:shell('Collar',neck,l,h,mat,6)
