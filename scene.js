import * as T from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
const canvas=document.querySelector('canvas'),R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
const world=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.1,900),ctrl=new OrbitControls(eye,canvas);
world.add(eye);
ctrl.minZoom=.42;ctrl.maxZoom=8;ctrl.enablePan=false;ctrl.enableDamping=false;ctrl.rotateSpeed=.75;ctrl.zoomSpeed=.8;
ctrl.addEventListener('change',draw);
function lamp(c,i,p){let l=new T.DirectionalLight(c,i);l.position.set(...p);eye.add(l,l.target)}
lamp(0xfffbff,2.51,[-4,7,5]);lamp(0xfff8f6,1.14,[4,1,3]);lamp(0xffe6ed,2.6,[2,5,-4]);world.add(new T.HemisphereLight(0xfffaff,0xb6cff7,.72));
const mat=new T.MeshStandardMaterial({roughness:.395,metalness:.068,vertexColors:true});
lamp(0xffdeb7,.90,[0,-3.3,1.5]);lamp(0xdce9ff,1.37,[.5,4,-.4]);lamp(0xfffff3,.51,[0,.15,4]);let actor,current,mode='8',slot,request=0,zoom=1;
function draw(){R.render(world,eye)}
function paint(k){
 mode=String(k);const pal=(mode==='0'?['#dadee5']:current.palettes[mode]).map(s=>new T.Color(s));
 const colors=actor.geometry.attributes.color;const out=colors.array;
 const c=slot[mode];
 for(let i=0;i<slot.a.length;++i){
  let col=pal[c?c[(i/3)|0]:0],a=slot.a[i];
  out[3*i]=a*col.r;out[3*i+1]=a*col.g;out[3*i+2]=a*col.b;
 }
 colors.needsUpdate=true;draw();
}
async function load(id){
 const num=++request,h=heroes.find(o=>o.name===id)
 const dl=await fetch('models/'+id+'.bin');if (!dl.ok)throw Error('HTTP '+dl.status);const zip=await dl.arrayBuffer();
 const buf=await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
 if(num!==request)return false;
 const nf=h.faces,nv=h.nv,coord=new Float32Array(buf,0,3*nv),fac=new Int32Array(buf,nv*12,nf*3),ao=new Uint8Array(buf,(nv+nf)*12,nv);
 const j=(nv+nf)*12+nv,norm=new Int8Array(buf,j,9*nf),N=fac.length;
 const v=new Float32Array(N*3),na=new Int8Array(N*3),a=new Float32Array(N);
 for(let i=0;i<N;i++){
  const t=3*i,k=fac[i]*3;v[t]=coord[k];v[t+1]=coord[k+2];v[t+2]=-coord[k+1];na[t]=norm[t];na[t+1]=norm[t+2];na[t+2]=-norm[t+1];a[i]=ao[fac[i]]/255;
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));
 g.setAttribute('normal',new T.BufferAttribute(na,3,true));g.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3),3));
 if(id==='Block')g.rotateY(Math.PI/12);g.center();
 if(actor){world.remove(actor);actor.geometry.dispose()}
 slot={a,4:new Uint8Array(buf,j+9*nf,nf),8:new Uint8Array(buf,j+10*nf,nf)};
 actor=new T.Mesh(g,mat);world.add(actor);current=h;paint(mode);
 return true;
}
function zoomBy(s){eye.zoom=Math.max(.42,Math.min(8,eye.zoom*s));eye.updateProjectionMatrix();draw()}

let dir=[0,.08,1],kind='home';
function refit(keep=false){
 if(!actor)return;
 const r=canvas.getBoundingClientRect(),ar=r.width/r.height,res=Math.min(1.7,devicePixelRatio);
 R.setSize(Math.round(r.width*res),Math.round(r.height*res),false);
 const a=current.angle*Math.PI/180;
 const vec=(x,up=.07)=>[Math.sin(a+x),up,Math.cos(a+x)];
 const opts={home:current.name==='Rokot'||current.name==='Aksi'?[0,.09,1]:vec(-current.yaw*Math.PI/180,.13),front:vec(0),back:vec(Math.PI),side:vec(-Math.PI/2),top:vec(0,10000)};
 const d=keep?eye.position.clone().sub(ctrl.target).normalize():new T.Vector3(...opts[kind]).normalize();
 eye.up.set(0,1,0);if(!keep)eye.zoom=1;
 ctrl.target.set(0,0,0);eye.position.copy(d).multiplyScalar(260);eye.lookAt(ctrl.target);eye.updateMatrixWorld();
 const data=actor.geometry.attributes.position.array;
 const ax=new T.Vector3().setFromMatrixColumn(eye.matrixWorld,0),ay=new T.Vector3().setFromMatrixColumn(eye.matrixWorld,1);
 let l=Infinity,rgt=-Infinity,b=Infinity,t=-Infinity;
 for(let j=0;j<data.length;j+=3){let x=data[j],y=data[j+1],z=data[j+2];
 let u=ax.x*x+ax.y*y+ax.z*z,v=ay.x*x+ay.y*y+ay.z*z;l=Math.min(l,u);rgt=Math.max(rgt,u);b=Math.min(b,v);t=Math.max(t,v)}
 const H=Math.max(t-b,(rgt-l)/ar)*1.17,W=H*ar;
 Object.assign(eye,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});eye.updateProjectionMatrix();
 const center=ax.multiplyScalar((l+rgt)*.5).add(ay.multiplyScalar((b+t)*.5))
 ctrl.target.copy(center);eye.position.copy(d).multiplyScalar(260).add(center);ctrl.update();draw()
}
const pose=k=>{kind=k;refit()};
new ResizeObserver(()=>refit(true)).observe(canvas);
ctrl.addEventListener('start',()=>document.dispatchEvent(new Event('manualRotate')));
window.H={load,paint,pose,zoomBy,turn:f=>{let p=eye.position.sub(ctrl.target);p.applyAxisAngle(new T.Vector3(0,1,0),f);eye.position.copy(p.add(ctrl.target));ctrl.update();draw()}};
