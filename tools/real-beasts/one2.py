import sys;from beasts import *
import beasts,time
ps=[p for p in getattr(beasts,sys.argv[1])() if len(sys.argv)<3 or p.n in sys.argv[2:]]
import numpy as np,pickle
for p in ps:
    t=time.time();V,F=p.mesh();c=Coat(V,F);p.paint(c);np.savez('/tmp/h/pv_'+p.n,V=V,F=F,C=c.C,G=c.G,R=c.R,M=c.M);print(p.n,len(F),V.min(0).round(2),V.max(0).round(2),round(time.time()-t,1),flush=True)
