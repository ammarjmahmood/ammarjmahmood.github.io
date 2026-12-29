"""TRACE 04 • build123d 0.13.0 • dimensions in mm. Run in a new output folder."""
from build123d import *

from pathlib import Path
from itertools import combinations
import json, math, struct, base64
out=Path('models'); out.mkdir(exist_ok=True)
DROP=105; PCD=48; HOLE=6.6; TIP=176.5; STROKE=42
P=[(25,0),(0,25),(-25,0),(0,-25)]
P=[(x*PCD/50,y*PCD/50) for x,y in P]
Q=[(x,y-DROP) for x in (-23,23) for y in (-23,23)]
parts=[]; meshes=[]; report={}
def cyl(r,z0,z1,x=0,y=0):
 return Pos(x,y,(z0+z1)/2)*Cylinder(r,z1-z0)
def box(w,h,z0,z1,x=0,y=0,r=0):
 b=Box(w,h,z1-z0)
 if r: b=fillet(b.edges().filter_by(Axis.Z),r)
 return Pos(x,y,(z0+z1)/2)*b
def drill(b,xy,r):
 for x,y in xy: b-=cyl(r,-130,300,x,y)
 return b
def edge(s,r):
 return fillet(s.edges().filter_by(GeomType.CIRCLE),r)
def add(name,s,color,g,d=(0,0,0),save=False):
 s=s.solids()[0] if len(s.solids())==1 else s
 assert s.is_valid and s.volume>0 and len(s.solids())==1,name
 s.label=name;s.color=Color('#'+color)
 b=s.bounding_box()
 report[name]=dict(group=g,volume_mm3=round(s.volume,3),bbox_mm=[[round(k,4) for k in v] for v in [b.min,b.max]],valid=True)
 parts.append((g,s,b))
 if save: export_step(s,out/(name+'.step'));export_stl(s,out/(name+'.stl'),tolerance=.05,angular_tolerance=.18)
 v,f=s.tessellate(.065,.18)
 def pack(a,t):return base64.b64encode(struct.pack('<'+str(len(a))+t,*a)).decode()
 meshes.append(dict(n=name,c=color,g=g,d=d,v=pack([k for p in v for k in p],'f'),f=pack([k for p in f for k in p],'I')))
def cap(x,y,z,r):
 a=edge(cyl(r,z,z+3.6,x,y),.45)
 return a-extrude(Pos(x,y,z+1.8)*RegularPolygon(r*.56,6),amount=3)
dark='34393e';metal='b3bdc6';black='17191d';lime='b8ed27';mid='646e76';glass='204155'
# Drivers attach on input side only. Rear pattern provisional.
R=[(x,y) for x in (-17.68,17.68) for y in (-17.68,17.68)]
bar=box(256,38,-48,-28,0,0,17)+cyl(41,-48,-28)
bar=drill(bar,R,3.3)
for x in (-109,109):
 bar-=Pos(x,0,-38)*Rot(90,0,0)*Cylinder(3.3,60)
add('H1_yoke',bar,dark,'hand',(0,0,-65),True)
for i,x in enumerate([-109,109]):
 def grip(r,a,b):return Pos(x,(a+b)/2,-38)*Rot(90,0,0)*Cylinder(r,b-a)
 h=grip(16,-142,-19)-grip(3.3,-46,-18)
 h=fillet([e for e in h.edges().filter_by(GeomType.CIRCLE) if e.radius>10],2.6)
 for j in range(12): h-=grip(17,-132+7*j,-130.3+7*j)-grip(15.2,-133+7*j,-129+7*j)
 h-=cyl(5.15,-28,-16,x,-34)
 add('H'+str(i+2)+'_grip',h,black,'hand',(0,-32,-65),i==0)
 add(['Mark','Capture'][i],edge(cyl(5,-28,-19,x,-34),1),lime,'hand',(0,-32,-65))
