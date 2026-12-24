"""Who is who: face, colours, clothes, weapon."""
A='Adults/';Pr='Professions/'
def knight(k):
    k.tunic('wool_trim');k.cuirass('lamellar');k.cowl('wool_dark');k.belts();k.straps();k.sleeve('mail');k.forearm('leather_lace');k.splints();k.shoulders();k.boots();k.cloak();k.mantle();k.clasps();k.pouch();k.baldric();k.sword()
def shadow(k):
    k.tunic(('plain',dict(main='#1c1724')),z1=.60);k.cuirass('harness');k.cowl('wool_dark');k.belts();k.tassets('plate',L=.27);k.sleeve('mail');k.forearm('plate');k.shoulders(top='harness',paint='plate',spike=.035);k.boots('mail','plate');k.cloak(ragged=1);k.helm(horn='steel');k.clasps();k.shield();k.sword(.88,1.25)
def viking(k):
    k.tunic('plain',z1=.58,flare=.36);k.cuirass('hide');k.cowl('wool_dark');k.belts(main='belt');k.straps('studs',L=.20,skip=(3,10));k.sleeve('linen',off=.012,grow=.016);k.forearm('leather_wrap');k.shoulders(top='hide',paint='leather_lace',n=2);k.boots('leather_wrap',None,off=.014);k.cloak(L=1.05);k.mantle(700,.060,1.45);k.pouch();k.clasps();k.beard(.15,520);k.shield();k.axe()
def ranger(k):
    k.tunic('plain',z1=.56);k.cuirass('hide',off=.018,bulge=.004);k.yoke('felt');k.hood('felt',deep=.032);k.belts();k.sleeve('linen',off=.010,grow=.008);k.forearm('leather_lace');k.splints('leather_lace');k.boots('leather_wrap',None);k.cloak('felt',L=1.0,ragged=1);k.pouch();k.pouch(1.25,name='pouch2');k.baldric();k.sword(.46,1.25);k.back_sword(.55)
def ninja(k):
    k.tunic('plain',z1=.66,flare=.26);k.cuirass('plain',off=.016,bulge=0);k.cowl('wool_dark');k.belts(main=('plain',dict(main='#7c211c')),second='strap',buckle=None);k.sash(('plain',dict(main='#7c211c')));k.sleeve('plain',off=.007,grow=.004);k.forearm('leather_wrap');k.splints('splint');k.shoulders(top='leather_lace',paint='leather_lace',n=3,k0=.94);k.boots('leather_wrap',None);k.mask('plain');k.hood('plain',deep=.006,peak=.004);k.baldric();k.sword(.60,.8);k.back_sword(.60)
def princess(k):
    k.gown('gown',open_=.0,flare=1.0);k.cuirass('bodice',off=.014,bulge=0,low=.99);k.collar('bodice');k.belts(main='gold',second=None,buckle='rosette');k.tassets('scale',L=.20);k.sleeve('silk',off=.008,grow=.006);k.forearm('silk',name='under');k.bell('gown',L=.22,t0=.10);k.shoulders(top='plate_rose',paint='plate',n=3,k0=.86);k.boots('leather_wrap',None);k.cloak();k.clasps();k.crown(h=.05,gem='#ff7ab0');k.sceptre('#ff8cc0')
def ice(k):
    k.gown('gown',flare=1.05);k.cuirass('scale',off=.015,bulge=0,low=.99);k.collar('gold',h=.12,flare=.075);k.belts(main='gold',second=None);k.tassets('scale',L=.24);k.sleeve('scale',off=.007,grow=.005);k.forearm('silk',name='under');k.bell('gown',L=.26,t0=.10);k.shoulders(top='plate_rose',paint='plate',n=2,k0=.86,spike=.03);k.boots('leather_wrap',None);k.cloak(L=1.30);k.mantle(620,.05,1.2);k.crown(h=.066,spikes=11,gem='#9fe4ff');k.sceptre('#8fe0ff',q1=.38)
def rose(k):
    k.gown('gown',flare=1.15);k.cuirass('bodice',off=.014,bulge=0,low=.99);k.collar('gown',h=.14,flare=.085);k.cowl(('silk',dict(trim='#4a1820')),thick=.25);k.belts(main='gold',second=None);k.sleeve('gown',off=.012,grow=.010);k.forearm('silk',name='under');k.bell('gown',L=.28,t0=.10);k.shoulders(top='plate_rose',paint='plate',n=3,k0=.88);k.boots('leather_wrap',None);k.cloak(L=1.30);k.clasps();k.crown(h=.07,spikes=9,gem='#ff3a4a');k.sceptre('#ff4a5e')
