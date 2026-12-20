"""High on Gwanak. Written for the 3NU tour. No samples, sequencers or external instruments.
40 bars in D, 112.5 BPM. 23520 samples per beat, total length exactly 3675 AAC packets.
Run python3 make.py using NumPy, then run encode.sh with FFMPEG set if necessary.
"""
from pathlib import Path
import numpy as np, math, wave, json
from functools import lru_cache
S=44100; beat=23520; N=beat*160; T=beat/S
out=Path(__file__).resolve().parent
R=np.random.default_rng(34977); U=R.uniform; tau=2*np.pi
def arr():return np.zeros((2,N),np.float32)
inst,band,beatbus,space=arr(),arr(),arr(),arr()
duck=np.zeros(N,np.float32)
def clock(d):return np.arange(round(d*S),dtype=np.float32)/S
def hz(n):return 440*2**((n-69)/12)
def db(x):return 10**(x/20)
def clip(x):return np.clip(x,0.,1.)
def envelope(t,att,hold,rel):
 return (1-np.exp(-t*(3.5/att)))*np.exp(-np.maximum(t-hold,0.)*(5.5/rel))*clip((hold+rel-t)/.018)
def deposit(dst,idx,s):
 j=idx%N;k=min(N-j,s.size);dst[j:j+k]+=s[:k]
 if k<s.size:dst[:s.size-k]+=s[k:]
def put(dst,b,s,v=1,pan=0,send=0):
 idx=round(beat*b)
 for ch,p in enumerate([-1,1]):
  w=s*(v*math.sqrt(.5*(1+pan*p)))
  deposit(dst[ch],idx,w)
  if send:deposit(space[ch],idx,w*send)
def shape(s,curve):
 f=np.fft.rfftfreq(s.size,1/S);return np.fft.irfft(np.fft.rfft(s)*curve(f),s.size).astype('f')
def noise(d,lo,hi,soft=4):
 t=clock(d);a=shape(R.standard_normal(t.size,dtype='f'),lambda f: (1/(1+((f+1)/hi)**soft))*(1-1/(1+((f+1)/lo)**soft)))
 return a/(a.std()+1e-9)
def vibr(t,v):
 return np.sin(v*t+U(0,6))
# The bow consists of individually drifting divisi and two separate microphone positions.
@lru_cache(None)
def wavetable(h0,colour,seed):
 rng=np.random.default_rng(seed);t=np.arange(4096)/4096;w=np.zeros_like(t)
 for k in range(1,1+int(min(60,13800/h0))):
  f=h0*k
  if colour=='bow':
   wgt=(1.02+.63*math.exp(-((f-530)/240)**2)+.28*math.exp(-((f-1300)/410)**2)+.24*math.exp(-((f-3150)/690)**2))/(k**.92*(1+(f/4600)**2))
  elif colour=='reed':wgt=(1 if k%2 else .26)/(k**1.14*(1+(f/3400)**2))
  elif colour=='horn':wgt=(.32+.56*math.exp(-((f-540)/325)**2))/(k**.62*(1+(f/2600)**3))
  w+=np.cos(tau*k*t+rng.uniform(-2,2))*wgt*rng.uniform(.85,1.13)
 return (w/(w.std()*2)).astype('f')
def bow(b,n,d,v,pan=0,kind='bow',cnt=4,attack=.23,release=.61):
 h=hz(n);dur=T*d;t=clock(dur+release)
 for j in range(cnt):
  l=(j+.5)/cnt*2-1;det=l*9+U(-2.5,2.5);tr=U(4.62,5.63)
  ph=t*h*2**(det/1200)+(.0011*h/tau)*vibr(t,tau*U(.4,1.03))+(.00125*h/tr)*vibr(t,tau*tr)*clip(t/.32)+U(0,1)
  idx=(ph*4096).astype(np.int32)&4095
  s=wavetable(round(h),kind,j+int(n)*17)[idx]*(1+.06*vibr(t,tr*3.2)+.096*vibr(t,4.3))
  s*=envelope(t,attack*U(.78,1.17),dur,release)*(.81+.21*clip(t/max(.12,dur*.66)))
  put(inst,b+U(-.02,.019),s,v/np.sqrt(cnt),pan*.55+.49*l,.33 if kind=='bow' else .41)