add('R1_wrist_proxy',edge(cyl(39,-101,-39),4),'e6e7e4','arm',(0,0,-73))
add('R2_adaptor_proxy',drill(cyl(39,-39,-28),R,3.3),mid,'arm',(0,0,-36))
for name,r,z0,z1,col in [('S1_input',41,-28,-21,metal),('S2_sensor',39,-21,-8,black),('S3_index',39.3,-8,-6,lime),('S4_output',41,-6,0,metal)]:
 a=edge(cyl(r,z0,z1),.42)
 if z1==0:a=drill(a,P,3)
 if z0==-28:a=drill(a,R,3)
 add(name,a,col,'base',(0,0,-8))
def box3(w,h,z0,z1,x=0,y=0,r=0):
 b=Box(w,h,z1-z0)
 if r:b=fillet(b.edges().filter_by(Axis.Z),r)
 return Pos(x,y,(z0+z1)/2)*b
def rim(w,h,z0,z1,r):
 return box3(w,h,z0,z1,0,-105,r)
def profile(p):
 if p['shape']=='loft':
  rings=[Pos(0,y,z)*Ellipse(w/2,h/2) for z,y,w,h in p['stations']]
  return loft(rings,ruled=True)
 if p['shape']=='round':return Pos(0,-105,63)*Cylinder(p['diameter']/2,72)
 if p['shape']=='rectangle':return rim(p['width'],p['height'],27,99,p['radius'])
 raise ValueError('Use round, rectangle or loft')

# Open bridge, slots for the opposing carriages. Z in mm.
C=[(-51,8),(-51,-8)]
def plate(p):
 p+=box(32,34,0,10,-45,0,6)
 return drill(drill(p,P,HOLE/2),C,2.25)
B=plate(cyl(41,0,10)+box(54,56,0,10,0,-28,4)+box(54,11,0,64,0,-50.5,2)+box(164,11,29,103,0,-50.5,3))
for sign in (-1,1):
 for z in (44,86):
  B-=Pos(sign*43,-50,z)*Rot(90,0,0)*box(62,6,-10,10,0,0,2.95)
B-=box(19,14,41,92,0,-50)
add('B1_slotted_bridge',B,dark,'insert',(0,0,18),True)
add('D0_flange',plate(cyl(41,0,10)),dark,'direct',(0,0,26),True)
for i,(x,y) in enumerate(P):add('F6_'+str(i),cap(x,y,10,5),black,'base',(0,0,44))
# Removable side rail, indexed ball camera. All xyz in mm in output frame.
pivot=Vector(-100,0,78)
targets={'insert':(-26,-92,176.5),'press':(-34,0,105),'torque':(-6,0,124),'pull':(-11,21,113),'roller':(-31,0,122)}
def aim(k):
 normal=(Vector(targets[k])-pivot).normalized()
 return Plane(origin=pivot,z_dir=normal).location
rail=box(66,30,10,21,-76,0,5)+box(24,24,19,61,-100,0,7)
rail+=cyl(19,55,71,-100,0)
rail-=Pos(pivot)*Sphere(18.2)
rail=drill(rail,C,2.25)
add('V1_rail',rail,mid,'vision',(-28,0,34),True)
for i,(x,y) in enumerate(C):add('V_screw'+str(i),cap(x,y,21,3.8),black,'vision',(-28,0,42))
add('V2_ball',Pos(pivot)*Sphere(18),dark,'vision',(-28,0,46))
for k in targets:
 for n,geo,col in [('bezel',cyl(11,13,23)-Sphere(18),black),('index',cyl(10,23,24.5),lime),('glass',edge(cyl(8,24.5,26.5),.65),glass)]:
  add('V_'+k+'_'+n,aim(k)*geo,col,'aim'+k,(-28,0,46))
# Direct mount cartridges use the sensor axis. No long offset bracket is required.
def shaft(radius,end):
 return cyl(radius,10,end)+cyl(16,10,24)
add('D1_pad_stem',shaft(11,87)+box(68,52,87,95,0,0,9),mid,'press',(0,0,55),True)
add('D2_pad',box(68,52,95,105,0,0,9),lime,'press',(0,0,75),True)
def roll(r,l,x=0):
 return Pos(x,0,102)*Rot(0,90,0)*Cylinder(r,l)
fork=shaft(10,61)+box(84,26,60,71,0,0,6)
for x in [-37,37]:
 fork+=box(10,24,67,103,x,0,3)+roll(12,10,x)
