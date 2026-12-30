import * as T from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
const canvas=document.querySelector('canvas'),R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
const world=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.1,900),ctrl=new OrbitControls(eye,canvas);
world.add(eye);
ctrl.minZoom=.42;ctrl.maxZoom=8;ctrl.enablePan=false;ctrl.enableDamping=false;ctrl.rotateSpeed=.75;ctrl.zoomSpeed=.8;
ctrl.addEventListener('change',draw);
function lamp(c,i,p){let l=new T.DirectionalLight(c,i);l.position.set(...p);eye.add(l,l.target)}
lamp(0xfffbff,2.51,[-4,7,5]);lamp(0xfff8f6,1.14,[4,1,3]);lamp(0xffe6ed,2.6,[2,5,-4]);world.add(new T.HemisphereLight(0xfffaff,0xb6cff7,.72));
const classic=new T.MeshStandardMaterial({roughness:.395,metalness:.068,vertexColors:true});
lamp(0xffdeb7,.90,[0,-3.3,1.5]);lamp(0xdce9ff,1.37,[.5,4,-.4]);lamp(0xfffff3,.51,[0,.15,4]);
const sun=new T.OrthographicCamera(-49,49,49,-49,15,350);
sun.position.set(-.42,1,.72).normalize().multiplyScalar(175);
sun.lookAt(0,0,0);sun.updateMatrixWorld(true);
const shadowPass=new T.WebGLRenderTarget(2048,2048,{depthBuffer:true});
shadowPass.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType);
shadowPass.depthTexture.magFilter=T.NearestFilter;
shadowPass.depthTexture.minFilter=T.NearestFilter;
const depthOnly=new T.MeshBasicMaterial({colorWrite:false});
let lastShadow=null;const shadowOrientation=new T.Quaternion();
function updateShadow(){
 if(lastShadow===actor.geometry && Math.abs(shadowOrientation.dot(eye.quaternion))>.99999999)return;
 shadowOrientation.copy(eye.quaternion);
 sun.position.set(-.42,1,.72).normalize().multiplyScalar(175).applyQuaternion(eye.quaternion);
 sun.up.set(0,1,0).applyQuaternion(eye.quaternion);
 sun.lookAt(0,0,0);sun.updateMatrixWorld(true);
 mat.uniforms.shadowView.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
 lastShadow=actor.geometry;
 world.overrideMaterial=depthOnly;
 R.setRenderTarget(shadowPass);
 R.clear();R.render(world,sun);
 world.overrideMaterial=null;
 R.setRenderTarget(null);
}
const mat=new T.ShaderMaterial({
 vertexColors:true,
 uniforms:{miniature:{value:0},taranColor:{value:0},bastionColor:{value:0},bastionOrigin:{value:new T.Vector4()},titanColor:{value:0},titanOrigin:{value:new T.Vector4()},blockColor:{value:0},helmetPivot:{value:new T.Vector3(1.7381134,23.9035415,-5.7156072)},
 helmetBasis:{value:new T.Matrix3().set(7.4348045,0.0,0.0,0.0,-7.4348045,0.0,0.0,0.0,7.4348045)},paintView:{value:1},lightDepth:{value:shadowPass.depthTexture},shadowView:{value:new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)}},

 vertexShader:`
  uniform mat4 shadowView;
  attribute vec2 finish;
  attribute float edgeType;
  varying vec2 coat;
  varying vec2 profile;
  varying vec3 shadowPoint;
  varying vec3 pigment;
  varying vec3 objectPoint;
  varying vec3 faceNormal;
  void main(){
   coat=finish;
   profile=vec2(mod(edgeType,16.)/15.,floor(edgeType/16.));
   shadowPoint=(shadowView*vec4(position+.048*normal,1.)).xyz*.5+.5;
   pigment=color;objectPoint=position;
   faceNormal=normalMatrix*normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
 fragmentShader:`
  varying vec2 coat;
  varying vec2 profile;
  varying vec3 shadowPoint;
  varying vec3 pigment;
  varying vec3 objectPoint;
  varying vec3 faceNormal;
  uniform highp sampler2D lightDepth;
  uniform float paintView;
  uniform float miniature;
  uniform float taranColor;
  uniform float bastionColor;
  uniform vec4 bastionOrigin;
  uniform float titanColor;
  uniform vec4 titanOrigin;
  uniform float blockColor;
  uniform mat3 helmetBasis;
  uniform vec3 helmetPivot;
  float shadow(){
   float k=0.;float blocker=0.;
   vec2 v=vec2(.73,.68);
   mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
   for(int i=0;i<6;i++) {
    vec2 uv=shadowPoint.xy+v*(.055+.064*float(i))/98.;
    float dz=(shadowPoint.z-texture2D(lightDepth,uv).r)*335.-.084;
    blocker+=max(0.,dz);
    k+=smoothstep(.0,.18,dz);
    v=rot*v;
   }
   float sd=.104+clamp(.226*blocker/6.,0.,2.2);
   float dark=0.;
   for(int i=0;i<16;i++){
    float q=sqrt((float(i)+.5)/16.);
    float d=(shadowPoint.z-texture2D(lightDepth,shadowPoint.xy+v*(q*sd/98.)).r)*335.;
    dark+=smoothstep(.1+.42*q*sd,.24+.7*q*sd,d);
    v=rot*v;
   }
   return mix(k/6.,dark/16.,.85);
  }
  float sat(float x){return clamp(x,0.,1.);}
  float panel(vec3 r,vec3 center,vec2 size,float softness){
   vec3 axis=normalize(center);
   vec3 u=normalize(cross(vec3(0.,1.,0.),axis));
   vec3 v=cross(axis,u);
   vec2 xy=vec2(dot(r,u),dot(r,v));
   vec2 d=abs(xy)-size;
   float sdf=length(max(d,vec2(0.)))+min(max(d.x,d.y),0.);
   return smoothstep(.18,.50,dot(axis,r))*(1.-smoothstep(-softness,softness,sdf));
  }
  void main(){
   vec3 n=normalize(faceNormal);
   vec3 r=reflect(vec3(0.,0.,-1.),n);
   float vis=clamp(coat.x,0.,1.);
   float lacquer=coat.y;
   float contact=shadow();
   int family=int(profile.y+.5);
   float lip=profile.x;

   float sky=sat(.49+.51*n.y);
   float key=sat(dot(n,normalize(vec3(-.44,1.,.71))));
   float fill=sat(dot(n,normalize(vec3(.82,.43,.70))));
   float top=sat(dot(n,normalize(vec3(-.2,.92,-.55))));
   float flank=sat(dot(n,normalize(vec3(-.76,.14,-.38))));
   float cool=sat(dot(n,normalize(vec3(.95,.37,-.69))));
   vec3 direct=vec3(.209,.187,.269)+vec3(.268,.274,.32)*sky;
   direct+=vec3(.99,.967,.904)*key+vec3(.329,.332,.405)*fill;
   direct+=vec3(1.,.62,.35)*top+vec3(.65,.35,.21)*flank+vec3(.45,.55,.72)*cool;
   vec3 albedo=pow(max(pigment,vec3(0.)),vec3(1./2.2));

   if(miniature>.5)direct=.57*direct+vec3(.454,.43,.39);
   vec3 tint=albedo*sqrt(direct)*vec3(.992,.991,1.);
   float darken=.43;
   if(family==1)tint*=mix(vec3(1.),vec3(.984,.987,1.017),paintView);
   if(family==2)tint*=mix(vec3(1.),vec3(.9,1.0,1.07),paintView);
   float orange=float(family==4);
   tint*=mix(vec3(1.),vec3(.65,.71,.88),contact*darken);
   float lobe=sat(dot(n,normalize(vec3(-.39,.86,.265))));
   float glancing=sat(dot(n,normalize(vec3(.78,.68,-.29))));
   float roll=pow(lobe,2.)+.61*pow(glancing,3.);
   float softSpec=lip*(.017+.32*roll)*vis*(1.-.52*contact);
   tint+=vec3(1.,.976,.921)*softSpec;
   tint+=vec3(1.,.97,.94)*.065*sat(.5-n.x)*pow(sat(n.y+.2),4.)*sky*lip;

   float gloss=panel(r,vec3(-.38,.85,.58),vec2(.51,.165),.18);
   float bar=panel(r,vec3(.68,.34,.51),vec2(.10,.43),.12);
   float longbar=panel(r,vec3(-.19,.55,.88),vec2(.50,.055),.084);
   float left=panel(r,vec3(-.80,.43,-.29),vec2(.13,.41),.15);
   float edge=panel(r,vec3(.66,.65,-.45),vec2(.42,.13),.125);
   float rim=pow(sat(1.-n.z),3.);
   vec3 shine=vec3(1.,.974,.915)*(.25*gloss+.17*longbar);
   shine+=vec3(.79,.92,1.)*(.19*bar+.34*edge);
   shine+=vec3(1.,.80,.55)*.26*left;
   shine+=vec3(.98,.84,.83)*rim*(.076+.375*sky);
   shine+=vec3(1.,.95,.94)*.034*pow(sat(dot(n,normalize(vec3(-.36,.63,.94)))),6.);
   shine*=mix(vec3(1.),vec3(1.,.79,.49),orange*.65);
   tint+=shine*pow(vis,2.)*(.63+.75*lacquer)*(1.-.77*contact);
   vec3 knee=max(tint-.86,vec3(0.));
   tint=min(tint,vec3(.86))+.157*(1.-exp(-knee*6.37));





   if(taranColor>.5){
     // Warm enamel, a blue bounce under the brow, and a narrow strip light on tile edges.
     vec3 shell=albedo*sqrt(direct)*vec3(.99,1.,1.02);
     shell*=mix(vec3(1.),vec3(.71,.74,.87),.53*contact);
     shell*=.955+.12*(1.-vis)+.058*(1.-key);
     float bevel=smoothstep(.04,.44,length(fwidth(n)));
     shell+=vec3(.105,.13,.24)*(1.-vis)*sky;
     shell+=shine*(.4+.68*bevel)*vis*(1.-.6*contact);
     shell+=vec3(.23,.32,.50)*rim*vis;
     shell+=vec3(.6,.65,.82)*pow(roll,3.)*bevel*.46*vis;
     shell*=1.-.30*smoothstep(.5,1.15,length(fwidth(n)));
     vec3 excess=max(shell-.90,vec3(0.));
     tint=min(shell,vec3(.90))+.106*(1.-exp(-excess*9.6));
   }else if(bastionColor>.5){
     // The enamel plates are flat. Confine the studio reflections to the chamfers.
     vec3 keyB=vec3(.183,.218,.271)+.20*sky+vec3(.79,.81,.82)*key+.29*fill+
               vec3(.51,.43,.38)*top+vec3(.47,.48,.53)*flank+vec3(.41,.44,.51)*cool;
     vec3 steel=albedo*sqrt(keyB);
     steel*=mix(vec3(1.),vec3(.70,.71,.75),contact*.52);
     steel*=.96+.054*(1.-vis);
     float bevel=smoothstep(.03,.34,length(fwidth(n)));
     steel+=shine*(.22+1.12*bevel)*vis*(1.-.77*contact);
     steel+=vec3(.92,.97,1.)*pow(roll,3.)*bevel*.62*vis;
     steel+=vec3(.24,.27,.31)*rim*vis*(.58+.42*sky);
     steel*=1.-.48*smoothstep(.49,1.33,length(fwidth(n)));
     vec3 h=(objectPoint+bastionOrigin.xyz)*bastionOrigin.w;
     float height=521.-h.y;
     if(family==3){
       if(height<41.)steel=mix(steel,vec3(.01,.66,.80),.37);
       else steel=mix(steel,vec3(.0,.957,1.),.55+.21*vis);
     }
     if(height<85. && abs(h.x)<62. && h.z>48.){
       float halo=exp(-pow(abs(height-55.-.038*h.x)*.085,2.));
       steel+=vec3(0.,.098,.131)*halo;
     }
     vec3 excess=max(steel-.926,vec3(0.));
     tint=min(steel,vec3(.926))+.08*(1.-exp(-excess*13.));
   }else if(titanColor>.5){
     // The visor is anchored to the head in millimetres. Keep all other
     // cyan keys lit by the main studio lights, even in eight-colour mode.
     vec3 stone=albedo*sqrt(direct)*vec3(.973,1.016,1.039);
     stone*=mix(vec3(1.),vec3(.74,.754,.89),contact*.31);
     stone*=.96+.09*(1.-vis)+.04*(1.-key);
     float corner=smoothstep(.28,1.05,length(fwidth(n)));
     stone*=1.-.33*corner;
     stone+=vec3(.86,.95,1.)*softSpec*1.13+shine*.48;
     stone+=vec3(.17,.18,.38)*rim*(.48+.38*sky)*vis;
     stone+=vec3(.018,.030,.062)*lip*roll;
     vec3 excess=max(stone-.902,vec3(0.));
     tint=min(stone,vec3(.902))+.104*(1.-exp(-excess*9.6));
     vec3 h=(objectPoint+titanOrigin.xyz)*titanOrigin.w;
     vec3 q=vec3(abs(h.x),521.7-h.y,h.z);
     float foot=smoothstep(435.,500.,q.y);
     tint=mix(tint,stone*.91,foot*.65);
     tint+=vec3(.046,.060,.094)*smoothstep(.78,.97,roll)*sky*pow(vis,.72);
     tint*=1.-.14*foot-.07*smoothstep(295.,430.,q.y);
     if(q.x<33. && q.y>21. && q.y<91. && q.z>93.){
       vec2 p=q.xy-vec2(11.,52.);
       float e=p.y+p.x*.47;
       float core=exp(-dot(vec2(p.x/8.1,e/2.95),vec2(p.x/8.1,e/2.95)));
       float glow=exp(-dot(vec2(p.x/9.,e/7.),vec2(p.x/9.,e/7.)));
       if(q.z>115. && q.x<19. && family==3 && abs(e)<6.){
         tint=vec3(.18,.84,1.)+vec3(.76,.19,.12)*core;
       }else{
         tint+=vec3(.0,.48,.9)*glow+.092*vec3(.0,.6,.87)*vis;
       }
     }
   }else if(blockColor>.5){
     // Enamel plates keep their own surface colour in the shadows.
     vec3 under=vec3(.246,.259,.346)+vec3(.25,.25,.27)*sky;
     vec3 directB=under+vec3(.94,.91,.86)*key+vec3(.28,.29,.34)*fill+
                  vec3(.52,.38,.27)*top+vec3(.40,.28,.18)*flank+vec3(.25,.32,.50)*cool;
     vec3 face=albedo*sqrt(directB)*vec3(1.,.992,1.);
     // Lift indirect light on the far shoulder and below the cheek guards.
     face*=1.+.27*(1.-vis)+.080*(1.-key);
     face=mix(face,face*vec3(.975,1.023,1.05),float(family==2));
     face*=mix(vec3(1.),vec3(.71,.74,.87),.66*contact);
     if(family==3) face*=vec3(1.,1.053,1.044);
     face+=shine*vis*vis*(.32+.46*lacquer)*(1.-.84*contact);
     face+=vec3(.12,.18,.23)*pow(sat(1.-n.z),4.)*sky*vis;
     face+=vec3(.047,.063,.078)*pow(sat(n.y),5.)*vis*(1.-contact);
     vec3 excess=max(face-.894,vec3(0.));
     tint=min(face,vec3(.894))+.11*(1.-exp(-excess*9.15));
     // Coordinates are rigidly attached to the helmet, even in side and rear views.
     vec3 local=helmetBasis*(objectPoint-helmetPivot)+vec3(0.,82.,0.);
     vec2 q=vec2(abs(local.x),local.y);
     if(local.z>76. && q.y>127. && q.y<143. && q.x<14. && family==0)
       tint+=vec3(.093,.098,.13)*vis;
     if(local.z>56. && q.x<56. && q.y>56. && q.y<119.){
       float edgeY=q.y+.363*q.x;
       float aperture=smoothstep(82.,86.,edgeY)*(1.-smoothstep(106.,110.,q.y))*(1.-smoothstep(48.,54.,q.x));
       float glow=exp(-dot((q-vec2(30.,92.))/vec2(21.,15.),(q-vec2(30.,92.))/vec2(21.,15.)));
       vec2 b=q-vec2(32.,91.6);
       vec2 sd=abs(vec2(b.x,b.y+b.x*.346))-vec2(13.7,10.);
       float halo=aperture*exp(-length(max(sd,vec2(0.)))*.32);
       if(family==3 && aperture>.43 && q.x>11.){
         tint=vec3(.018,.783,.99)+vec3(.012,.097,0.)*glow+vec3(.062,.04,0.)*sat(n.y);
       }else{
         tint+=vec3(.004,.22,.59)*pow(glow,.82)*aperture + vec3(0.,.092,.27)*halo;
       }
     }
   }else if(miniature<.5 && family==3 && paintView>.5)tint=mix(tint,vec3(.08,.955,1.),.83);
   if(miniature>1.5 && paintView>.5 && albedo.r>.47)tint=mix(tint,albedo*vec3(1.04,1.02,1.0),.48);
   gl_FragColor=vec4(clamp(tint,vec3(0.),vec3(1.)),1.);
  }`
});
let actor,current,mode="8",slot,request=0,zoom=1;
function draw(){if(!actor)return;if(current.revision)updateShadow();R.render(world,eye)}
function paint(k){
 if(current.inGame)return;
 mode=String(k);const pal=(mode==='0'?['#dadee5']:current.palettes[mode]).map(s=>new T.Color(s));
 const colors=actor.geometry.attributes.color;const out=colors.array;
 const c=slot[mode];
 const surf=actor.geometry.attributes.finish,ed=actor.geometry.attributes.edgeType;
 const mini=typeof current.up==='number';
 mat.uniforms.miniature.value=current.name==='Varezhka'?2:mini?1:0;
 mat.uniforms.paintView.value=mode==='8'?1:0;
 mat.uniforms.taranColor.value=current.name==='Taran' && mode!=='0'?1:0;
 const bastion=current.name==='Bastion' && mode!=='0' && current.origin && current.scale;
 mat.uniforms.bastionColor.value=bastion?1:0;
 if(bastion)mat.uniforms.bastionOrigin.value.set(current.origin[0],current.origin[2],-current.origin[1],current.scale);
 const titan=current.name==='Titan' && mode!=='0' && current.origin && current.scale;
 mat.uniforms.titanColor.value=titan?1:0;
 if(titan)mat.uniforms.titanOrigin.value.set(current.origin[0],current.origin[2],-current.origin[1],current.scale);
 const paintedBlock=current.name==='Block' && mode!=='0';
 mat.uniforms.blockColor.value=paintedBlock?1:0;
 for(let i=0;i<slot.a.length;++i){
  const k=c?c[(i/3)|0]:0;
  let col=pal[k],a=current.revision?Math.pow(slot.a[i],current.name==='Varezhka' ? .36 : mini ? .82 : bastion ? .95 : 1.26):slot.a[i];
  const family=mode==='0'?0:bastion&&k===3?3:titan&&k===1?3:paintedBlock&&k===3?3:col.r>.72&&col.g>.72&&col.b>.72?1:col.b>.92&&col.g>.63&&col.r<.15?3:col.r>.94&&col.g<.6?4:col.b>col.r*2.9?2:0;
  const vis=Math.pow(a,.54);
  surf.setXY(i,vis,[.04,.02,.22,.11,.44,.02,.17,.22][k]);
  ed.setX(i,family*16+(k===2?2:1));
  out[3*i]=a*col.r;out[3*i+1]=a*col.g;out[3*i+2]=a*col.b;
 }
 surf.needsUpdate=true;ed.needsUpdate=true;colors.needsUpdate=true;draw();
}
// The GLB in the viewer is the same file the visitor downloads. Each rigid
// part stays separate in the file, but drawing them together saves GPU calls.
const loader=new GLTFLoader();
const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.06,roughness:.48,side:T.DoubleSide});
async function loadGame(h,num){
 const {scene}=await loader.loadAsync('files/'+h.files.glb[0]);
 if(num!==request)return false;
 scene.updateMatrixWorld(true);
 const parts=[];
 scene.traverse(obj=>{
  if(obj.isMesh)parts.push(obj.geometry.applyMatrix4(obj.matrixWorld));
 });
 const g=mergeGeometries(parts);
 g.computeBoundingBox();
 const scale=70/(g.boundingBox.max.y-g.boundingBox.min.y);
 g.center().scale(scale,scale,scale);
 if(actor){world.remove(actor);actor.geometry.dispose()}
 slot=null;
 actor=new T.Mesh(g,enamel);
 world.add(actor);
 current={name:h.name,angle:0,yaw:h.game.yaw,inGame:true};
 return true;
}
async function load(id,inGame=false){
 const num=++request,h=heroes.find(o=>o.name===id)||heroes.find(o=>o.loop?.name===id)?.loop;
 if(inGame)return loadGame(h,num);
 const dl=await fetch('models/'+id+'.bin'+(h.revision?'?v='+h.revision:''));if (!dl.ok)throw Error('HTTP '+dl.status);const zip=await dl.arrayBuffer();
 const buf=await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
 if(num!==request)return false;
 const nf=h.faces,nv=h.nv,coord=new Float32Array(buf,0,3*nv),fac=new Int32Array(buf,nv*12,nf*3),ao=new Uint8Array(buf,(nv+nf)*12,nv);
 if(buf.byteLength!==13*nv+23*nf)throw Error("Mesh size mismatch");
 const j=(nv+nf)*12+nv,norm=new Int8Array(buf,j,9*nf),N=fac.length;
 const v=new Float32Array(N*3),na=new Int8Array(N*3),a=new Float32Array(N);
 for(let i=0;i<N;i++){
  const t=3*i,k=fac[i]*3;v[t]=coord[k];v[t+1]=coord[k+2];v[t+2]=-coord[k+1];na[t]=norm[t];na[t+1]=norm[t+2];na[t+2]=-norm[t+1];a[i]=ao[fac[i]]/255;
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));
 g.setAttribute('normal',new T.BufferAttribute(na,3,true));g.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3),3));
 g.setAttribute('finish',new T.BufferAttribute(new Float32Array(N*2),2));
 g.setAttribute('edgeType',new T.BufferAttribute(new Float32Array(N),1));g.center();
 if(actor){world.remove(actor);actor.geometry.dispose()}
 slot={a,4:new Uint8Array(buf,j+9*nf,nf),8:new Uint8Array(buf,j+10*nf,nf)};
 actor=new T.Mesh(g,h.revision?mat:classic);world.add(actor);current=h;paint(mode);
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
 const axial=typeof current.up==='number'||['Skoba','Block','Shift','Titan','Bastion','Taran'].includes(current.name);
 const opts={home:current.name==='Rokot'||current.name==='Aksi'?[0,.09,1]:vec(-current.yaw*Math.PI/180,current.up??({Kern:.082,Orbit:.06,Shpunt:.046,Batis:.081,Taran:.07,Shift:.15068,Skoba:.21158,Nit:.314,Runa:.035,Titan:.075,Bastion:.036})[current.name]??.13),front:vec(0,axial?0:.07),back:vec(Math.PI),side:vec(-Math.PI/2),top:vec(0,10000)};
 const d=keep?eye.position.clone().sub(ctrl.target).normalize():new T.Vector3(...opts[kind]).normalize();
 eye.up.set(0,1,0);if(!keep)eye.zoom=1;
 ctrl.target.set(0,0,0);eye.position.copy(d).multiplyScalar(260);eye.lookAt(ctrl.target);eye.updateMatrixWorld();
 const data=actor.geometry.attributes.position.array;
 const ax=new T.Vector3().setFromMatrixColumn(eye.matrixWorld,0),ay=new T.Vector3().setFromMatrixColumn(eye.matrixWorld,1);
 let l=Infinity,rgt=-Infinity,b=Infinity,t=-Infinity;
 for(let j=0;j<data.length;j+=3){let x=data[j],y=data[j+1],z=data[j+2];
 let u=ax.x*x+ax.y*y+ax.z*z,v=ay.x*x+ay.y*y+ay.z*z;l=Math.min(l,u);rgt=Math.max(rgt,u);b=Math.min(b,v);t=Math.max(t,v)}
 // Centre front and top inspection on the model's sagittal plane.
 if(axial && current.origin && !keep && (kind==='front'||kind==='top')){
  const axis=-current.origin[0], radius=Math.max(rgt-axis,axis-l);
  l=axis-radius;rgt=axis+radius;
 }
 const H=Math.max(t-b,(rgt-l)/ar)*1.17,W=H*ar;
 Object.assign(eye,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});eye.updateProjectionMatrix();
 const center=ax.multiplyScalar((l+rgt)*.5).add(ay.multiplyScalar((b+t)*.5))
 ctrl.target.copy(center);eye.position.copy(d).multiplyScalar(260).add(center);ctrl.update();draw()
}
const pose=k=>{kind=k;refit()};
new ResizeObserver(()=>refit(true)).observe(canvas);
ctrl.addEventListener('start',()=>document.dispatchEvent(new Event('manualRotate')));
window.H={load,paint,pose,zoomBy,turn:f=>{let p=eye.position.sub(ctrl.target);p.applyAxisAngle(new T.Vector3(0,1,0),f);eye.position.copy(p.add(ctrl.target));ctrl.update();draw()}};