def mage(k):
    k.tunic(('plain',dict(main='#221c3a')),z1=.20,flare=.26,fold=.6);k.gown('stars',open_=.62,flare=1.0,off=.030);k.cuirass('bodice',off=.016,bulge=0);k.yoke('stars',z1=1.3);k.collar('bodice',h=.10);k.belts();k.pouch();k.sleeve('stars',off=.010,grow=.010);k.forearm('leather_lace',name='under');k.bell('stars',L=.26,t0=.12);k.boots();k.circlet(gem='#7ad7ff');k.clasps();k.staff('#7ad7ff')
def witch(k):
    k.tunic('plain',z1=.55,flare=.22,fold=.5);k.gown('gown',open_=.55,flare=1.0,off=.028,ragged=1);k.cuirass('hide',off=.015,bulge=0);k.collar('felt',h=.11,flare=.07);k.belts();k.straps('studs',L=.16,skip=(5,6,7,8));k.pouch();k.pouch(1.2,name='pouch2');k.sleeve('plain',off=.009,grow=.006);k.forearm('leather_lace',name='under');k.bell('gown',L=.25,t0=.12);k.boots('leather_wrap',None);k.cloak('felt',ragged=1);k.hat('felt');k.clasps();k.staff('#9dff5a',wig=.02,claw=5)
def fairy(k):
    k.tunic(('linen',dict(trim='#7a7152')),z1=.50,flare=.45);k.tassets('leaf',L=.36,az=(0,.6,1.2,1.8,2.4,3.0,-.6,-1.2,-1.8,-2.4));k.tassets('leaf',L=.24,az=(.3,.9,1.5,2.1,2.7,-.3,-.9,-1.5,-2.1,-2.7),name='tat');k.cuirass('leaf',off=.014,bulge=0);k.collar('leaf',h=.07);k.belts(main='belt',second=None);k.sleeve('linen',off=.008,grow=.004);k.forearm('leather_lace');k.splints('leaf');k.shoulders(top='leaf',paint='leaf',n=3,k0=.86,spike=.02);k.boots('leather_wrap','leaf');k.wings();k.circlet(gem='#b8ff8a');k.staff('#9dff8a',-.30,.36,.010,4,size=.7)
def classic(k):
    k.gown('plain',flare=.8,z1=.22,folds=11);k.tassets('linen',L=.42,az=(0,),name='apron');k.cuirass('hide',off=.012,bulge=0,high=1.36,cut=.09);k.cowl('wool_dark',thick=1.2);k.yoke('felt',z1=1.36);k.belts();k.pouch();k.sleeve('linen',off=.014,grow=.014);k.forearm('leather_lace');k.boots('leather_wrap',None);k.baldric();k.sword(.50,1.1)
def ballstar(k):
    k.gown('silk',flare=1.35,folds=17);k.cuirass('bodice',off=.013,bulge=0,low=.99);k.cowl('silk',thick=.35);k.belts(main='gold',second=None,buckle='rosette');k.sleeve('silk',off=.020,grow=.026);k.forearm('silk',name='under');k.boots('leather_wrap',None);k.cloak(L=1.2);k.clasps();k.circlet(gem='#ff9ccf');k.sceptre('#ff9ccf')
def newyear(k):
    k.gown('stars',flare=1.2);k.cuirass('stars',off=.014,bulge=0,low=.99);k.collar('gold',h=.12,flare=.075);k.belts(main='gold',second=None,buckle='rosette');k.sleeve('stars',off=.009,grow=.006);k.forearm('silk',name='under');k.bell('stars',L=.27,t0=.10);k.shoulders(top='plate_rose',paint='plate',n=2,k0=.86,spike=.022);k.boots('leather_wrap',None);k.cloak('stars',L=1.32);k.clasps();k.crown(h=.06,spikes=12,gem='#ffe9a0');k.sceptre('#ffe08a')
# the dead: only their bones, and what is left of the clothes
def eyes(k,c):
    for s in(-1,1):k.gem((s*.031,-.080,1.690),(s*.1,-1,0),.0048,c,'head')