fork-=roll(4.15,100)
add('W1_fork',fork,mid,'roller',(0,0,55),True)
add('W2_axle',roll(4,87),metal,'roller',(-54,0,55))
add('W3_hub',roll(13,61)-roll(4.2,65),black,'roller',(0,0,80))
add('W4_roller',roll(20,60)-roll(13,64),lime,'roller',(0,0,80),True)
# J profile opens upward so the return lip catches a horizontal pull.
hook=shaft(10,130)+box(20,56,117,131,0,20,5)+box(20,15,97,128,0,40.5,5)
add('L1_hook',hook,mid,'pull',(0,0,55),True)
add('L2_bumper',box(17,19,113,117,0,21,3),lime,'pull',(0,0,52),True)
# Complete donor tools are proxies, never export as replacement connectors.
# Generic inert charging handle with a rounded rectangular nose and one locating recess.
# Morphing interfaces modeled as static occupied volumes, NOT preshaped inserts.
# Locate the rail on the outside of the soft pad, then cut out the donor volume.
# Comparing with an unjammed state uses the very same nominal membrane envelope.
dims={'charge':40,'key':34,'probe':29,'torque':32,'pins':37,'lock':13,'wide':53}
def donor(typ,body,finish=None):
 d=dims[typ]; mini=typ=='lock'
 for side in (-1,1):
  x=side*(d+6)
  name=typ+('_L_' if side<0 else '_R_')
  def part(n,s,c,dx,save=False):
   add(name+n,s,c,typ,(side*dx,-36,18),save)
  jaw=box(12,79,34,100,x,-95.5,3)
  if mini:jaw+=box(12,45,85,113,x,-106,3)
  for z in (44,86):
   jaw-=Pos(x,-66,z)*Rot(90,0,0)*Cylinder(2.6,22)
   part('lock'+str(z),Pos(x,-45,z)*Rot(-90,0,0)*cap(0,0,0,5),metal,83)
  cz=96 if mini else 68
  jaw-=Pos(x,-105,cz)*Rot(0,90,0)*Cylinder(2.6,22)
  part('shoe',jaw,mid,78,typ in ('lock','charge'))
  barb=Pos(side*(d+17),-105,cz)*Rot(0,90,0)*(cyl(3.8,-5,5)-cyl(2.3,-6,6))
  part('port',barb,metal,89)
  # rounded pouch back is tangent to the shoe, face conforms to tool
  deep,h,l,r=(12.8,34,30,4.2) if mini else (23,53,52,8)
  bag=Box(deep,h,l)
  bag=fillet(bag.edges(),r)
  bag=Pos(side*(d-deep/2),-105,cz)*bag
  formed=bag-body
  part('jammed',formed,lime,40)
  # relaxed representation with slider at the open position, only in the viewer
  add(name+'relaxed',Pos(side*12,0,0)*bag,lime,'free'+typ,(0,0,0))
  report[name+'jammed']['relaxed_mm3']=round(bag.volume,3)
def tool(typ,name,s,c):
 add(typ+'_object_'+name,s,c,typ,(0,-38,18))
def shield(c,z,h):
 return rim(36+2*c,28+2*c,z,z+h,7+c)
def key(c,z,h):
 return box(32+2*c,24+2*c,z,z+h,0,-DROP,3)+box(9+2*c,7+2*c,z,z+h,-7,-DROP+14,1.4)
z0=TIP-STROKE
# One solid through the plug face, handle and gland. The cable exits the rear.
grip=profile(dict(shape='loft',stations=[[-20,-112,40,40],[12,-109,50,52],[70,-101,48,46],[105,-100,46,44],[z0,-105,46,42]]))
donor('charge',grip,black)
charge=grip+shield(0,z0,STROKE)+cyl(15,-34,-18,0,-112)
charge-=cyl(8,TIP-12,TIP+1,0,-105)
tool('charge','handle',charge,black)
def cable(radius,y,z,L):
 path=Bezier((0,y,z),(0,y,z-42),(0,y-L*.47,z-69),(0,y-L,z-102))
 return sweep(Plane(origin=(0,y,z),z_dir=(0,0,-1))*Circle(radius),path=path)
