// Darken recessed faces in the teaching fixture to show its orientation.
import * as T from './three.js'
export function recess(mesh,name){
 if(!name.endsWith('_rotor')&&!name.endsWith('_pins'))return
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(3*p.count).fill(1)
 for(let i=0;i<p.count;i++){
  let x=p.getX(i), y=p.getY(i)+105,z=p.getZ(i),inner=false
  if(name.endsWith('_rotor'))inner=(Math.abs(x)<=2.01&&Math.abs(y)<6&&n.getZ(i)>-.99)||(Math.abs(x)<1.1&&y>=10&&n.getZ(i)>-.99)||z===129
  else inner=Math.min(Math.hypot(x+16,y),Math.hypot(x-16,y))<8&&z>129
  if(inner)c.fill(.09,3*i,3*i+3)
 }
 g.setAttribute('color',new T.BufferAttribute(c,3));mesh.material.vertexColors=true
}
