"""Offline wrench shift. No robot, network or motion control. Python 3.10+."""
import argparse,csv,math
KEYS='fx fy fz mx my mz'.split()
def cross(a,b):
 x,y,z=a; X,Y,Z=b
 return y*Z-z*Y,z*X-x*Z,x*Y-y*X
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def move(w,r_mm,rotation,bias):
 if len(w)!=6 or not all(math.isfinite(k) for k in (*w,*r_mm,*rotation,*bias)): raise ValueError('Missing or nonfinite input')
 R=[rotation[k:k+3] for k in (0,3,6)]
 if any(abs(dot(u,v)-int(i==j))>1e-5 for i,u in enumerate(R) for j,v in enumerate(R)) or dot(cross(R[0],R[1]),R[2])<.99999:raise ValueError('Need a proper rotation from sensor axes into tool axes')
 f=[x-y for x,y in zip(w,bias)]; m=[a-b for a,b in zip(f[3:],cross([k/1000 for k in r_mm],f[:3]))]
 return [dot(row,vec) for vec in (f[:3],m) for row in R]
if __name__=='__main__':
 p=argparse.ArgumentParser(description='Re-reference a compensated CSV wrench to a fixed TCP. Supply measured lever and rotation explicitly.')
 p.add_argument('source');p.add_argument('output');p.add_argument('--r-mm',type=float,nargs=3,required=True,help='From wrench origin to TCP, in source axes, mm')
 p.add_argument('--rotation',type=float,nargs=9,required=True,help='Sensor to tool axes, row-major')
 p.add_argument('--bias',type=float,nargs=6,default=[0]*6,help='Only for constant pose/tare. Units N, N m.')
 a=p.parse_args();rows=[]
 with open(a.source,newline='',encoding='utf-8-sig') as src:
  reader=csv.DictReader(src);header=reader.fieldnames or []
  if not all(k in header for k in KEYS) or any('tip_'+k in header for k in KEYS):raise ValueError('Need fx..mz columns without tip_ results')
  for row in reader:
   result=move([float(row[k]) for k in KEYS],a.r_mm,a.rotation,a.bias)
   row.update({'tip_'+k:v for k,v in zip(KEYS,result)});rows.append(row)
 if not rows:raise ValueError('No rows')
 with open(a.output,'x',newline='') as dst:
  writer=csv.DictWriter(dst,fieldnames=header+['tip_'+k for k in KEYS]);writer.writeheader();writer.writerows(rows)
 print(len(rows),'records written. Verify compensation, axis signs and origin before interpretation.')
