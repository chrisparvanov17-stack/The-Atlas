"""the parts were sculpted side by side (one.py); this puts them on one picture"""
from beasts import *
ps=weigher()
for p in ps:
    d=np.load('/tmp/h/pv_'+p.n+'.npz');p.mesh=(lambda d:lambda:(d['V'],d['F']))(d)
    def pt(c,d=d):c.C,c.R,c.M,c.G=d['C'],d['R'],d['M'],d['G']
    p.paint=pt
bake('b_weigher',ps,size=1536)