tool('charge','lead',cable(12,-112,-34,80),dark)
# Generic broad pistol-grip connector. Open under the body, release on the crown.
wide=rim(78,58,8,121,15)
wide+=box(46,101,8,53,0,-160,9)+cyl(31,120,137,0,-105)
wide+=cyl(22,136,175,0,-105)
for x,y in [(-9,-97),(9,-97),(0,-114)]:
 wide-=cyl(5.0,157,177,x,y)
donor('wide',wide)
tool('wide','handle',wide,'234559')
tool('wide','trigger',box(19,9,66,115,0,-71.5,3),'f89042')
tool('wide','cable',Pos(0,-239,31)*Rot(90,0,0)*Cylinder(10,57),black)
# Industrial harness remains attached through a rounded rectangular overmold.
harness=rim(40,34,12,124,5)
donor('key',harness,black)
tool('key','connector',harness+rim(47,41,116,z0,5)+key(0,z0,STROKE)+cyl(11,-16,13,0,-105), '264e76')
tool('key','lead',cable(6,-105,-16,60),black)
# Stylus retained by its housing, with the contact end unobstructed.
body=cyl(15,-15,114,0,-105)
donor('probe',body,mid)
tool('probe','housing',body+cyl(17,102,119,0,-105)+cyl(12,118,132,0,-105),dark)
tool('probe','stem',cyl(5,132,TIP-8,0,-105)+Pos(0,-105,TIP-8)*Sphere(8),metal)
# Inline manual driver with two broad flats and an exposed hex shank.
body=rim(36,32,-18,112,10)
donor('torque',body,dark)
tool('torque','grip',body+cyl(21,-24,-14,0,-105)+cyl(21,104,116,0,-105),'22475e')
tool('torque','shaft',cyl(10,116,130,0,-105)+extrude(Pos(0,-105,130)*RegularPolygon(5,6,major_radius=False),amount=46.5),metal)
# Inert coupons. 0.6 mm axis offsets on polygon construction, not an isotropic tolerance.
for typ,make in [('charge',shield),('key',key),('probe',None)]:
 t=box(102,96,z0,TIP+9,0,-DROP,10)
 t=drill(t,[(x,y-DROP) for x in (-39,39) for y in (-36,36)],3.3)
 if make:t-=make(.6,z0-1,STROKE+3)
 else:t-=box(62,50,z0-1,TIP,0,-DROP,8)
 add('J_'+typ,t,'dfdfd7','j'+typ,(0,0,165),True)
 add('Half_'+typ,t-box(110,120,110,210,-55,-DROP),'b6bfa7','half'+typ,(0,0,165))

# Key and rotary test fixture. Plain training slot with no locking mechanism.
brass='d89b40'
def across(x,y,z,r,h): return Pos(x,y,z)*Rot(0,90,0)*Cylinder(r,h)
bow=Pos(0,-105,100)*Rot(0,90,0)*box(36,30,-2.6,2.6,0,0,8)
bow-=across(0,-105,89,3.6,10)
blade=rim(3,10,117,157,1)+rim(4,16,114,127,1)
for z in (136,144,149):blade-=across(0,-99.8,z,2,7)
blade-=box(2,1.4,128,158,-1.9,-107,.5)
keybody=bow+blade
tool('lock','flat_key',keybody,brass)
# Small pads seat against the broad faces. The ring hole is clear, with no through pin.
donor('lock',Pos(0,-105,100)*Rot(0,90,0)*box(36,30,-2.6,2.6,0,0,8))
bezel=rim(86,86,129,166,12)-cyl(19.4,126,170,0,-105)
bezel=drill(bezel,[(x,-105+y) for x in (-31,31) for y in (-31,31)],3.25)
rotor=cyl(19,127,164,0,-105)-rim(3.8,11,125,160,.7)
rotor-=box(2,5,126,129,0,-92,.5)
for name,g,col in [('bezel',bezel,'546476'),('rotor',rotor,'d6b575')]:
 add('J_lock_'+name,g,col,'jlock',(0,0,160),True)
 add('Half_lock_'+name,g-box(90,120,118,178,-45,-105),col,'halflock',(0,0,160))
