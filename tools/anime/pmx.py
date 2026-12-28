import struct,numpy as np
class R:
  def __init__(s,b): s.b=b; s.o=0
  def u(s,f):
    v=struct.unpack_from('<'+f,s.b,s.o); s.o+=struct.calcsize('<'+f); return v if len(v)>1 else v[0]
  def t(s):
    n=s.u('i'); v=s.b[s.o:s.o+n]; s.o+=n; return v.decode('utf-16-le' if s.enc==0 else 'utf-8','replace')
  def ix(s,z): return s.u({1:'b',2:'h',4:'i'}[z])
def load(p):
  r=R(open(p,'rb').read()); r.o=4; ver=r.u('f'); n=r.u('B'); g=[r.u('B') for _ in range(n)]
  r.enc,ea,vi,ti,mi,bi,moi,ri=g[:8]; [r.t() for _ in range(4)]
  N=r.u('i'); P=np.zeros((N,3),'f4');Nn=P.copy();UV=np.zeros((N,2),'f4');W=np.zeros((N,4),'f4');J=np.zeros((N,4),'i4')
  for i in range(N):
    v=r.u('8f'); P[i]=v[:3];Nn[i]=v[3:6];UV[i]=v[6:8]
    for _ in range(ea): r.u('4f')
    k=r.u('B')
    if k==0: J[i,0]=r.ix(bi);W[i,0]=1
    elif k in(1,3):
      J[i,0]=r.ix(bi);J[i,1]=r.ix(bi);w=r.u('f');W[i,:2]=w,1-w
      if k==3: r.u('9f')
    else:
      J[i]=[r.ix(bi) for _ in range(4)];W[i]=r.u('4f')
    r.u('f')
  nf=r.u('i'); f='B' if vi==1 else 'H' if vi==2 else 'i'; F=np.frombuffer(r.b,'<'+{'B':'u1','H':'u2','i':'i4'}[f],nf,r.o).astype(int).reshape(-1,3); r.o+=nf*vi
  T=[r.t().replace('\\','/') for _ in range(r.u('i'))]; M=[];o=0
  for _ in range(r.u('i')):
    a=r.t();b=r.t();d=r.u('4f');r.u('3f');r.u('f');r.u('3f');fl=r.u('B');r.u('4f');r.u('f');tx=r.ix(ti);r.ix(ti);r.u('B')
    if r.u('B')==0: r.ix(ti)
    else: r.u('B')
    r.t();c=r.u('i')//3; M.append(dict(n=a,e=b,d=d,t=T[tx] if tx>=0 else None,f=(o,o+c)));o+=c
  B=[]
  for _ in range(r.u('i')):
    a=r.t();e=r.t();p=r.u('3f');pa=r.ix(bi);r.u('i');fl=r.u('H')
    if fl&1: r.ix(bi)
    else: r.u('3f')
    if fl&0x300: r.ix(bi);r.u('f')
    if fl&0x400: r.u('3f')
    if fl&0x800: r.u('6f')
    if fl&0x2000: r.u('i')
    if fl&0x20:
      r.ix(bi);r.u('i');r.u('f')
      for _ in range(r.u('i')):
        r.ix(bi)
        if r.u('B'): r.u('6f')
    B.append(dict(n=a,e=e,p=p,pa=pa))
  S={}
  for _ in range(r.u('i')):
    a=r.t();e=r.t();r.u('B');k=r.u('B');c=r.u('i');ii=[];dd=[]
    for _ in range(c):
      if k==0: r.ix(moi);r.u('f')
      elif k==1: ii.append(r.ix(vi) if vi==4 else r.u({1:'B',2:'H'}[vi]));dd.append(r.u('3f'))
      elif k==2: r.ix(bi);r.u('7f')
      elif k<8: r.ix(vi);r.u('4f')
      else: r.ix(mi);r.u('B');r.u('28f')
    if k==1: S[a+'|'+e]=(np.array(ii),np.array(dd))
  return dict(P=P,N=Nn,UV=UV,W=W,J=J,F=F,M=M,B=B,S=S)
if __name__=='__main__':
  import sys
  for p in sys.argv[1:]:
    d=load(p);print(p,d['P'].shape,d['P'].min(0),d['P'].max(0))
    for m in d['M']: 
      v=np.unique(d['F'][m['f'][0]:m['f'][1]]);print('  ',m['n'],m['e'],m['t'],m['f'][1]-m['f'][0],len(v),d['P'][v].min(0).round(2),d['P'][v].max(0).round(2),[round(x,2)for x in m['d']])
    print([b['n']+'/'+b['e'] for b in d['B']][:30],len(d['B']));print([(k,len(v[0])) for k,v in d['S'].items()])