def dead(k,z1=.6):k.gown('plain',z1=z1,flare=.55,open_=.25,off=.012,folds=8,ragged=1)
def sk_servant(k):dead(k,.58);k.cowl('wool_dark',thick=1.1);k.belts();k.baldric();k.pouch();k.forearm('leather_wrap');k.boots('leather_wrap',None);k.axe();eyes(k,'#ffa040')
def sk_warrior(k):dead(k,.56);k.belts();k.tassets('plate',L=.24);k.shoulders(top='harness',paint='plate',n=3);k.forearm('plate');k.boots('leather_wrap','plate');k.cloak(L=1.12,ragged=1);k.mantle(420,.05,1.);k.clasps();k.helm(horn='steel',mail=None);k.shield();k.sword(.84,1.2);eyes(k,'#ff5a2a')
def sk_mage(k):k.gown('gown',z1=.10,open_=.5,flare=1.0,off=.024,ragged=1);k.yoke('felt',z1=1.30);k.belts();k.pouch();k.sleeve('felt',off=.004,grow=.012);k.bell('gown',L=.27,t0=.10);k.cloak('felt',L=1.25,ragged=1);k.hood('felt',deep=.034);k.clasps();k.staff('#b48cff',wig=.018,claw=5);eyes(k,'#c0a0ff')
def sk_thief(k):dead(k,.62);k.yoke('felt');k.hood('felt',deep=.03);k.belts();k.sash('plain');k.baldric();k.forearm('leather_lace');k.boots('leather_wrap',None);k.cloak('felt',L=.95,ragged=1);k.sword(.44,1.15);k.back_sword(.5);eyes(k,'#a8ff7a')
from folk import *
def F(sex,head,wear,**o):return dict(dict(sex=sex,head=A+('Male_Adult_' if sex=='m' else 'Female_Adult_')+head if '/' not in head else head,wear=wear,soft=1,web=(1024,512,512),tired=.5),**o)
W='wool_dark'
def shop(k):dress(k,'#5e2230',sl=L('#cfc2a6'));vest(k,HD('#3c2618'));k.belts();apron(k,L('#c4b79c'),bib=0,L=.60);k.cowl(C('felt','#8a6a3a'),thick=.9);goods(k)
def smith(k):rolled(k,'#8d7f6c');trousers(k,C('plain','#33291f'));apron(k,HD('#4a2c1c'),L=.55);k.belts(second=None);k.forearm('leather_lace',t0=.35);headband(k,C('felt','#5e2018'));hammer(k,L=.34,h=.075,r=.027)
def mech(k):rolled(k,'#a89c86');trousers(k,C('plain','#33424e'));vest(k,HD('#5a3820'));k.belts();k.pouch();k.pouch(1.2,name='pouch2');k.forearm('leather_lace',t0=.25);goggles(k);wrench(k)
def fisher(k):rolled(k,'#a3966f');trousers(k,C('plain','#39422e'),'leather_lace');vest(k,C('felt','#4a5236'));k.belts();k.pouch();hat(k,('straw',{}),h=.085,brim=.095,droop=.045,wave=.016,band=C('felt','#33443e'));rodline(k)
def traveller(k):shirt(k,'#a59878');k.tunic(C('plain','#5a4a2e'),z1=.62);vest(k,HD('#4e3420'));k.belts();pack(k);k.baldric();hat(k,C('felt','#4e3826'),h=.105,brim=.065,band='strap',droop=.03,wave=.012);stick(k,.86,0);k.cowl(C('felt','#4a5a4c'))
def gardener(k):dress(k,'#4c5e36',sl=L('#c9bc98'));k.belts(second=None);apron(k,C('felt','#8a5a38'));hat(k,('straw',{}),h=.080,brim=.115,droop=.045,wave=.018,band=C('felt','#8a4450'));can(k)
def mapper(k):dress(k,'#24565a',sl=L('#c4b898'),z1=.16);vest(k,HD('#5a3a22'));k.belts();satchel(k,'#6a4326');beret(k,C('felt','#8a4028'));specs(k);scroll(k)
def sailor(k):P_=('stripes',dict(main='#7a2a20',trim='#cfc6b2'));arms(k,P_);k.cuirass(P_,off=.012,bulge=0,high=1.475,cut=.045);trousers(k,C('plain','#1f3148'));k.belts(second=None);k.sash(C('plain','#7a2a20'));headband(k,C('felt','#7a2a20'));k.baldric(('wrap',dict(leather='#8a7348')))
def captain(k):longcoat(k,C('gown','#1b2740'),z1=.40);trousers(k,C('plain','#2a2a30'),'leather_lace');k.cowl(L('#c9c0ac'),thick=1.1);k.collar(C('gown','#1b2740'),h=.09);k.belts();k.shoulders(top='gold',paint='gold',n=1,k0=.86);hat(k,C('felt','#141c30'),h=.075,brim=.0,front=.055,band='gold',top=1.12,droop=.02);spyglass(k)
def geologist(k):shirt(k,'#a98f64');trousers(k,C('plain','#4c3a28'));k.tunic(C('plain','#7a5a34'),z1=.72,flare=.3);vest(k,C('felt','#7a5a34'));k.belts();k.pouch();satchel(k,'#4c4a34');hat(k,HD('#5e4024'),h=.09,brim=.075,band='strap',droop=.025,wave=.010);pick(k)
def herbalist(k):dress(k,'#4e4262',sl=L('#b9b896'));vest(k,C('felt','#59683e'));k.belts();k.pouch();apron(k,L('#8c9670'),bib=0);k.yoke(C('felt','#4c5a38'),z1=1.36);flowers(k,['#8a7ab0','#c8c4a8','#6a8a4a']);basket(k,'herb')
def granny(k):dress(k,'#42304a');k.yoke(('check',dict(main='#6a2a30',trim='#8c7c60')),z1=1.22);k.belts(second=None);apron(k,L('#b8ac90'),bib=0);scarf(k,C('felt','#7a2c2c'));specs(k);stick(k,.80)
def forester(k):P_=('check',dict(main='#6a2018',trim='#8a5a40'));arms(k,P_);k.cuirass(P_,off=.012,bulge=0,high=1.475,cut=.045);trousers(k,C('plain','#3a3022'));k.straps('studs',L=.14,skip=(5,6,7,8));k.belts();k.cloak(C('felt','#2c3d22'),L=.95);k.mantle(420,.05,1.);k.clasps();k.pouch();k.axe(.66)
def stargazer(k):k.gown(C('stars','#1c2146'),z1=.09,flare=1.);k.cuirass(C('stars','#1c2146'),off=.014,bulge=0);arms(k,C('stars','#1c2146'));k.bell(C('stars','#1c2146'),L=.24,t0=.12);k.belts(main='gold',second=None);k.cloak(C('felt','#12142c'),L=1.25);k.clasps();k.collar(C('stars','#1c2146'));k.circlet(gem='#ffe0a0');spyglass(k)
def teller(k):dress(k,'#7c3524',sl=L('#c4a688'));k.cuirass(C('bodice','#7c3524'),off=.018,bulge=0);k.belts(second=None);k.sash(C('silk','#24565a'));k.yoke(C('silk','#24565a','#c8a860'),z1=1.33);flowers(k,['#b8683a','#d8b878','#24686a']);book(k,'#4a2a5a')
def scribe(k):k.gown(C('plain','#33283f'),z1=.09,flare=.8);k.cuirass(C('plain','#33283f'),off=.016,bulge=0);arms(k,C('plain','#33283f'));k.bell(C('plain','#33283f'),L=.17,t0=.10);k.belts();k.pouch();k.yoke(C('felt','#241c30'),z1=1.34);beret(k,C('felt','#241c30'));specs(k);sheet(k);quill(k)
def poet(k):shirt(k,'#cfc4ae');k.tunic(C('plain','#2c4258'),z1=.60);vest(k,C('bodice','#5c2338'));k.belts();k.cloak(C('felt','#2c4258'),L=.95);k.clasps();k.cowl(L('#cfc4ae'),thick=1.2);beret(k,C('felt','#5c2338'),side=.045);sheet(k);quill(k,'#5a8aa8')
def builder(k):rolled(k,'#b5a88c');trousers(k,C('plain','#3a465a'));vest(k,HD('#8a4a20'));k.belts();k.pouch();k.pouch(1.2,name='pouch2');headband(k,C('felt','#a87a24'));k.forearm('leather_wrap',t0=.3);hammer(k);scroll(k)
def trader(k):shirt(k,'#5e7f6c');k.tunic(C('gown','#46243a'),z1=.55);k.cuirass(C('bodice','#46243a'),off=.022,bulge=0);k.belts(main='gold');k.sash(C('silk','#a07a30'));goods(k);k.cowl(C('silk','#a07a30'),thick=.8);headband(k,C('silk','#46243a'));k.clasps()
def counter(k):k.gown(C('gown','#40285e'),z1=.10,flare=.8,open_=.2);trousers(k,C('plain','#2a2433'));k.cuirass(C('bodice','#40285e'),off=.018,bulge=0);arms(k,C('gown','#40285e'));k.belts();k.pouch();k.cowl(L('#b8aec8'));hat(k,C('felt','#2c1c44'),h=.10,brim=.035,band='gold',droop=.0,wave=.003,dome=.6);specs(k);abacus(k)
def digger(k):shirt(k,'#a8946a');trousers(k,C('plain','#5c472c'));vest(k,C('felt','#6e5636'));k.belts();satchel(k,'#5e3e22');k.cowl(L('#8c7450'));hat(k,('straw',{}),h=.090,brim=.080,band=C('felt','#5a2c1e'),droop=.03,wave=.014);brush(k)
def keeper(k):k.gown(('gown',dict(main='#a49a82',gold='#a08040')),z1=.08,flare=.85);k.cuirass(C('plain','#a49a82'),off=.014,bulge=0);arms(k,C('plain','#a49a82'));k.bell(C('gown','#a49a82'),L=.24,t0=.05);k.belts(main='gold');k.cloak(('cloak',dict(cloak='#5c1a1e')),L=1.28);k.yoke(C('felt','#5c1a1e'),z1=1.34);k.clasps();k.circlet();scroll(k,'#a08040')
def tom(k):shirt(k,'#b7ab8e');k.tunic(C('plain','#4a3c30'),z1=.60);trousers(k,C('plain','#3c342c'));vest(k,C('bodice','#5a2826'));k.belts();k.cowl(('check',dict(main='#2f4a5a',trim='#a89a7a')),thick=1.2);hat(k,C('felt','#262022'),h=.13,brim=.045,top=1.02,band=C('felt','#5e2826'),droop=-.004,wave=.004,dome=1.5);suitcase(k)
def postman(k):longcoat(k,C('plain','#7a221c'),z1=.62,open_=.2,flare=.45);trousers(k,C('plain','#1c2436'),'leather_lace');k.collar(C('plain','#1c2436'),h=.07);k.belts();satchel(k,'#5a3820');hat(k,C('felt','#1c2436'),h=.065,brim=0,front=.055,band='gold',top=1.04);sheet(k)
def bard(k):shirt(k,'#bdaa7c');k.tunic(C('gown','#23504a'),z1=.58);vest(k,C('bodice','#7c2c22'));k.belts();k.cloak(C('felt','#23504a'),L=.90);k.clasps();beret(k,C('felt','#23504a'),side=.05);k.pouch();lute(k)
def baker(k):rolled(k,'#c9c0ae');trousers(k,C('plain','#4a5058'));apron(k,L('#d0c8b8'),L=.60);k.belts(main='linen',second=None,buckle=None);headband(k,L('#d0c8b8'));basket(k,'bread')
def carpenter(k):rolled(k,'#8f9a78');trousers(k,C('plain','#43372a'));apron(k,HD('#6a4a28'),L=.45);k.belts();k.pouch(1.2,name='pouch2');hat(k,C('felt','#5a6442'),h=.055,brim=0,front=.05,top=1.10);saw(k)
def lost(k):

    dress(k,'#7d8ea6',flare=1.02,sl=L('#a9b0b8'));k.belts(second=None);k.yoke(C('silk','#8fa0b8','#c8ccd0'),z1=1.36)
