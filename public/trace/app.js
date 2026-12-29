import {recess} from './contrast.js'
import * as T from './three.js'
import {OrbitControls} from './three.js'

const el=id=>document.getElementById(id),press=(id,v)=>el(id).setAttribute('aria-pressed',String(v))
function viewer(meshes){
 el("loading").remove()
 const s=new T.Scene(),host=el('scene'),cam=new T.OrthographicCamera(-1,1,1,-1,.1,4000),render=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 render.setPixelRatio(Math.min(devicePixelRatio,2));host.appendChild(render.domElement)
 const orb=new OrbitControls(cam,render.domElement);orb.minZoom=.45;orb.maxZoom=6
 let active=cam,view='orbit';const draw=()=>render.render(s,active)
 orb.addEventListener('change',draw)
 function light(x,y,z,i){let l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);s.add(l)}
 s.add(new T.HemisphereLight(0xffffff,0xe4e7de,1.65));light(5,8,4,1.95);light(-4,2,-4,2.1);light(-1,-2,4,.55)
 function arr(data,C){return new C(Uint8Array.from(atob(data),x=>x.charCodeAt(0)).buffer)}
 for(const o of meshes){
  const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(arr(o.v,Float32Array),3));b.setIndex(new T.BufferAttribute(arr(o.f,Uint32Array),1));b.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({color:'#'+o.c,roughness:.52,metalness:o.c=='b3bdc6'?.36:.12})
  const m=new T.Mesh(b,mat);recess(m,o.n);s.add(m);o.m=m
 }
 let mode='hand'
 function update(){
  let tip=el('tip').value,a=el('explode').value/100,j=el('fixture').checked,depth=Number(el('depth').value)
  const fits=['charge','key','probe','lock','pins'].includes(tip),idx=fits||tip==='torque'||tip==='wide',kind=idx?'insert':tip
  let ext=el('stand').checked
  j=j&&fits
  el('fitLabel').hidden=!fits;el('shellLabel').hidden=!idx;el('soloLabel').hidden=!idx;const open=idx?Number(el('release').value)/100:0;const solo=idx&&el('solo').checked
  el('depthLabel').hidden=el('cutLabel').hidden=!j
  const stroke=['lock','pins'].includes(tip)?30:42
  el('depth').max=stroke; depth=+el('depth').value
  const keyed=j&&tip==='lock'&&!solo&&!a&&!open
  el('turnLabel').hidden=!keyed
  el('angle').disabled=!keyed||depth<stroke
  if(el('angle').disabled)el('angle').value=0
  const phi=+el('angle').value*Math.PI/180,axis=new T.Vector3(0,-105,0),rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),phi)
  el('turnValue').textContent=el('angle').disabled?'Seat first':el('angle').value+'°'
  el('seatKey').hidden=!keyed
  let block=(el('cut').checked&&view==='orbit'?'half':'j')+tip;el('ex').textContent=Math.round(a*100)+'%';el('de').textContent=(depth<0?(-depth).toFixed(1)+' mm gap':depth.toFixed(1)+' mm')
  const box=new T.Box3();let count=0
  const pivot=new T.Vector3(-100,0,78),target=new T.Vector3(...({insert:[-26,-92,176.5],press:[-34,0,105],torque:[-6,0,124],pull:[-11,21,113],roller:[-31,0,122]})[kind])
  const angle=Number(el('tilt').value),normal=target.clone().sub(pivot).normalize(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle*Math.PI/180)
  el('ang').textContent=(angle>0?'+':'')+angle+'°'
  for(let o of meshes){
   o.m.visible=['base',mode,tip,idx?'insert':'direct','vision','aim'+kind,ext?'bench':'',j?block:''].includes(o.g)
   if(open===1){
    if(o.n.endsWith('_jammed'))o.m.visible=false
    if(o.g==='free'+tip)o.m.material.color.set('#9fd7bc')
    if(o.g==='free'+tip)o.m.visible=true
   }
   if(o.n.endsWith('_jammed'))o.m.material.color.set(open===.5?'#9fd7bc':'#'+o.c)
   if(solo)o.m.visible=o.g===tip&&o.n.includes('_object_')
   if(!o.m.visible)continue
   o.m.quaternion.identity()
   o.m.position.fromArray(o.d).multiplyScalar(solo?0:a)
   if(!solo&&open===1&&o.g===tip&&!o.n.includes('_object_'))o.m.position.x+=o.n.includes('_L_')?-12:12
   if(o.g.startsWith('aim')){
    o.m.quaternion.copy(q)
    o.m.position.add(pivot).sub(pivot.clone().applyQuaternion(q))
   }
   if(o.g==block)o.m.position.z+=stroke-depth
   if(phi&&o.g!=='bench'&&(o.g!==block||o.n.endsWith('_rotor'))){
    o.m.position.sub(axis).applyQuaternion(rot).add(axis)
    o.m.quaternion.premultiply(rot)
   }
   box.expandByObject(o.m);count++
  }
  const center=box.getCenter(new T.Vector3()),dist=cam.position.clone().sub(orb.target)
  if(!ext&&!solo){
   center.x-=mode==='hand'?(idx?12:10):-16;center.y-=mode==='hand'?(idx?2:-20):0
  }
  orb.target.copy(center);cam.position.copy(center).add(dist)
  const w=host.clientWidth,h=host.clientHeight;render.setSize(w,h)
  const size=box.getSize(new T.Vector3()),side=Math.max(size.y*1.45,(size.x*.91+size.z*.77)*h/w,size.z*.64+(solo?40:151))
  cam.top=side/2;cam.bottom=-side/2;cam.right=side*w/h/2;cam.left=-cam.right;cam.updateProjectionMatrix();orb.update()
  orb.enabled=view==='orbit'
  active=cam
  el('closeup').hidden=!fits
  if(view==='closeup'){
    const span=Math.max(153,193*h/w),z=stroke===30?123:145
    active=new T.OrthographicCamera(-span*w/h/2,span*w/h/2,span/2,-span/2,.1,4000)
    const center=new T.Vector3(0,-105,z),dir=tip==='pins'?new T.Vector3(195,-710,-335):new T.Vector3(670,-170,-370)
    active.position.copy(center).add(dir);active.lookAt(center)
  }else if(!orb.enabled){
    const sideCam=view==='side',at=sideCam?pivot:new T.Vector3(245,147,115),dir=sideCam?normal.applyQuaternion(q):new T.Vector3(-245,-195,25).normalize()
    if(sideCam&&phi){at.sub(axis).applyQuaternion(rot).add(axis);dir.applyQuaternion(rot)}
    active=new T.PerspectiveCamera(sideCam?63:69,w/h,.1,3000)
    if(sideCam&&phi)active.up.applyQuaternion(rot)
    active.position.copy(at).addScaledVector(dir,sideCam?27:32);active.lookAt(at.clone().addScaledVector(dir,1000))
  }
  el('count').textContent=orb.enabled?count+' solids · mm':'Illustrative pinhole view'
  el('title').textContent=solo?'Complete object':orb.enabled?(mode=='arm'?'Robot concept':'Handheld')+' / '+(a?'Exploded':j?'Fixture':'Assembly'):(view==='side'?'Side lens / 63°':'Bench lens / 69°')
  el('hint').textContent=orb.enabled?'Drag to orbit · Scroll to zoom':'Full geometry · No cutaway'
  if(view==='closeup'){el('title').textContent='Contact detail';el('hint').textContent='Fixed view';el('count').textContent='CAD model'}
  el('desc').textContent=solo?'The object comes out intact. On cabled tools, only the first section of lead is shown.':({wide:'The shoes move apart to fit a wider handle. The orange release has overhead clearance, but a real latch still needs a full travel and access check.',lock:'Use the smaller pads to hold the bow and guide the blade into the slot. At 30 mm, rotate the tool and inner cylinder around the blade axis. The blue housing stays fixed.',pins:'The long pin enters first. The second reaches its bore at 6 mm. This is where an orientation error can stop the insertion.',charge:'Two granular pads conform to the curved handle. The original plug face and cable stay attached.',key:'The blue harness housing has flat sides. The pads clear the rib and leaves the strain relief exposed.',probe:'Soft pads wrap around the probe housing. Check for axial slip before interpreting contact.',press:'The pad mounts directly at the sensor. Compare normal force and return travel on buttons or seals.',roller:'Use the roller to compare normal load and drag when seating a gasket.',pull:'Catch a latch or drawer handle and compare the force at release with the rest of the travel.',torque:'Each pad presses against one of the flats on the driver handle. The whole assembly turns with the hand or wrist.'})[tip]+(open===1?' Support the object while venting and sliding the shoes out.':open?' The grains are still loose. Hold the object in place until the pads stiffen.':a?' Exploded view for part identification.':'')
  for(let v of ['orbit','closeup','side','bench'])press(v,v===view)
  draw()
 }
 function home(){cam.position.copy(orb.target).add(new T.Vector3(-500,275,690));cam.zoom=1;update()}
 el('seatKey').onclick=()=>{el('depth').value=30;el('angle').value=0;update()}
 el('reset').onclick=()=>{el('fixture').checked=['lock','pins'].includes(el('tip').value);el('depth').value=-23;el('stand').checked=el('cut').checked=false;el('angle').value=0;view='orbit';el('tilt').value=0;el('release').value=el('explode').value=0;el('solo').checked=false;home()}
 for(let m of ['hand','arm'])el(m).onclick=()=>{mode=m;el('solo').checked=false;press('arm',m=='arm');press('hand',m=='hand');home()}
 for(let v of ['orbit','closeup','side','bench'])el(v).onclick=()=>{view=v;el('solo').checked=false;el('release').value=0;if(v==='bench')el('stand').checked=true;if(v!=='orbit')el('explode').value=0;update()}
 for(let id of ['tip','explode','fixture','cut','depth','stand','tilt','release','solo','angle'])el(id).oninput=()=>{
  if(id!=='solo')el('solo').checked=false
  if(id==='solo'||id==='release'){view='orbit';el('explode').value=0;el('stand').checked=false;el('fixture').checked=false}
  if(id==='release')el('tilt').value=0
  else el('release').value=0
  if(id==='tip'){el('angle').value=0;el('depth').value=-23;el('tilt').value=0;el('explode').value=0;el('fixture').checked=['lock','pins'].includes(el('tip').value);el('stand').checked=false;view='orbit'}
  if(id==='explode'||id==='stand')view='orbit'
  update()
 }
 new ResizeObserver(update).observe(host);el('reset').click()
}
async function startViewer(){
 const controls = [...document.querySelectorAll('.controls input, .controls select, .controls button')]
 controls.forEach(item=>item.disabled=true)
 try {
  const res=await fetch(new URL('./geometry.bin',import.meta.url))
  if(!res.ok)throw Error('Geometry download failed')
  const meshes=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
  controls.forEach(item=>item.disabled=false)
  viewer(meshes)
 } catch(e){console.error(e);el('scene').style.display='none';el('photo').src=el('study').src;el('photo').style.display='block';el('desc').textContent='The 3D viewer could not load. Open the STEP assemblies in a CAD viewer.';document.querySelectorAll('.controls').forEach(e=>e.hidden=true)}
}
startViewer()
let rows=[],src='',norm=[],colors=['#00836e','#cf5a1c','#4158b8'],cols=['t','fx','fy','fz','mx','my','mz']
function synth(task){
 const rim=task==='rim'
 return Array.from({length:401},(_,i)=>{
  const t=i/100,G=(m,w)=>Math.exp(-((t-m)**2)/w**2),w=G(1.8,.32),f=rim?12*w:.8*G(1.5,.25),y=rim?-6*w:.65*G(1.72,.25),z=rim?-17*w:-5*(Math.tanh((t-1)*8)-Math.tanh((t-3)*9))-13*G(2.78,.12)
  if(task==='keyturn'){
   const axial=-3*(Math.tanh((t-.45)*8)-Math.tanh((t-2.8)*7))-7*G(1.52,.13)
   return [t,0,0,axial,-.105*axial,0,-.36*G(2.3,.25)+.16*G(3,.2)]
  }
  if(task==='turn'){
   const axial=-4*(Math.tanh((t-.5)*7)-Math.tanh((t-3.15)*9)),twist=-.7*G(2.85,.48)-.13*G(1.9,.86)
   return [t,0,0,axial,-.105*axial,0,twist]
  }
  if(task==='pull'){
   const pull=8*G(1.4,.4)+2.8*G(2.15,.68),lift=1.4*G(1.3,.31)
   return [t,0,lift,pull,.021*pull-.127*lift,0,0]
  }
  return [t,f,y,z,-.105*z-.1905*y+.06*G(1.6,.17),.1905*f+(rim?.26:.02)*w,.105*f+.04*w]
 })
}
function load(data,type){
 if(data.length<2||data.some((r,i)=>r.some(v=>!Number.isFinite(v))||i&&r[0]<data[i-1][0])||data.at(-1)[0]<=data[0][0])throw Error('Need at least two finite records with increasing time span.')
 rows=data;src=type;el('error').textContent='';el('cursor').max=rows.length-1;el('cursor').value=type==='seat'?278:type==='rim'?180:type==='keyturn'?230:type==='turn'?285:type==='pull'?140:0
 for(let id of ['rim','seat','turn','pull','keyturn'])press(id,id===src)
 el('shift').disabled=type==='file';el('shift').checked=false
 el('source').textContent=type==='file'?'Local CSV · '+rows.length+' samples':'Synthetic example · No robot connected'
 el('note').textContent=type==='file'?'As recorded. Check units, frame, timing and trial outcome before interpreting these channels.':type==='keyturn'?'The axial force peaks as the key seats. Torque about the blade rises later, during the turn, and reverses on return. The slot has no locking mechanism.':type==='turn'?'The driver stays pressed against a fastener as resistance rises. Move the moment reference to the bit. The moment from axial preload disappears while the twisting moment remains.':type==='pull'?'The hook pulls a latch free, then meets less resistance as the drawer travels. This example uses the inner bumper as the reference point.':type==='rim'?'An early side load bends the wrist. The example backs out before seating.':'A short axial pulse follows the sliding phase. The offset grip creates a wrist moment even during a straight push.'
 scale()
}
function scale(){
 const Y=src==='pull'?.021:-.105,Z=src==='pull'?.127:src==='keyturn'?.171:.1905
 norm=rows.map(([t,x,y,z,a,b,c])=>el('shift').checked?[t,x,y,z,a-Y*z+Z*y,b-Z*x,c+Y*x]:[t,x,y,z,a,b,c]);plot()
}
function plot(){
 let idx=+el('cursor').value,r=norm[idx],t0=norm[0][0],dt=norm.at(-1)[0]-t0
 el('clock').textContent='t + '+(r[0]-t0).toFixed(3)+' s  /  '+dt.toFixed(3)+' s'
 for(let k of [0,1]){
  let cv=el(k?'moment':'force'),ctx=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight,o=k*3+1
  cv.width=w*2;cv.height=h*2;ctx.scale(2,2)
  const max=Math.max(.001,norm.reduce((a,p)=>Math.max(a,Math.abs(p[o]),Math.abs(p[o+1]),Math.abs(p[o+2])),0)),x=t=>48+(w-60)*(t-t0)/dt,y=v=>h/2-9-(h/2-27)*v/max
  ctx.font='11px monospace';ctx.fillStyle='#52605d'
  for(let n of [-1,-.5,0,.5,1]){ctx.fillText((max*n).toFixed(max<5?2:1),0,y(n*max)+4);ctx.fillStyle=n?'#ecefe9':'#c9ceca';ctx.fillRect(48,y(n*max),w-60,1);ctx.fillStyle='#52605d'}
  for(let a of [0,.25,.5,.75,1])ctx.fillText((dt*a).toFixed(1)+'s',x(t0+a*dt)-16,h-3)
  const val=el(k?'mval':'fval');val.replaceChildren()
  for(let j=0;j<3;j++){
   ctx.beginPath();ctx.strokeStyle=colors[j];ctx.lineWidth=2
   for(let p of norm)ctx.lineTo(x(p[0]),y(p[o+j]))
   ctx.stroke()
   let lab=document.createElement('span');lab.style.color=colors[j];lab.textContent=cols[o+j].toUpperCase()+' '+r[o+j].toFixed(2);val.appendChild(lab)
  }
  ctx.fillStyle='#162119';ctx.fillRect(x(r[0]),6,1,h-31)
  cv.onpointerdown=e=>{let t=t0+dt*(e.offsetX-48)/(w-60);el('cursor').value=norm.reduce((a,p,i)=>Math.abs(p[0]-t)<Math.abs(norm[a][0]-t)?i:a,0);plot()}
 }
}
el('csv').onchange=async e=>{
 try{
  const file=e.target.files[0];if(!file)return
  let [header,...lines]=(await file.text()).trim().split(/\r?\n/),key=header.split(',').map(x=>x.trim().toLowerCase()),which=cols.map(c=>key.indexOf(c))
  if(which.includes(-1))throw Error('Missing columns. Expected '+cols.join(', ')+'.')
  load(lines.filter(x=>x.trim()).map(l=>{const a=l.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);return which.map(i=>a[i]?.trim()?Number(a[i]):NaN)}),'file')
 }catch(err){el('error').textContent=err.message}
 e.target.value=''
}
document.querySelector('.file').onkeydown=e=>{if(e.key==='Enter')el('csv').click()}
for(let key of ['seat','rim','turn','pull','keyturn'])el(key).onclick=()=>load(synth(key),key)
el('cursor').oninput=plot;el('shift').onchange=scale;window.addEventListener('resize',plot);load(synth('keyturn'),'keyturn')

