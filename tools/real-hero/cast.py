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
CAST=dict(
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
)