def florist(k):dress(k,'#8c4a62',sl=L('#cdb9ae'));k.belts(second=None);apron(k,C('felt','#5e7046'));k.yoke(C('silk','#a86a80','#d0b4a0'),z1=1.36);flowers(k,['#c86a84','#d8c0a8','#c8883a']);basket(k,'flower')
def guard(k):k.tunic('plain',z1=.60);trousers(k,C('plain','#2a3040'));k.cuirass('lamellar');k.cowl(W);k.belts();k.sleeve('mail');k.forearm('leather_lace');k.splints();k.shoulders(n=2);k.boots('leather_wrap','plate');k.cloak(C('felt','#252f46'),L=1.1);k.mantle(420,.05,1.);k.clasps();lantern(k)
def walk1(k):dress(k,'#6e3a26',sl=L('#b8a47c'));k.belts(second=None);k.yoke(C('felt','#2c5048'),z1=1.32);headband(k,C('felt','#2c5048'));apron(k,L('#a8987a'),bib=0);basket(k,'apple')
def walk2(k):dress(k,'#33496a',sl=L('#c4bca8'));vest(k,HD('#3c2a20'));k.belts(second=None);apron(k,L('#c0b8a4'),bib=0,L=.5);basket(k,'bread')
def walk3(k):rolled(k,'#8a8c66');trousers(k,C('plain','#3e362a'));vest(k,HD('#4c3422'));k.belts();hat(k,('straw',{}),h=.085,brim=.095,droop=.035,wave=.016,band='strap');broom(k)
def teach_f(k):k.gown(C('gown','#1f3e4c'),flare=.9);k.cuirass(C('bodice','#1f3e4c'),off=.015,bulge=0);k.collar(L('#cbbfa4'),h=.09);k.belts(main='gold',second=None);arms(k,L('#c4b89c'));k.yoke(C('felt','#24485a'),z1=1.36);k.clasps();specs(k);k.staff('#ffd27a')
def teach_m(k):k.gown(C('plain','#24352c'),z1=.09,flare=.9,open_=.35);trousers(k,C('plain','#23261f'));k.cuirass(C('bodice','#24352c'),off=.017,bulge=0);arms(k,C('plain','#24352c'));k.bell(C('gown','#24352c'),L=.25,t0=.12);k.belts();k.pouch();k.cloak(C('felt','#1a2a22'),L=1.25,ragged=1);k.yoke(C('felt','#1a2a22'),z1=1.32);k.clasps();k.beard(.22,560);specs(k);k.staff('#8dffb0')
def father_frost(k):longcoat(k,C('gown','#6e1218'),z1=.30,open_=.12,flare=.8);trousers(k,C('plain','#3c1012'),'leather_lace');k.belts(second=None);k.cloak(('cloak',dict(cloak='#6a1016')),L=1.20);k.mantle(820,.068,1.35);k.beard(.30,760);k.pouch();hat(k,C('felt','#6e1218'),h=.12,brim=.012,band='gold',top=.9,droop=0,wave=0);k.staff('#ffe0a0')
def old_master(k):k.tunic(C('plain','#4c3c28'),z1=.52);trousers(k,C('plain','#38301f'));k.cuirass(HD('#4a2e1c'),off=.018,bulge=0);arms(k,L('#a08e68'));k.forearm('leather_lace');k.belts();k.pouch();k.cloak(('cloak',dict(cloak='#1f2c3e')),L=1.22);k.mantle(720,.062,1.35);k.clasps();k.beard(.27,700);k.staff('#ffd27a')
def grandpa(k):longcoat(k,HD('#6a4a30'),z1=.50,open_=.14,flare=.5);trousers(k,C('plain','#3a332c'),'leather_wrap');k.belts(second=None);k.mantle(520,.050,.9);k.cowl(('check',dict(main='#5a2a26',trim='#9a8a6c')),thick=1.3);hat(k,C('felt','#4a3a2c'),h=.115,brim=.0,top=1.12,band='fur',droop=0,wave=.004,dome=.8);k.beard(.11,520);stick(k,.86)
def champion(k):k.tunic(('gown',dict(main='#1c2d5c',gold='#c9a24a')),z1=.60,flare=.5);trousers(k,C('plain','#182548'));k.cuirass('lamellar',off=.024);k.cowl(C('felt','#121c3c'));k.belts(main='gold');k.sleeve('mail');k.forearm('leather_lace');k.splints();k.shoulders(top='gold',n=3);k.boots('leather_wrap','plate');k.sash(C('silk','#2a4a9c'));k.cloak(('cloak',dict(cloak='#1a2a5a')),L=1.28);k.clasps();k.circlet();k.sword(.82,1.0);k.feathers(('plain',dict(main='#d9cfb8')),('plain',dict(main='#c9a35c')))
CAST=dict(
 v10=F('m','05',grandpa,age=.9,hairs='#ffffff',hairc='#e4e0d8',tuck='hat',tone=(.90,.79,.73)),
 rashkov=dict(sex='m',head=A+'Male_Adult_07',wear=champion,stubble=.7,hairs='#241610',hairc='#241610',beardh='#241610',locks=(430,),pal=dict(steel='#d8cfb8',gold='#d0a850',gem='#2f7af0',cloak='#1a2a5a',main='#1c2d5c')),
 knight=dict(sex='m',head=A+'Male_Adult_02',wear=knight,stubble=1,locks=(430,),scars=((.585,.225,.599,.355),),hairs='#3b281a'),
 shadowknight=dict(sex='m',head=A+'Male_Adult_06',wear=shadow,stubble=.8,tuck='helm',tone=(.80,.76,.78),pal=dict(gem='#7a3ac0',steel='#4a4a58',gold='#7a6a9c',cloak='#1e1530',dark='#201c28',leather='#2a2026',main='#3a2560',lace='#4a2a6a',fur='#2a2530',wood='#2a2430',trim='#8a80a8'),under=('#26222c','#201d26')),
 barbarian=dict(sex='m',head=A+'Male_Adult_20',wear=viking,beard=1,locks=(520,1.7),hairs='#94552c',scars=((.40,.24,.42,.36),),warpaint=((.435,.32,.055,.006,.35,'#27486a',.85),(.435,.338,.05,.006,.35,'#27486a',.8),(.565,.32,.055,.006,-.35,'#27486a',.85),(.565,.338,.05,.006,-.35,'#27486a',.8)),pal=dict(main='#3a4a58',cloak='#2b3138',fur='#5a4836',leather='#54361f'),under=('#5a4c3a','#4a3c2c')),
 rogue_hooded=dict(sex='m',head=A+'Male_Adult_08',wear=ranger,stubble=1,tuck='hood',pal=dict(main='#2c3a26',cloak='#22301e',dark='#2a2c22',steel='#6c7276',gold='#7e6a42'),under=('#3e3a2c','#33291f')),
 ninja=dict(sex='m',head=A+'Male_Adult_09',wear=ninja,tuck='hood',pal=dict(main='#20222a',dark='#1a1b22',leather='#2a2524',cloak='#20222a',gold='#6e6250',steel='#565c64'),under=('#1e2027','#1a1b21')),
 princess=dict(sex='f',head=A+'Female_Adult_08',wear=princess,closed=1,lips='#c0606a',pal=dict(gem='#8a2a5a',main='#8a4456',cloak='#6a2c42',trim='#d8c8b4',gold='#c09a56',steel='#a8a8ac'),under=('#b09a90','#4a3a38')),
 icequeen=dict(sex='f',head=A+'Female_Adult_01',wear=ice,closed=1,hairc='#d3dbe4',tone=(.88,.90,.94),lips='#8a7a92',soot=.3,pal=dict(gem='#3a78a8',main='#4c7288',cloak='#7e9cb0',trim='#d5e2ea',gold='#d4e2ea',steel='#d6e6ee',fur='#c5ced6',dark='#5a7080',leather='#55616c',lace='#7fa0b4'),under=('#8aa2b0','#4c5c68')),
 rosequeen=dict(sex='f',head=A+'Female_Party_02',wear=rose,closed=1,lips='#b03a44',pal=dict(main='#7a1a26',cloak='#4c0f1a',trim='#caa878',gold='#c89a48',steel='#b08a48'),under=('#6a2028','#3a1a1c')),
 mage=dict(sex='f',head=Pr+'Business_Female_04',wear=mage,lips='#b0606a',pal=dict(main='#2e2458',cloak='#2e2458',trim='#b8b0c8',gold='#b8924e',leather='#4a3226'),under=('#3a3252','#2c2638')),
 witch=dict(sex='f',head=A+'Female_Adult_03',wear=witch,tuck='hat',lips='#7a3a5a',tone=(.88,.84,.86),pal=dict(main='#35204a',cloak='#231a2c',trim='#7a6a8a',gold='#84709c',leather='#33262c',dark='#2a2230'),under=('#2e2438','#241c2c')),
 fairy=dict(sex='f',head=A+'Female_Adult_15',wear=fairy,hairc='#7e3418',lips='#c06a5a',wing=('#5f8a4a','#d8c878'),pal=dict(main='#3c5a2c',trim='#5a6c38',gold='#a08a4a',leather='#4e3a22',cloak='#3c5a2c'),under=('#6a7450','#4a4a30')),
 classic=dict(sex='f',head=A+'Female_Adult_14',wear=classic,lips='#b8645e',pal=dict(main='#5c4632',cloak='#4a3a4a',trim='#a89a7c',dark='#5a3a34',gold='#96753e'),under=('#b8a888','#4a3c30')),
 ballstar=dict(sex='f',head=A+'Female_Adult_17',wear=ballstar,closed=1,lips='#c8607a',pal=dict(gem='#b8487a',main='#9a4468',cloak='#7a3354',trim='#b8708f',gold='#c9a064',steel='#a8a8ac'),under=('#a87888','#4a2c38')),
 newyear=dict(sex='f',head=A+'Female_Adult_11',wear=newyear,closed=1,lips='#a8485a',pal=dict(main='#141c3c',cloak='#10162e',trim='#c0a468',gold='#d0a85a',steel='#b0b4c0',gem='#caa85a'),under=('#2a3050','#1a1c2c')),
 skeleton_minion=dict(sex='m',bones=1,head=A+'Male_Adult_02',wear=sk_servant,web=(1024,512,512),pal=dict(main='#4a3a28',cloak='#3a2e22',gold='#6a5a3c',steel='#6a665c')),
 skeleton_warrior=dict(sex='m',bones=1,head=A+'Male_Adult_02',wear=sk_warrior,web=(1024,512,512),pal=dict(main='#4a1e18',cloak='#2c1512',trim='#6a5a48',gold='#7a6440',steel='#6c6860',fur='#3a322a',leather='#33241a')),
 skeleton_mage=dict(sex='m',bones=1,head=A+'Male_Adult_02',wear=sk_mage,web=(1024,512,512),pal=dict(main='#2a2140',cloak='#1c1630',trim='#6a5f88',gold='#6c5c80',leather='#2e2430',dark='#1c1826')),
 skeleton_rogue=dict(sex='m',bones=1,head=A+'Male_Adult_02',wear=sk_thief,web=(1024,512,512),pal=dict(main='#2f3a2a',cloak='#1f281c',dark='#22261e',steel='#63686a',gold='#6a5c40',leather='#33281c')),
 j_shop=F('f','02',shop,hairc='#4a2414',lips='#a8564e'),
 j_smith=F('m','05',smith,beard=1,hairs='#4a3222',hairc='#3a281c',locks=(430,)),
 j_mech=F('f','12',mech,lips='#a8605a'),
 j_fish=F('m','13',fisher,stubble=1,beard=0,tuck='hat',beardh='#9a9288',hairc='#a8a298'),
 j_trav=F('m','07',traveller,stubble=1,tuck='hat'),
 j_gard=F('f','15',gardener,tuck='hat',hairc='#7a3a1c',lips='#b0605a'),
 j_map=F('f','03',mapper,tuck='hat',lips='#a0585a'),
 j_sail=F('m','16',sailor,stubble=.7,hairc='#8a5426',beardh='#7a4a24'),
 j_capt=F('m','03',captain,beard=1,hairs='#e8e4da',hairc='#b9b4aa',tuck='hat'),
 j_geo=F('f','07',geologist,tuck='hat',lips='#a8605a'),
 j_herb=F('f','14',herbalist,hairc='#3a2418',lips='#a05a52'),
 j_gran=F('f','02',granny,age=1.,tuck='hood',hairc='#c4c0b8',lips='#96605a',tone=(.90,.83,.78),tired=1.6),
 j_for=F('m','06',forester,beard=1,hairs='#7a4624'),
 j_star=F('f','17',stargazer,hairc='#c8a864',lips='#b0606a',closed=1),
 j_tale=F('f','08',teller,hairc='#5a2618',lips='#b0544a'),
 j_scribe=F('m','13',scribe,stubble=.6,age=.6,tuck='hat',beardh='#98938a',hairc='#a09a90'),
 j_poet=F('m','01',poet,tuck='hat'),
 j_build=F('f','11',builder,lips='#a05a52'),
 j_trad=F('m','04',trader,stubble=.5),
 j_count=F('m','15',counter,tuck='hat',stubble=0),
 j_arch=F('f','05',digger,tuck='hat',hairc='#8a5a30',lips='#a8605a'),
 j_keeper=F('m','03',keeper,age=.9,beard=1,hairs='#ffffff',hairc='#d0ccc2',tired=1.2),
 j_tom=F('m','11',tom,tuck='hat',hairc='#8a4a24'),
 j_post=F('m','12',postman,tuck='hat'),
 j_bard=F('m','02',bard,tuck='hat',stubble=.5),
 j_bake=F('m','13',baker,stubble=.6),
 j_carp=F('m','08',carpenter,tuck='hat',stubble=.6,hairc='#a87a44'),
 nezab=F('f','Children/Female_Child_01',lost,hairline=[(0,372),(80,384),(150,340),(182,284),(212,276),(246,284),(282,252),(330,212),(395,152),(450,110),(500,118),(540,165),(600,205),(648,272),(662,282),(690,277),(716,290),(760,342),(830,388),(900,372),(900,0),(0,0)],hairs='#4a3524',hairc='#4a3524',tone=(.97,.92,.90)),
 j_flor=F('f','04',florist,hairc='#a85a2c',lips='#b8646a'),
 j_guard=F('f','13',guard,hairc='#3a2a20',lips='#a05c58',pal=dict(main='#2a344c',cloak='#252f46')),
 j_walk1=F('f','14',walk1,hairc='#4c2a1a',lips='#a8605a'),
 j_walk2=F('f','01',walk2,hairc='#a88048',lips='#b06060'),
 j_walk3=F('m','20',walk3,stubble=1,tuck='hat',beardh='#8a847a'),
 teacherf=F('f',Pr+'Business_Female_02',teach_f,hairc='#6a4a30',lips='#a8545a',pal=dict(gem='#c8a050')),
 teacherm=F('m','05',teach_m,hairs='#8a857c',hairc='#8a857c'),
 santa=F('m','05',father_frost,age=.6,pal=dict(fur='#98928a'),hairs='#ffffff',hairc='#f0ece4',tuck='hat',tone=(.90,.78,.72)),
 elder=F('m','03',old_master,age=.9,hairs='#ffffff',hairc='#d4d0c6',tired=1.2),
)