// Only run clips on screen. Manual playback remains available below the strip.
const films=[...document.querySelectorAll('.films video')],motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=motion.matches
const shown=new Set()
function sync(){
 el('pause').textContent=paused?'Play':'Pause'
 for(const f of films){
  if(!paused&&!document.hidden&&shown.has(f))f.play().catch(()=>{})
  else f.pause()
 }
}
el('pause').onclick=()=>{paused=!paused;sync()}
motion.onchange=()=>{paused=motion.matches;sync()}
document.addEventListener('visibilitychange',sync)
const visibility=new IntersectionObserver(entries=>{
 for(const item of entries)item.isIntersecting?shown.add(item.target):shown.delete(item.target)
 sync()
})
films.forEach(f=>visibility.observe(f));sync()
document.querySelectorAll('a[data-tip]').forEach(a=>a.onclick=()=>{
 el('fixture').checked=false;el('stand').checked=false;el('explode').value=0
 el('tip').value=a.dataset.tip;el('tip').dispatchEvent(new Event('input'));el('reset').click()
})

// Schematic only. The particles are a texture, not a discrete-element model.
let phase=2,progress=1,raf
const stages=['vent','form','jam']
function section(t){
 const id=el('shape').value
 const [w,h,d,b,r,power]=({charge:[24,24,40,23,26,2],wide:[39,29,53,23,26,6],probe:[15,15,29,23,26,2],lock:[2.6,15,13,12.8,17,9]})[id]
 const mini=id==='lock',offset=id==='charge'?-4:0,back=d+12*(1-t),edge=y=>w*Math.pow(Math.max(0,1-Math.pow(Math.abs((y-offset)/h),power)),1/power)
 const points=(R,f)=>Array.from({length:121},(_,i)=>{let y=R*(i/60-1);return [f(y),y]}),path=pts=>'M'+pts.map(pt=>pt.map(x=>x.toFixed(2)).join(',')).join('L')+'Z'
 const right=points(h,y=>edge(y+offset)),outline=path([...right,...right.reverse().map(([x,y])=>[-x,y])])
 let s='<defs><pattern id="grains" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r="1" fill="#34483c" opacity=".58"/><circle cx="3.7" cy="3.7" r="1" fill="#34483c" opacity=".58"/></pattern></defs>'
 s+='<path transform="translate(0 '+offset+')" d="'+outline+'" fill="'+(mini?'#dfaa51':'#29455b')+'"/>'
 if(id==='wide')s+='<rect x="-9" y="-38" width="18" height="9" rx="2" fill="#ed832b"/>'
 const lip=y=>4-Math.sqrt(Math.max(0,16-Math.max(0,Math.abs(y)-r+4)**2))
 const pad=path([...points(r,y=>back-lip(y)),...points(r,y=>Math.max(back-b+lip(y),edge(y))).reverse()])
 for(let dir of [-1,1]){
  s+='<g transform="scale('+dir+' 1)"><path d="M'+back+' 0H97" stroke="#7a858c" stroke-width="3"/><rect x="'+back+'" y="'+(-r-3)+'" width="9" height="'+(r*2+6)+'" rx="2" fill="#595f64"/><rect x="'+(back+9)+'" y="-4" width="6" height="8" rx="1" fill="#a9b4ba"/><path d="'+pad+'" fill="'+(phase===2?'#b8ed27':'#a9ddc7')+'" stroke="#497454" stroke-width=".85"/><path d="'+pad+'" fill="url(#grains)"/>'
  if(phase!==1)s+='<path d="M-3 -3L2 0L-3 3" stroke="#2a66c8" stroke-width="1.55" transform="translate(89 0) scale('+(phase===2?1:-1)+' 1)"/>'
  s+='</g>'
 }
 el('profile').innerHTML=s+'<text x="0" y="42">'+['Air in · grains loose','Supports locked · grains still loose','Air out · grains jammed'][phase]+'</text>'
}
function showStage(i){
 phase=i;stages.forEach((id,n)=>press(id,n===i))
 el('stepText').textContent=['Support the object. Vent both pouches, loosen the shoes and open the sides. Lay in the complete tool with its cable attached.','Slide the shoes inward while the pads are soft. Lock the shoes with the working end, controls and cable clear.','Draw air through filtered ports in both shoes. The pads stiffen in place. Support the object again before venting.'][i]
 el('fitLink').dataset.tip=el('shape').value
 el('sectionText').textContent=(el('shape').value==='lock'?'Short pads contact the key’s broad faces. ':el('shape').value==='wide'?'Keep the orange release clear. ':'Standard pads on adjustable supports. ')+'Illustrative section. The diagrams show shape only.'
 cancelAnimationFrame(raf)
 const start=performance.now(),from=progress,to=i===0?0:1
 function tick(now){let t=motion.matches?1:Math.min(1,(now-start)/420);progress=from+(to-from)*(.5-.5*Math.cos(Math.PI*t));section(progress);if(t<1)raf=requestAnimationFrame(tick)}
 if(from===to)section(to);else raf=requestAnimationFrame(tick)
}
stages.forEach((id,i)=>el(id).onclick=()=>showStage(i))
el('shape').oninput=()=>showStage(phase)
el('fitLink').addEventListener('click',()=>{el('release').value=[100,50,0][phase];if(phase!==2)el('release').dispatchEvent(new Event('input'))})
showStage(2)