@lru_cache(768)
def string(n,style,q,voice):
 # pick position and separate unwound / wound string envelopes
 h=hz(n)*(1+voice*.0017);dur=q/100.;t=clock(dur+.38)
 bass=style=='bass'; soft=style=='mute'
 decay=(.52 if bass else .095 if soft else .41 if style=='gtr' else .71)
 brightness=(.78 if bass else .55 if soft else 1.15)
 ph=t*h+.00018*h*(1-np.exp(-t*20))+.007*np.sin(t*tau*U(3,5))
 w=np.zeros_like(t);pos=U(.135,.231)
 for k in range(1,min(21,int(11200/h))):
  f=k*h; a=math.sin(math.pi*k*pos)/k**(1.25 if bass else 1.12)
  a*=1/(1+(f/(brightness*3850))**2)
  w+=a*np.sin(tau*ph*k*math.sqrt(1+(3e-6 if bass else 1.5e-5)*k*k)+U(0,.54))*np.exp(-t*(.92+.21*k+.014*k*k)/(decay*2))
 if not bass:
  a=noise(.038,1100,8200);w[:a.size]+=a*np.exp(-clock(.038)*119)*(.024 if soft else .039)
  a=noise(.13,110,320);w[:a.size]+=a*np.exp(-clock(.13)*36)*.038
 else:w=np.tanh(1.26*w)
 return w*envelope(t,.005,dur,.31 if not soft else .094)
def guitar(b,n,d,v,pan=-.39,style='gtr',j=0):
 put(band,b,string(n,style,round(d*T*100),j),v,pan,.042 if style=='bass' else .2 if style=='mute' else .29)
def strum(b,notes,v,off,style='gtr',up=False,d=.77):
 notes=list(notes)
 if up:notes.reverse()
 dt=U(.011,.019)
 for j,n in enumerate(notes):
  guitar(b+dt*j+U(-.004,.004),n,d*U(.82,1.06),v*U(.83,1.07),off,style,1 if off>0 else -1)
def kit():
 # Low felt drum, two claps, brush, airy ride and toms. No sampled recordings.
 t=clock(.58);kick=np.sin(tau*(56*t+1.07*(1-np.exp(-t*119))+.48*(1-np.exp(-t*19))))*np.exp(-t*11)
 kick+=.12*noise(.58,1250,4800)*np.exp(-t*245);kick*=clip(t/.0011)*clip((.58-t)/.12)
 t=clock(.29);sn=np.sin(t*tau*181+.98*(1-np.exp(-49*t)))*np.exp(-t*25)*.47+np.sin(t*tau*322)*np.exp(-t*30)*.23
 sn+=noise(.29,670,9300)*np.exp(-t*19)*.43;sn*=clip(t/.0013)*clip((.29-t)/.048)
 return kick,sn
K,SN=kit()
def kick(b,v):
 put(beatbus,b,K,v);t=clock(.31);deposit(duck,round(beat*b)-400,(1-np.exp(-t*390))*np.exp(-t*13)*v)
def clap(b,v):
 for j in range(5):
  t=clock(.24);a=noise(.24,910,6600);w=a*clip(t/.0018)*np.exp(-t*(53 if j<4 else 20))
  put(beatbus,b+U(-.037,.041),w,.21*v,U(-.63,.63),.29)
def snare(b,v):
 put(beatbus,b,SN,.54*v,.07,.18);clap(b,v*.8)
def sh(b,v,d,pan):
 t=clock(d);a=noise(d,6300,13500); w=a*envelope(t,.016,.006,d*.92)
 put(beatbus,b,w,v,pan,.08)
def cym(b,v,d,rev=False):
 t=clock(d);w=noise(d,4800,13600)*envelope(t,.011,.01,d)*(.36+.65*np.exp(-t*16))
 for i in range(2):put(beatbus,b-(d/T if rev else 0)+i*.022,w[::-1] if rev else w,v,(-1)**i*.6,.42)