# Complete two-dowel plug. Longer pilot reaches its hole 6 mm before the second dowel.
twin=rim(46,28,12,115,6)
donor('pins',twin,dark)
tool('pins','body',twin+rim(58,36,108,127,6),'2b6376')
rec=rim(100,74,127,165,8)
for i,(x,r,L) in enumerate([(-16,5,30),(16,4,24)]):
 dowel=cyl(r,127,127+L-1.5,x,-105)+Pos(x,-105,127+L-.75)*Cone(r,r-1.5,1.5)
 tool('pins','dowel'+str(i),dowel,metal)
 rec-=cyl(r+.45,125,129+L,x,-105)
 rec-=Pos(x,-105,128)*Cone(r+2.45,r+.45,2)
rec=drill(rec,[(x,-105+y) for x in (-39,39) for y in (-26,26)],3.25)
add('J_pins',rec,'c6d0d5','jpins',(0,0,160),True)
add('Half_pins',rec-box(110,60,118,175,0,-75),'c6d0d5','halfpins',(0,0,160))

# Detached external camera on independent stand. Rigid base located outside the test envelope.
pole=box(104,98,-8,7,0,0,8)
add('E1_plinth',Pos(285,-180,115)*Rot(90,0,0)*pole,mid,'bench')
add('E2_post',(box(18,320,106,124,285,-12,2)+box(43,20,106,124,273.5,147,2))-Pos(245,147,115)*Sphere(17),metal,'bench')
add('E3_socket',(Pos(245,147,115)*Sphere(17)),dark,'bench')
# Fixed bench camera covers a common workspace for all tasks.
ext=Plane(origin=(245,147,115),z_dir=(-245,-195,25)).location
add('E4_lens',ext*(cyl(12,12,29)-Sphere(17)),black,'bench')
add('E5_glass',ext*cyl(10,29,31),glass,'bench')

# STEP round trip and static interference, including matching fully seated coupons.
tips=['lock','pins','charge','key','probe','press','roller','pull','torque','wide']
def groups(mode,tip):
 k='insert' if tip in tips[:5] or tip in ['torque','wide'] else tip
 return [mode,'base','vision','aim'+k,'insert' if k=='insert' else 'direct',tip]
def assembly(sel):
 return Compound(label='TRACE',children=[s for g,s,b in parts if g in sel])
# Write preview data before processing the STEP round trips.
Path('mesh.json').write_text(json.dumps(meshes))
for mode in ['hand','arm']:
 for tip in tips:
  a=assembly(groups(mode,tip))
  name='TRACE_'+mode+'_'+tip
  path=out/(name+'.step')
  export_step(a,path)
  q=import_step(path); assert q.is_valid and abs(q.volume-a.volume)<.02
  print(name,len(q.solids()),q.volume,q.bounding_box(),flush=True)
  report[name+'_STEP']={'valid':q.is_valid,'volume_mm3':q.volume,'size_mm':list(q.bounding_box().size),'solids':len(q.solids())}
export_step(assembly(['bench']),out/'external_camera.step')
for tip in ['lock','pins']:
 model=assembly(groups('hand',tip)+['j'+tip])
 export_step(model,out/('study_'+tip+'.step'))
 back=import_step(out/('study_'+tip+'.step'));assert back.is_valid and abs(back.volume-model.volume)<.02
 report[tip+'_study']={'valid':back.is_valid,'volume_mm3':back.volume,'size_mm':list(back.bounding_box().size)}
checks=set();bad=[]
for mode in ['hand','arm']:
 for tip in tips:
  for (g,a,b),(u,c,d) in combinations([p for p in parts if p[0] in groups(mode,tip)+['bench','j'+tip]],2):
   if (a.label,c.label) in checks:continue
   checks.add((a.label,c.label))
   if any(min(s,t)-max(x,y)<1e-5 for s,t,x,y in zip(b.max,d.max,b.min,d.min)):continue
   overlap=a&c
   v=sum(s.volume for s in overlap.solids()) if overlap else 0
   if v>.001:bad.append([a.label,c.label,v])
report['interference_mm3']=bad
Path('verification.json').write_text(json.dumps(report,indent=2))
Path('mesh.json').write_text(json.dumps(meshes))
print('overlaps',bad)
assert not bad
