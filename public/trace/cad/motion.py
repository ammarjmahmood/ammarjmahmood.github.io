"""Offline sample checks of the nominal object/fixture path. Run inside cad/."""
from build123d import *
from pathlib import Path
import json
def volume(a,b):
 ba=a.bounding_box();bb=b.bounding_box()
 if any(min(q,w)-max(e,r)<1e-5 for q,w,e,r in zip(ba.max,bb.max,ba.min,bb.min)):return 0.
 result=a&b
 return sum(g.volume for g in result.solids()) if result else 0.
results={}
for name in ['lock','pins']:
 parts={s.label:s.solids()[0] for s in import_step('models/study_'+name+'.step').children}
 fixed={k:s for k,s in parts.items() if k.startswith('J_')}
 moving={k:s for k,s in parts.items() if not k.startswith('J_')}
 rows=[]
 for d,ang in [(d,0) for d in [-23,0,1,5,6,7,10,15,20,25,29,30]]+([(30,i) for i in range(5,61,5)] if name=='lock' else []):
  rot=Pos(0,-105,0)*Rot(0,0,ang)*Pos(0,105,0)
  v=0
  for k,s in fixed.items():
   t=rot*s if k.endswith('rotor') else s
   for n,o in moving.items():
    v+=volume(t,Pos(0,0,d-30)*rot*o)
  if name=='lock':v+=volume(fixed['J_lock_bezel'],rot*fixed['J_lock_rotor'])
  assert v<.001,(name,d,ang,v)
  rows.append(dict(depth_mm=d,turn_deg=ang,overlap_mm3=v))
 results[name]=rows;print(name,len(rows),'poses verified')
Path('motion_checks.json').write_text(json.dumps(results,indent=2))