def tom(b,n,v):
 t=clock(.58);h=hz(n);w=sum(g*np.sin(tau*(h*t*f+.33*(1-np.exp(-48*t)))) for f,g in [(1,.79),(1.52,.4),(2.06,.21)])
 w+=.13*noise(.58,420,5600)*np.exp(-t*150)
 put(beatbus,b,w*np.exp(-11*t)*clip(t/.002),v,-.24+(n-41)*.054,.29)
# bass note, low-string support, ringing top voices, acoustic guitar shape
chords={
'D':(38,[50,57,62,66,76],[50,57,62,66,69,76]),
'F':(42,[50,57,62,69,76],[54,57,62,66,69,76]),
'G':(31,[50,55,59,66,69],[50,55,59,62,69,74]),
'G6':(31,[50,55,59,64,69],[50,55,59,64,69,74]),
'B':(35,[47,54,57,62,69],[47,54,57,62,66,74]),
'A':(33,[52,57,61,64,71],[52,57,61,64,69,71]),
'S':(33,[52,57,62,64,69],[52,57,62,64,69,76]),
'E':(40,[52,55,59,62,66],[52,55,59,62,66,71]),
'C':(37,[52,57,61,64,69],[49,52,57,61,64,69]),
'P':(33,[50,57,62,66,69],[50,57,62,66,69,74]),
}
order='D F G S D C B G F G E S G A B F G F E A D C B G D F G A B A G D G F E S B F G S'.split()
# Eight independent phrases. Each interval is chosen against the actual chord under it.
motif={
0:[(0,69,.82),(.93,74,1.33),(2.42,76,.45),(3,78,1.6)],
1:[(1,76,.84),(2.02,74,1.78)],2:[(.5,71,.4),(1,74,1.05),(2.5,69,1.27)],3:[(.2,64,1.18),(1.5,69,1.96)],
5:[(2.45,69,.49),(3,73,.91)],6:[(0,74,1.32),(1.5,71,.92)],7:[(1.5,69,.64),(2.5,67,.45),(3,66,1.5)],
10:[(1.5,67,.45),(2,71,1.32)],11:[(0,69,2.28),(2.5,64,.4),(3,69,.91)],
12:[(0,71,.78),(1,74,1.23),(2.5,78,1.21)],13:[(0,76,2.05),(2.5,73,.45),(3,69,.87)],
14:[(0,71,1.31),(1.5,74,.83),(2.5,78,.41),(3,81,1.49)],15:[(1,78,.78),(2,76,.43),(2.5,74,1.23)],
16:[(0,71,1.39),(1.5,69,.92),(2.5,67,1.48)],17:[(.5,66,.41),(1,69,.86),(2,74,1.54)],
18:[(0,76,1.21),(1.5,71,1.21),(3,67,.87)],19:[(0,69,1.61),(2,73,.79),(3,76,.66)],
20:[(0,78,2.34),(2.5,76,.48),(3,74,1.35)],21:[(1,73,1.33),(3,69,.88)],
22:[(.5,66,.78),(1.5,69,.86),(2.5,71,1.87)],23:[(.5,74,1.32),(2.5,76,.58),(3.5,74,.4)],
24:[(0,78,1.29),(1.5,76,.43),(2,74,1.15),(3.5,69,.46)],
25:[(0,74,.79),(1,76,.77),(2,78,.67),(3,81,1.29)],
26:[(.5,79,1.19),(2,78,.48),(2.5,74,1.35)],
27:[(0,76,1.27),(1.5,73,1.11),(3,69,.83)],
28:[(0,71,.86),(1,74,1.19),(2.5,78,.43),(3,81,1.34)],
29:[(.5,76,.88),(1.5,73,.89),(2.5,69,1.33)],
30:[(0,71,1.12),(1.5,74,1.22),(3,69,.85)],31:[(0,66,1.92),(2.5,69,.4),(3,74,1.41)],
32:[(.5,71,1.27),(2,74,.72),(3,78,.9)],33:[(0,76,.94),(1,74,1.37),(2.5,69,1.23)],
34:[(0,67,.8),(1,71,1.31),(2.5,74,1.36)],35:[(0,69,2.68)],
36:[(0,66,.91),(1,69,.6),(2,71,1.68)],37:[(.5,69,.45),(1,66,.78),(2,64,1.43)],
38:[(0,62,1.35),(2,67,1.76)],39:[(0,69,1.82),(2.5,64,1.05)]}
assert len(order)==40
for bar,key in enumerate(order):
 b=4*bar;root,pad,notes=chords[key]
 opening=bar<4;verse=4<=bar<12;lift=12<=bar<20;breath=20<=bar<24;big=24<=bar<36;returning=bar>=36
 push=bar in [3,11,19,23,27,31,35,39]
 gain= .92 if opening else .46 if verse else .85 if lift else .62 if breath else .99 if big else .68
 for j,n in enumerate(pad):
  volume=[.132,.10,.095,.088,.063][j]*gain
  bow(b-.065,n,3.91,volume,[-.6,.6,-.45,.31,.69][j],cnt=4,attack=.32 if not opening else .19,release=.54)
 if big or lift or opening:
  bow(b,pad[0]-12,3.1,.093*gain,-.23,'horn',3,attack=.41)
 for k,(t,n,d) in enumerate(motif.get(bar,[])):
  vol=.116*gain*(1.13 if d>1 else .96)
  bow(b+t-.034,n,d,vol,.16,'bow' if lift or big or opening else 'reed',cnt=5 if big else 3,attack=.113,release=.28)
  if opening or big or lift:bow(b+t-.041,n-12,d,.092*gain,-.19,'horn',3,.104,.32)
  if verse or breath or returning:guitar(b+t,n,d+.12,.073,.28,'open',1)
  if (big or lift) and d>1:guitar(b+t,n,d*.75,.069,-.46,'open',-1)
 if verse or breath or returning or opening:
  picking=[[0,2,3,4,5,3,4,2],[0,3,4,2,5,4,2,4],[0,2,4,3,1,3,5,2],[1,2,4,5,3,2,4,3]][bar%4]
  for j,i in enumerate(picking):
   if opening and j in [2,4,7] or (breath and j==3):continue
   vol=[1,.54,.81,.58,.97,.72,.82,.77][j]*(.13 if verse else .10)
   guitar(b+j*.5+U(-.008,.014),notes[i],1.47,vol,-.38 if i<4 else .24,'open',-1 if i<3 else 1)
 if lift or big or (8<=bar<=11):
  strokes=[(0,1,.85),(.76,.44,.25),(1.48,.79,.42),(2,.62,.38),(2.49,.45,.17),(3.26,.33,.14),(3.52,.61,.43)]
  for k,(t,l,dur) in enumerate(strokes):
   if push and t>3:continue
   if (bar%2==1 and k==1) or (bar%4==2 and k==5): continue
   v=(.071 if lift else .076 if big else .048)*l
   strum(b+t,notes[1:] if k in [0,3] else notes[2:],v,-.65,'mute' if dur<.29 else 'gtr',k%2,dur)
   if big or k in [0,2,3,6]:
    strum(b+t+.021,notes[2:],v*.83,.71,'gtr',k%2,dur*.96)
 if (bar==0 or bar in [4,8,12,16,20,24,28,32,36]):
  strum(b-.011,notes,.106,.43,'open',False,2.2)
 # dry, close picked electric bass, octave pickups and passing tones
 if opening or breath or returning:pattern=[(0,root,1.9,.96),(2.48,root+12,.79,.58)]
 elif bar%2:pattern=[(0,root,1.19,1),(1.5,root,.38,.72),(2,root+12,.65,.71),(3,root,.45,.81)]
 else:pattern=[(0,root,.79,1),(.98,root+12,.39,.49),(1.5,root,.33,.78),(2.0,root,.71,.85),(3.49,root+12,.35,.57)]
 for t,n,d,v in pattern:guitar(b+t,n,d,.267*v,0,'bass')
 if (bar in [3,7,11,15,19,23,27,31,35,39]):guitar(b+3.52,chords[order[(bar+1)%40]][0]+12,.39,.14,0,'bass')
 if opening or returning or breath:
  kick(b,.48); 
  if bar in [1,2,3,21,22,23,36,37]:kick(b+2.5,.33)
  if bar in [1,2,20,21,22,36,37]:clap(b+2,.33)
 else:
  for t in ([0,1.5,2.5] if verse else [0,1.5,2,3.49] if bar%2==0 else [0,.76,2,2.5]):
   if push and t>3:continue
   kick(b+t,(.69 if big else .58)*(.78 if t%1 else 1))
  for t in [1,3]:
   if push and t==3:continue
   snare(b+t+.012,.52 if big else .41 if lift else .33)
   if big:clap(b+t+.025,.21)
   if bar%4==1 and t==3:snare(b+3.79,.10)
 if 4<=bar<=35 and not breath or bar in [2,3,22,23,36,37]:
  for j in range(16):
   if (verse or not big) and j%2 and j not in [3,11,15]:continue
   if push and j>=12:continue
   sh(b+j*.25+(.015 if j%2 else .004)+U(-.01,.012),[.031,.014,.054,.018][j%4]*U(.84,1.1)*(.68 if not big else 1),U(.086,.145) if j%4!=2 else .22, .32 if j%4 else -.37)
 if bar in [0,4,12,20,24,32,36]:cym(b,.066 if big or lift else .042,2.84)
 if bar in [3,11,19,23,31,35,39]:
  cym(b+4,.047 if returning else .064,1.56,True)
 if bar in [3,11,23,31]:
  for t,n,v in [(2.74,50,.16),(3,47,.22),(3.51,42,.25),(3.75,38,.21)]:tom(b+t,n,v)
 if bar in [7,15,27,35]:
  for t,v in [(3,.35),(3.49,.22),(3.74,.15)]:snare(b+t,v)
 print(bar+1,key,flush=True)
# Circular ambience. The end of the room tail is heard under the next opening.
for c in [0,1]:
 rng=np.random.default_rng(6210+c)
 ir=np.zeros(N,'f')
 for v,k in [(.14,.037),(.106,.049),(.069,.086),(.104,.144)]:
  ir[round(S*k*U(.97,1.09))]=v
 t=clock(2.29)
 w=rng.standard_normal(t.size,dtype='f')*clip((t-.022)/.037)*np.exp(-t*3.45)
 w=shape(w,lambda f:(1-1/(1+(f/280)**4))/(1+(f/5300)**3))
 ir[:w.size]+=w*(.68/np.sqrt(np.sum(w*w)))
 fft=lambda x:np.fft.rfft(x)
 verb=np.fft.irfft(fft(ir)*fft(space[c]),N)
 space[c]=verb+.13*np.roll(space[c],round(beat*(.75 if c==1 else 1.5)))
def balance(buf,rms):
 buf*=db(rms)/np.sqrt(np.mean(buf**2))
balance(beatbus,-21.5);balance(band,-21.8);balance(inst,-22.9);balance(space,-29.4)
mix=(band+inst+space)*(1-.36*clip(duck))+beatbus
# Speakable centre, open upper sides. Gently duck the high-string formants carrying the guide's consonants.
mid=(mix[0]+mix[1])*.5;side=(mix[0]-mix[1])*.58
mid=shape(mid,lambda f:(1-1/(1+(f/37)**5))*(1-.18*np.exp(-((f-1580)/1140)**2))*(1-.12*np.exp(-((f-340)/201)**2)))
side=shape(side,lambda f:(1-1/(1+(f/120)**5)))
mix=np.array([mid+side,mid-side])
p=np.mean(mix**2,axis=0)
t=clock(.33);h=np.zeros(N,'f');h[:len(t)]=np.exp(-t*20);h/=h.sum()
level=np.sqrt(np.maximum(np.fft.irfft(fft(p)*fft(h),N),.00002))
mix*=np.minimum(1.,(.139/level)**.48)
mix=.9*np.tanh(1.16*mix)
print('rms dB',20*np.log10(np.sqrt(np.mean(mix*mix))),'peak',np.abs(mix).max(),'jump',mix[:,0]-mix[:,-1])
with wave.open(str(out/'Gwanak.wav'),'wb') as f:
 f.setparams((2,2,S,N,'NONE','not compressed'));f.writeframes((mix.T*32767).astype('<i2').tobytes())
