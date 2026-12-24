'use strict';
const T=THREE,$=s=>document.getElementById(s),icon=(s,c='')=>'<svg class="'+c+'"><use href="#'+s+'"/></svg>',{sin,cos,PI,hypot,abs,sqrt,exp,max,min,atan2}=Math,TAU=PI*2,clamp=(v,a,b)=>min(max(v,a),b),mix=(a,b,t)=>a+(b-a)*t;
const canvas=$('sea'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,135),V=T.Vector3,vec=(x=0,y=0,z=0)=>new V(x,y,z);
let seed=2,time=0,elapsed=0,last=0,W,H,touch=matchMedia('(pointer:coarse)').matches;
function rnd(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(a,b,seed/4294967296)}
const pick=a=>a[Math.floor(rnd(0,a.length))];
const hemi=new T.HemisphereLight(0xfffefa,0xffe0d1,1.93),sun=new T.DirectionalLight(0xfff2d3,2.1),rim=new T.DirectionalLight(0xd4ffff,.66);
sun.position.set(-7,11,6);rim.position.set(3,5,-8);scene.add(hemi,sun,rim);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.5,far:95});sun.shadow.camera.updateProjectionMatrix();sun.position.multiplyScalar(3);sun.shadow.bias=-.00044;sun.shadow.normalBias=.036;scene.add(sun.target);
const group=(parent,x=0,y=0,z=0)=>{let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o};
const world=group(scene),land=group(world),actors=group(world),fx=group(scene),plants=group(world);
const materials=new Map(),geos=new Map();
function geom(key,f){if(!geos.has(key))geos.set(key,f());return geos.get(key)}
function mat(c){if(typeof c=='object')return c;if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
function mesh(p,g,c,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,mat(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function ball(p,c,x,y,z,a,b=a,d=a,n=12){return mesh(p,geom('s'+n,()=>new T.SphereGeometry(1,n,max(6,n/2))),c,x,y,z,a,b,d)}
const box=(p,c,x,y,z,a,b,d)=>mesh(p,geom('box',()=>new T.BoxGeometry()),c,x,y,z,a,b,d);
const cyl=(p,c,x,y,z,r,h,t=1,n=12)=>mesh(p,geom('c'+t+'-'+n,()=>new T.CylinderGeometry(t,1,1,n)),c,x,y,z,r,h,r);
function ring(p,c,x,y,z,r,w=.03){const o=mesh(p,geom('r'+w,()=>new T.RingGeometry(1-w,1,56)),c,x,y,z,r,r,1);o.rotation.x=-PI/2;return o}
function batch(parent){
 parent.updateWorldMatrix(true,true);
 const inv=parent.matrixWorld.clone().invert(),groups=new Map();
 parent.traverse(o=>{if(o.isMesh){const k=o.geometry.id+'-'+(o.material.isMeshLambertMaterial?'a':o.material.id);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)}})
 parent.clear();
 for(let a of groups.values()){
 let src=a[0],lit=src.material.isMeshLambertMaterial,m=new T.InstancedMesh(src.geometry,lit?mat(0xffffff):src.material,a.length);
 a.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));if(lit)m.setColorAt(i,o.material.color)});parent.add(m)}
}
function clear(p){p.traverse(o=>{if(o.isInstancedMesh)o.dispose()});p.clear()}
function fadeTex(){
 let c=document.createElement('canvas');c.width=c.height=128;let x=c.getContext('2d'),g=x.createRadialGradient(64,64,1,64,64,64);[1,.84,.48,.14,0].forEach((a,i)=>g.addColorStop(i/4,'rgba(255,255,255,'+a+')'));x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
const soft=fadeTex(),speck=new T.SpriteMaterial({map:soft,transparent:true,color:0xfff172,opacity:.57,depthWrite:false}),flat=(color,opacity=1,map=null)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1||!!map,map,depthWrite:opacity===1&&!map});
const shade=flat(0x074754,.72,soft),foam=flat(0xe3ffff,.74),halo=flat(0xffec81,.66,soft),shine=flat(0xfff5ac),padShade=flat(0x064956,.34,soft);
function shadow(p,x,z,r,a=.76,m=shade,y=.018){const o=mesh(p,geom('plane',()=>new T.PlaneGeometry(2,2)),m,x,y,z,r,r*a,1);o.rotation.x=-PI/2;return o}
const sky=new T.Mesh(new T.SphereGeometry(105,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()}},vertexShader:'varying float v;void main(){v=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying float v;uniform vec3 a,b,c;void main(){gl_FragColor=vec4(mix(mix(a,b,smoothstep(-.09,.12,v)),c,smoothstep(.02,.26,v)),1.);
#include <colorspace_fragment>
}`}));
scene.add(sky);
const rt=new T.WebGLRenderTarget(600,350),uniforms={u:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},reflectTex:{value:rt.texture},menu:{value:1}};
const water=new T.Mesh(new T.PlaneGeometry(240,240),new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 p;varying vec4 clip;
void main(){p=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=clip;}`,
fragmentShader:`varying vec3 p;varying vec4 clip;uniform float u,menu;uniform vec3 a,b;uniform sampler2D reflectTex;
void main(){
vec2 q=p.xz;float t=u*1.55;float f=sin(q.x*1.6+sin(q.y*2.+t))*.3+sin(q.y*2.4-t*.4)*.3+sin(q.x*.6+q.y*1.2+t*.3)*.6;
float h=sin(q.y*21.+f*4.+t*1.5)+sin(q.x*9.+q.y*18.-t+f*4.);
float k=.46+.19*sin(q.x*.46+q.y*.51+sin(q.x*.78))+.12*cos(q.y*.83+q.x*.65+t*.3)+f*.08;
vec3 col=mix(a,b,clamp(.18+k*.44+q.y*.11,.0,1.));
vec2 uv=clip.xy/clip.w*.5+.5;uv.y+=f*.009+h*.002;uv.x+=.005*h;
vec3 refl=texture2D(reflectTex,uv).rgb;
col=mix(col,refl,.14+menu*.08+f*.035);
col+=vec3(.4,.8,.8)*(.06*smoothstep(1.25,1.92,h)+.32*smoothstep(1.93,2.,h)*smoothstep(.28,.9,f));
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`}));
water.rotation.x=-PI/2;scene.add(water);
function bloom(p,x,y,z,r,col=0xfffaff,n=5){
 for(let i=0;i<n;i++){let a=i*TAU/n;ball(p,col,x+r*cos(a)*.59,y,z+r*sin(a)*.59,.53*r,.32*r,.43*r,8).rotation.y=-a}
 ball(p,0xffbe24,x,y+.19*r,z,.43*r,.36*r,.43*r,10)
}
const C=0xfff4d5,O=0xff992e,D=0xd96720,K=0x442829,R=0xf35338,B=0x1988a4,Y=0xffc74b,wood=0x90512f;
const places=['阳光海岸','樱花溪谷','星光湖泊','冰雪港湾','神秘深海'],fishnames='柠檬雀鲷 珊瑚小丑 蓝鳍鲷 蜜桃河豚 金尾旗鱼 银白鲫 樱花鳑鲏 朱红锦鲤 青玉鳟 月白龙鲤 流萤鱼 紫罗兰鲈 星斑灯鱼 幻彩蝶鱼 星河鲸 雪球鱼 极光鳕 冰蓝鲑 围巾企鹅鱼 雪晶独角鲸 深海沙丁 夜光水母 红宝石鲷 灯笼鱼 深渊巨鲨'.split(' ');
const paints=['#ffbf21','#ff682e','#2789e9','#ff9091','#22bdc8','#a0cddd','#fb92bc','#ff6034','#33b489','#ffe294','#9fdc39','#9c7be9','#3981d4','#3fd1dd','#6555c4','#9deafb','#50d9cb','#358beb','#32577f','#aab5fa','#5c8ed6','#dc88f5','#eb4355','#6c5689','#36518c'];
let state='home',panel='',frame=0,hold=false,keys={},drag=null,idle=0,st=0,cast=0,bite=0,wait=0,tension=.42,progress=0,target=0,fishId=0,award=null,notice=0,bookTab=0;
const storage='cat-fish-diary-v1',save={loc:0,cash:30,rod:0,bait:0,bag:[],tank:[],book:{},time:0,decor:[],sound:true,total:0,auto:true};
try{Object.assign(save,JSON.parse(localStorage.getItem(storage)||'{}'))}catch{}
function persist(){try{localStorage.setItem(storage,JSON.stringify(save))}catch{toast('浏览器未允许存档，本局进度仅临时保留')}}
const pop=new Audio('data:audio/wav;base64,@pop');
function ding(rate=1){if(!save.sound)return;pop.currentTime=0;pop.volume=.45;pop.playbackRate=rate;pop.play().catch(()=>{})}
function toast(msg,t=2.5){$('notice').textContent=msg;$('notice').hidden=false;notice=t}
const up=vec(0,1,0)
function stick(p,c,a,b,r,t=1){let d=b.clone().sub(a),v=a.clone().lerp(b,.5),m=cyl(p,c,v.x,v.y,v.z,r,d.length(),t,12);m.quaternion.setFromUnitVectors(up,d.normalize());return m}
function rope(p,c,points,r){for(let i=1;i<points.length;i++)stick(p,c,points[i-1],points[i],r)}
function donut(p,c,x,y,z,r,w){let m=mesh(p,geom('tor'+w/r,()=>new T.TorusGeometry(1,w/r,10,36)),c,x,y,z,r,r,r);m.rotation.x=PI/2;return m}
const cat=group(actors),torso=group(cat),head=group(torso,0,1.62,0),eyes=[],paws=[],tail=group(torso,0,.56,-.36),rod=group(torso,.59,.895,.49),tip=group(rod,0,3.1,0),hat=group(head,0,.65,-.13),scarf=0x13899d
function kitty(){
 ball(torso,O,0,.746,0,.604,.744,.53,32);ball(torso,C,0,.62,.235,.473,.557,.342,30)
 for(let i of [-1,1]){
 const leg=group(cat,i*.284,.244,.043);paws.push(leg);ball(leg,O,0,.06,0,.243,.278,.27,22);ball(leg,C,0,-.071,.09,.252,.175,.323,22);
 let arm=group(torso,.43*i,.92,.2);arm.rotation.z=i*.17;arm.rotation.x=i>0?-.09:.34;
 ball(arm,O,0,0,.115,.198,.224,.338,22);ball(arm,C,0,0,.342,.196,.185,.194,22)
 }
 donut(torso,scarf,0,1.09,.034,.512,.123);ball(torso,B,-.11,.961,.497,.29,.187,.084,20);ball(torso,Y,-.08,.865,.563,.107)
 for(let i=0;i<16;i++){let t=i/15;ball(tail,i>12?C:i%6<3?D:O,-sin(t*1.96)*.8,.74*t*t,-t*.885,.132+.031*t,.145,.136,16)}
 const face=group(head);ball(face,O,0,.015,0,.857,.736,.771,40);
 for(let i of [-1,1]){
 let ear=group(face,i*.553,.542,.152);ear.rotation.z=-i*.43;
 cyl(ear,O,0,.018,0,.311,.637,.14,22).scale.z=.201;ball(ear,O,0,.329,0,.052);
 cyl(ear,0xff9580,0,.028,.101,.186,.406,.06,18).scale.z=.106;
 ball(face,O,i*.437,-.175,.156,.439,.414,.527,28);
 ball(face,C,i*.228,-.273,.513,.382,.326,.251,30);
 let e=group(head,i*.368,.015,.691);e.rotation.y=i*.42;
 ball(e,K,0,0,0,.099,.142,.063,22);ball(e,0xffffff,-.021,.053,.051,.035);ball(e,0xffe5b9,.033,-.048,.054,.015);eyes.push(e);
 ball(face,0xff8e7b,i*.586,-.121,.604,.115,.061,.029,18).rotation.y=i*.72;
 for(let k=0;k<2;k++){
 let g=group(face,i*.761,.144-.162*k,.334);g.rotation.y=i*1.09;ball(g,D,0,0,0,.152,.044,.04).rotation.z=-i*.19;
 stick(face,0x734331,vec(i*.59,-.186-k*.075,.595),vec(i*(1.014-k*.044),-.155-k*.169,.631),.012)
 }
 let pts=[];for(let j=0;j<=8;j++)pts.push(vec(i*.14*j/8,-.193-.048*sin(PI*j/8),.769));rope(face,K,pts,.015)
 }
 ball(face,0x7f382a,0,-.136,.781,.077,.048,.043,20);
 for(let i=-1;i<2;i++){let g=group(face,i*.149,.489,.526);g.rotation.x=.629;ball(g,D,0,0,.026,.046,.191,.03,18)}
 hat.rotation.x=-.14;hat.rotation.z=-.076;
 ball(hat,0xf4b345,0,0,0,1.05,.086,.976,40);ball(hat,0xffda74,0,.047,0,1.065,.078,.984,40);
 ball(hat,0xf9c558,0,.14,0,.707,.446,.666,40);cyl(hat,0xe95539,0,.19,0,.708,.14,.964,42).scale.z=.666;
 for(let j=0;j<4;j++)donut(hat,0xeeb046,0,.1,.01,.765+j*.073,.009).scale.y=.92;
 let flower=group(hat,.303,.208,.672);flower.rotation.x=1.39;flower.rotation.z=-.461;bloom(flower,0,0,0,.187,0xfffbea,6);
 batch(face);batch(hat);
 cyl(rod,wood,0,.02,0,.059,.836);cyl(rod,0xcc732b,0,1.67,0,.043,2.86,.256,14);
 for(let i=0;i<6;i++)cyl(rod,i%2?0xf85c3b:0x344560,0,.4+i*.534,0,.05-i*.0056,.089)
 for(let j=0;j<4;j++)cyl(rod,Y,0,-.28+j*.145,0,.063,.027)
 cyl(rod,0x2a576b,0,-.011,.154,.159,.139,1,28).rotation.z=PI/2;ball(rod,Y,.076,0,.15,.049,.111,.111)
 rod.rotation.z=-.83;
}
kitty()
const yawn=ball(head,0x712f35,0,-.263,.786,.078,.09,.035,24)
const leap=group(actors),leapBody=group(leap),splashDots=[],leapMat=new T.MeshLambertMaterial({color:Y})
ball(leapBody,leapMat,0,0,0,.544,.314,.232,26)
ball(leapBody,C,.034,-.136,.001,.424,.187,.198,22)
for(let side of [-1,1]){
 ball(leapBody,leapMat,-.548,side*.104,0,.229,.093,.079,16).rotation.z=-side*.673
 ball(leapBody,leapMat,-.096,-.096,side*.184,.168,.071,.078).rotation.z=.34
 ball(leapBody,K,.319,.052,side*.172,.055)
 ball(leapBody,0xffffff,.331,.068,side*.213,.02)
}
ball(leapBody,leapMat,-.062,.26,0,.208,.099,.069).rotation.z=-.315
for(let i=0;i<20;i++)splashDots.push(ball(fx,foam,0,0,0,.05,.09,.05))
function leapAction(){
 let jump=state==='caught',f=state==='flight'&&st>.62||state==='wait'&&st<.56||jump;
 leap.visible=jump
 if(jump){
 let t=min(1,st/1.1);leap.position.set(.55+sin(t*PI)*.65,.25+2.62*sin(t*PI*.81),.03)
 leap.scale.setScalar(.79+min(.7,award.fish.cm/123));leap.rotation.z=1.2-t*1.9;leap.rotation.y=PI-.24*sin(t*TAU);leapMat.color.set(paints[award.fish.id])
 }
 splashDots.forEach((o,i)=>{o.visible=f;if(!f)return;let t=st/.56,r=t*(.32+i%7*.11),a=i*2.4;o.position.set((jump?.55:landing.x)+r*cos(a),.1+t*(1-t)*(1.46+i%5*.54),(jump?0:landing.z)+r*sin(a));o.visible=t<1})
}
const bobber=group(actors);ball(bobber,R,0,0,0,.146,.193,.146,24);cyl(bobber,C,0,-.039,0,.15,.094,1,24);cyl(bobber,K,0,.212,0,.023,.157);ball(bobber,Y,0,.304,0,.039);
const thread=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:23},()=>vec())),new T.LineBasicMaterial({color:0xfff9d5}));thread.frustumCulled=false;scene.add(thread)
const extras=group(world),floaters=group(fx),fishies=[],boats=[],drift=[],circles=[],gulls=[],rays=[],items=[]
const weather=[
 [0x16adce,0x71efd4,0x60d6ff,0x309ef4,0xffdf96,0x65bf50],
 [0x55aeca,0x94eacb,0xffcebd,0xff94af,0xaace58,0xff99ba],
 [0x2360a0,0x4ac0c9,0x9389e8,0x5245a5,0x479680,0x5fb999],
 [0x328dc1,0x84e2ef,0x95dafc,0x668bd9,0xf0ffff,0x609caa],
 [0x13407c,0x267eaa,0x5258a1,0x383569,0x4d577a,0x8958a0]]
function palm(p,x,y,z,s){
 let g=group(p,x,y,z);g.scale.setScalar(s);
 for(let i=0;i<9;i++){let a=i*.32;stick(g,i%2?0xa55828:0xbf7233,vec(sin(a)*.27,a,0),vec(sin(a+.345)*.27,a+.345,0),.152-i*.006,.88)}
 for(let i=0;i<9;i++){
 let b=group(g,.04,2.83,0);b.rotation.y=i*2.4;b.rotation.x=i%2?.11:-.37;
 for(let k=0;k<6;k++){
 let t=k/5,c=[0x61bd34,0x9bdc34,0x219951,0x72c935][i%4];let m=ball(b,c,0,1.21*t-1.32*t*t,.2+1.58*t,.129+.245*sin(PI*t),.081,.31,10);m.rotation.x=t*1.6-.66}
 }
 for(let i=0;i<3;i++)ball(g,0x985027,.21*sin(i*2.1),2.49,.21*cos(i*2.1),.2,.236,.2)
}
function tree(p,x,y,z,s){
 if(!save.loc)return palm(p,x,y,z,s)
 let g=group(p,x,y,z);g.scale.setScalar(s);let l=save.loc;
 cyl(g,wood,0,1,0,.175,2,.7)
 if(l===1){for(let k=0;k<7;k++){let v=k*2.4;ball(g,k%2?0xffabcb:0xff83ac,.77*sin(v),2.3+.31*cos(k*3.12),.67*cos(v),.99,.897,.88,14)}ball(g,0xffc3dd,0,3.15,0,1.08,.82,.98)}
 else for(let k=0;k<3;k++){cyl(g,weather[l][5],0,1.36+.694*k,0,1.12-k*.203,1.84,.04);cyl(g,l===3?0xffffff:0x7a9ecc,0,1.68+.694*k,0,.918-k*.208,1.542,.031)}
}
function tower(p){
 let g=group(p);for(let i=0;i<5;i++)cyl(g,i%2?R:C,0,.57+i*1.11,0,1.33-.111*i,1.12,.914,22)
 cyl(g,0x335779,0,5.68,0,1.19,.28,1,24);cyl(g,shine,0,6.4,0,.74,1.24);cyl(g,R,0,7.4,0,1.2,1,.08,24);ball(g,Y,0,7.99,0,.18)
 for(let i=0;i<9;i++){let a=i*.698;cyl(g,0x344861,.74*cos(a),6.39,.74*sin(a),.04,1.18)}
 for(let i=0;i<3;i++)ball(g,0x304858,0,1+i*1.42,1.24-i*.146,.203,.331,.127)
}
function cabin(p,x,y,z){
 const g=group(p,x,y,z);box(g,0xffc372,0,1.25,0,3.53,2.5,3.15)
 for(let i=-1;i<=1;i+=2){let r=group(g,0,3.91,0);r.rotation.z=i*.726;
 for(let j=0;j<12;j++)box(r,j%2?0xea5430:0xf17838,-i*1.44,0,j*.33-1.81,2.98,.28,.324);
 box(g,wood,1.72*i,1.2,1.554,.154,2.4,.14);box(g,wood,1.09*i,1.42,1.61,.76,.98,.11);box(g,shine,1.09*i,1.42,1.68,.591,.82,.11)}
 for(let i=0;i<15;i++)box(g,0xffd888,0,2.49+i*.086,0,3.31-i*.194,.119,3.11)
 box(g,0x238898,0,.92,1.63,1,1.84,.164);ball(g,Y,.33,.91,1.75,.089);
 cyl(g,wood,1.02,3.647,0,.233,1.76);ball(g,shine,0,2.866,1.59,.301,.301,.061)
}
function isle(x,z,r,type){
 let g=group(land,x,0,z),l=save.loc;ball(g,weather[l][4],0,-.22,0,r,1.024,r*.671,22);ring(g,foam,0,.019,0,r*1.033,.018).scale.y*=.68;
 if(type==='tower'){let t=group(g,0,.716,0);t.scale.setScalar(.669);tower(t)}
 if(type==='bridge'){
 for(let i=-10;i<=10;i++){let y=1.32-.012*i*i;box(g,wood,i*.48,y,0,.488,.42,2);if(i%2===0)cyl(g,R,i*.48,y+.58,.78,.082,1.04);box(g,R,i*.48,y+1.03,.78,.5,.131,.15)}
 }
 if(type==='wreck'){
 let w=group(g);w.rotation.z=-.28;box(w,wood,0,.95,0,6,1.47,2);cyl(w,wood,0,3,0,.14,6);box(w,wood,0,5,0,4,.14,.13);box(w,0x3a3c5d,.95,5.55,0,1.8,.95,.065);ball(w,C,.95,5.55,.04,.275,.265,.057)
 }
 for(let k=0;k<8;k++){let a=k*2.4,s=rnd(.33,.93);ball(g,save.loc===3?0xe6fcff:pick([0x70c552,0x3d9664,0x9edd4f]),sin(a)*r*.68,.43,cos(a)*r*.41,s*1.65,s,s)}
 for(let k of [-1,1])tree(g,r*.584*k,.49,-.24,rnd(.75,1.2))
}
function penguin(x,z){
 let p=group(land,x,.34,z);ball(p,0x253653,0,.476,0,.43,.63,.4);ball(p,C,0,.45,.17,.361,.492,.283);
 for(let i of [-1,1]){ball(p,K,i*.139,.74,.4,.043);ball(p,Y,i*.18,0,.17,.14,.07,.24);ball(p,0x334663,i*.407,.456,0,.107,.356,.152).rotation.z=i*.57}
 ball(p,O,0,.628,.46,.1,.065,.09)
}
function dock(){
 let g=group(land),plank=[0xe89753,0xd98744,0xf4ac66,0xeaa263]
 for(let i=0;i<12;i++){let x=-.59-i*.568;
 box(g,plank[i%4],x,.545,0,.554,.244,3.56);
 for(let k of [-1,1]){cyl(g,wood,x,.674,1.51*k,.034,.018);box(g,0xc67b45,x+rnd(-.19,.19),.669,k*.63,.016,.008,.712)}
 }
 for(let k of [-1,1]){box(g,wood,-3.77,.36,k*1.32,6.9,.225,.25);
 for(let j of [0,1,2]){
 let x=-.718-j*2.46,z=k*1.661;
 cyl(g,wood,x,.373,z,.172,1.55,.94,16);cyl(g,0xffca82,x,1.151,z,.174,.046);ring(g,wood,x,1.177,z,.115,.095);
 for(let i=0;i<3;i++)donut(g,0xffdda0,x,.853+.072*i,z,.173,.042);
 if(j&&k===-1){let v=[];for(let i=0;i<=12;i++)v.push(vec(x+2.46*i/12,1-.264*sin(i*PI/12),z));rope(g,0xf8dea4,v,.032)}
 }}
 let p=group(g,-3.45,.68,.786);p.rotation.y=.24;
 box(p,0x168695,0,.312,0,1.04,.636,.76);box(p,C,0,.634,0,1.108,.139,.82);box(p,Y,0,.545,.419,.203,.25,.067);box(p,0x286270,0,.746,0,.58,.11,.137)
 let q=group(g,-3.16,.68,-.972);cyl(q,0xe65339,0,.376,0,.284,.74,1.295,22);donut(q,C,0,.75,0,.366,.041);cyl(q,0x218c9b,0,.759,0,.306,.014,1,26);
}

const lightMist=new T.FogExp2(0xb4eff9,.021);scene.fog=lightMist
const sunball=ball(scene,shine,0,0,0,2.16,2.16,2.16,32)
const moonlight=flat(0xcff8ff),gold=flat(0xffde6e),ice=flat(0xe3fdff,.83)
function build(){
 seed=267;[land,extras,floaters,plants].forEach(clear);
 for(let a of [boats,fishies,drift,gulls,items,rays,circles])a.length=0;
 let l=save.loc,c=weather[l];dock()
 for(let i=0;i<13;i++){
 let x=rnd(-54,55),g=group(land,x,rnd(4,13),rnd(-61,-45));
 for(let j=-2;j<=2;j++)ball(g,0xfffef0,j*2.72,0,0,3.91,rnd(1.46,3.13),2.34,16)
 }
 for(let i=0;i<15;i++){let x=i*6-42;ball(land,l===3?0xd5fcff:0x66adc0,x,-3,-47+rnd(-4,4),7.2,rnd(4,9.36),5,14)}
 isle(11,-23,5.8,['tower','bridge','tower','','wreck'][l]);isle(-13,-19,6,'');isle(23,-11,5,'');isle(-24,-10,4,'');
 let mainland=group(land,-11,0,0);
 cyl(mainland,c[4],0,.021,0,6.65,1.29,.945,54);
 cyl(mainland,l===3?0xeaffff:0x9ed653,-.64,.664,0,5.35,.032,1,48);
 cabin(mainland,-1,.67,-2.53)
 for(let i=0;i<20;i++){let a=i*TAU/20;if(abs(sin(a))<.32&&cos(a)>0)continue;let x=5.696*cos(a),z=5.69*sin(a);
 if(i%4===1||i===18)tree(mainland,x,.651,z,rnd(.76,1.26));
 ball(mainland,l===3?C:pick([0x81c948,0x49aa65,0x85cf33]),x,.747,z,.58,.392,.51);
 for(let j=0;j<4;j++)bloom(mainland,x+rnd(-.55,.55),.989,z+rnd(-.51,.51),.142,pick([R,C,Y]))
 }
 if(l===3)for(let i=0;i<10;i++){let x=rnd(3,14),z=rnd(-14,-5);ball(land,0xe5ffff,x,0,z,1.22,.378,1.27);if(i%2)penguin(x,z)}
 if(l===4){let t=group(land,4,.05,-5.23);t.rotation.z=.17;box(t,wood,0,.31,0,1.36,.793,.98);box(t,Y,0,.49,0,1.42,.12,1);box(t,Y,0,.31,.505,.21,.31,.04);ball(t,gold,0,.756,0,.728,.281,.52)}
 if(l!==3){
 let p=group(extras,4,0,-12);boats.push(p);ball(p,0xd87037,0,.28,0,1.338,.374,.57);box(p,C,0,.452,0,2.42,.13,.841);cyl(p,wood,0,1.823,0,.047,3.485);for(let i of [-1,1]){
 let g=group(p);g.scale.x=i;
 let m=mesh(g,geom('sail',()=>{let o=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([.077,.81,0,1.113,.81,0,.077,3.282,0],3));o.computeVertexNormals();return o}),i===1?C:R,0,0,0)
 m.scale.y=i===1?1:.804
 }
 }
 for(let i=0;i<5;i++){let g=group(extras,rnd(-11,14),rnd(3.53,5.39),rnd(-24,-13));for(let k of [-1,1])ball(g,0xfff9ed,k*.278,0,0,.316,.056,.127).rotation.z=k*.36;gulls.push(g)}
 for(let i=0;i<220;i++)ball(plants,foam,rnd(-18,18),.021,rnd(-20,6),rnd(.04,.318),.006,.026,6)
 for(let i=0;i<16;i++){
 let f=group(floaters,rnd(.8,10),.034,rnd(-7.4,4));let color=padShade;
 ball(f,color,0,0,0,.51,.025,.17);ball(f,color,-.504,0,0,.119,.024,.19);
 f.scale.setScalar(rnd(.45,1.09));fishies.push(f)
 }
 for(let i=0;i<6;i++){let g=group(floaters,rnd(1.26,6),.041,rnd(-4,2));ring(g,foam,0,0,0,1,.032);circles.push(g)}
 for(let i=0;i<128;i++){let f=ball(floaters,l===1?0xffa3c9:l===2||l===4?shine:ice,rnd(-13,12),rnd(0,10),rnd(-8,4),.047,.034,.041,7);drift.push(f)}
 for(let i=0;i<165;i++)rays.push(ball(floaters,ice,rnd(-12,12),rnd(0,10),rnd(-7,6),.009,.16,.009,6))
 if(save.decor.includes(0)){for(let i of [-1,1]){let g=group(mainland,-1+i*1.91,2.66,-.73);ball(g,shine,0,0,0,.232,.354,.23);cyl(g,R,0,.33,0,.214,.112)}let g=group(land,-.73,1.19,-1.69);cyl(g,wood,0,.49,0,.047,1.15);ball(g,shine,0,1.18,0,.21,.327,.21);cyl(g,R,0,1.543,0,.252,.145,.5)}
 if(save.decor.includes(1)){for(let i=0;i<8;i++)bloom(mainland,-2.93+i*.54,.749,-.43,.284,i%2?R:Y);for(let i=0;i<5;i++)bloom(land,-3.98+i*.37,1,-1.61,.224,i%2?R:Y);box(land,wood,-3.25,.837,-1.573,2,.344,.32)}
 if(save.decor.includes(2)){cyl(mainland,wood,-1,5.19,-2.53,.042,1.97);box(mainland,R,-.55,5.84,-2.53,.872,.56,.057);for(let j of [-1,1])cyl(land,wood,-4.25+j*1.386,2.49,-1.93,.046,3.86);for(let i=0;i<9;i++){let g=group(land,-5.51+i*.31,4.15-.41*sin(i*PI/8),-1.93);cyl(g,[R,Y,B][i%3],0,0,0,.025,.36,6,3)}}
 batch(land);batch(plants)
 world.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.castShadow=m.receiveShadow=true}})
}
function resize(){
 W=innerWidth;H=innerHeight;cam.aspect=W/H;cam.fov=39;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,1.5,1750/max(W,H)));renderer.setSize(W,H,false);rt.setSize(530,Math.floor(530*H/W))
}
const gaze=vec(),follow=vec(),landing=vec(),startPoint=vec();
function camera(dt){
 let a=W/H,portrait=a<=1,home=state==='home',free=state==='idle'||home,walk=idle<1.5&&!home&&free||cat.position.x<-4.25;
 let z=walk?13:home?7.68:free?8.32:9.85;
 let d=portrait?max(z,(walk?10:home?4.9:free?7.84:12.96)/a):max(z,(home?11.36:free?11.81:15.22)/a)
 let x=portrait&&home?0:walk?0:home?min(2.95,a*d*.162):free?1.42:3.71;
 let v=portrait&&home?1.78+d*.137:walk?.65:home?2.05:free?1.62:.86;
 let pitch=walk?1.05:home?.154:free?.219:.409;
 let focus=cat.position.clone();if(!free)focus.set(-1.72,.667,0);
 follow.lerp(vec(focus.x+x,v+d*pitch,focus.z+d),1-exp(-dt*4));gaze.lerp(vec(focus.x+x,v,focus.z),1-exp(-dt*4));cam.position.copy(follow);cam.lookAt(gaze);cam.updateMatrixWorld();sky.position.copy(cam.position)
}
function lighting(dt){
 let l=save.loc,c=weather[l],hr=(8+save.time/15)%24,night=1-clamp(min(hr-5,20-hr)/2,0,1),n=max(l===2?.64:l===4?.62:0,night),sunset=max(0,1-abs(hr-18)/1.8,1-abs(hr-6)/1.5),rain=save.time%126>101&&l!==3;
 const tint=(obj,col,deep,warm=0xffa074)=>obj.set(col).lerp(new T.Color(warm),sunset*.78).lerp(new T.Color(deep),n).lerp(new T.Color(0x889eab),rain?.41:0);
 tint(sky.material.uniforms.a.value,0xfff3cb,0xc5aeed);tint(sky.material.uniforms.b.value,c[2],0x695399);tint(sky.material.uniforms.c.value,c[3],0x192450);
 tint(lightMist.color,0xc3f4ff,0x6663a1);
 tint(uniforms.a.value,c[0],0x234680,0x758ab6);tint(uniforms.b.value,c[1],0x29939c,0xffba8e)
 hemi.intensity=1.78-n*.61;sun.intensity=2.24-n*.98-(rain?.77:0);tint(sun.color,0xffefd5,0xb3cdff)
 sunball.position.set(-6,7.21+sin(hr/24*TAU)*2.17,-55);sunball.material=n>.5?moonlight:shine
 boats.forEach((g,i)=>{g.position.y=sin(time*1.9)*.101;g.rotation.z=sin(time*1.6)*.083;g.position.x=4.73+sin(time*.16)*3.24})
 gulls.forEach((g,i)=>{g.position.x+=.82*dt;if(g.position.x>18)g.position.x=-18;g.rotation.z=.184*sin(time*2+i);g.children.forEach((v,j)=>v.rotation.z=(j?1:-1)*(.32+.44*sin(time*4.1+i)))})
 fishies.forEach((g,i)=>{g.position.x+=dt*.6*(i%2?1:-1);if(g.position.x<.4)g.position.x=12;if(g.position.x>12)g.position.x=.42;g.rotation.y=(i%2?0:PI)+sin(time*2+i)*.23})
 circles.forEach((g,i)=>{let r=(time*.47+i*.453)%1;g.scale.setScalar(.17+r*.72);g.visible=r<.87})
 rays.forEach(g=>{g.visible=rain;if(rain){g.position.y-=dt*10;if(g.position.y<0)g.position.y=10}})
 drift.forEach((f,i)=>{f.visible=l!==0||n>.42;if(f.visible){f.position.y-=dt*(l===1||l===3?.61:.15);f.position.x+=dt*.262*sin(time+i);f.rotation.x=time+i;if(f.position.y<0)f.position.y=9;f.scale.x=l===1?.092:.041}})
 return [Math.floor(hr),Math.floor((hr%1)*60),l===3?'小雪':rain?'阵雨':n>.54?'星夜':sunset>.24?'晚霞':'晴朗']
}
function animateCat(dt,moving){
 let home=state==='home',sleep=state==='idle'&&idle>29,wave=sin(time*2.51),hop=state==='caught'?abs(sin(min(1,st)*PI*2))*.44:0
 torso.position.y=wave*.022+hop+(moving?.068*abs(sin(time*10)):sleep?-.26:0);
 torso.rotation.x=(state==='charge'?-.12*cast:state==='flight'?.19*sin(st*5):sleep?.22:0)
 let yaw=state==='idle'&&idle>26&&idle<28.6?sin(PI*(idle-26)/2.6):0;yawn.visible=yaw>0;yawn.scale.y=.115*yaw;
 eyes.forEach(e=>e.scale.y=yaw>.2||sleep||time%4.1<.12||hop>.17?.069:1)
 head.rotation.z=.062*sin(time*1.7)+(sleep?.24:0);head.rotation.y=(home?-.268:-.16)+sin(time*.75)*.155;head.rotation.x=sleep?.34:-.083+.056*wave-yaw*.33;
 tail.rotation.z=.238*sin(time*2);
 paws.forEach((v,i)=>v.position.y=.244+(moving?max(0,sin(time*11+i*PI))*.27:0))
 let tilt=home?-.313:state==='charge'?-.83+cast*1.17:state==='flight'?-.97+1.3*max(0,1-st*5):state==='reel'?-.86+tension*.54:state==='wait'||state==='bite'?-1.09:-.83;
 rod.rotation.z=mix(rod.rotation.z,tilt,1-exp(-dt*13));rod.rotation.x=.24+.041*wave;
 let a=tip.getWorldPosition(vec()),b=bobber.position
 if(['home','idle','charge','caught'].includes(state))b.copy(a).add(vec(.149*sin(time*1.8),home?-2.2:-1.63+.048*wave,.05))
 else if(state==='flight'){let t=min(1,st/.64);b.copy(startPoint).lerp(landing,t);b.y+=sin(t*PI)*1.9}
 else {b.copy(landing);b.y=.144+wave*.07-(state==='bite'?.23:0);if(state==='reel'){b.x-=progress*(landing.x-.49);b.z+=sin(time*7)*.32}}
 let arr=thread.geometry.attributes.position;
 for(let i=0;i<23;i++){let t=i/22,p=a.clone().lerp(b,t);p.y-=sin(PI*t)*(state==='wait'?.45:.084);arr.setXYZ(i,p.x,p.y,p.z)}arr.needsUpdate=true
}

function logo(){
 let c=$('logo').getContext('2d');c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
 function ellipse(x,y,w,h,r,col,s=10){c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fillStyle=col;c.strokeStyle='#fff9df';c.lineWidth=s;c.stroke();c.fill()}
 function spark(x,y,r){c.beginPath();for(let i=0;i<8;i++){let a=PI*i/4,b=i%2?.31:1;c.lineTo(x+r*b*cos(a)*.81,y+r*b*sin(a))}c.closePath();c.fillStyle='#ffcb35';c.strokeStyle='#fffcec';c.lineWidth=11;c.stroke();c.fill()}
 for(let i of [-1,1]){ellipse(725+i*642,369,52,24,-i*.64,'#42cedb');ellipse(725+i*601,302,28,16,-i*1.12,'#77e9f0');spark(725+i*511,196,39)}
 function line(offset,w,col){
 Array.from('猫咪钓鱼日记').forEach((a,i)=>{
 c.save();let top=i<2,x=top?490+254*i:313+(i-2)*275,y=top?183:440;
 c.translate(x,y+offset+[0,-11,7,-4,-13,-19][i]);c.rotate([-.115,.032,-.1,.045,-.1,.088][i]);
 c.font='bold '+(top?236:269)+'px Microsoft YaHei,sans-serif';
 let g=c.createLinearGradient(0,-61,0,116);g.addColorStop(0,top?'#fff282':'#fffef2');g.addColorStop(1,top?'#ffab28':'#ffedab')
 c.fillStyle=c.strokeStyle=col||g;c.lineWidth=w;c.strokeText(a,0,0);c.fillText(a,0,0);c.restore()
 })}
 line(20,81,'#fffdf0');line(0,81,'#fffdf0');line(21,60,'#224956');line(0,60,'#215564');line(9,7,'#e28b32');line(0,3);
 c.save();c.translate(993,158);c.rotate(-.24);ellipse(0,0,93,87,0,'#234b57',19);ellipse(0,0,68,67,0,'#f7553d',3);c.fillStyle='#fffae6';c.fillRect(-68,-5,136,32);ellipse(-25,-36,17,10,-.57,'white',1);c.restore()
 c.translate(724,628);c.rotate(-.026);c.beginPath();c.roundRect(-388,-47,776,94,47);c.lineWidth=11;c.strokeStyle='#fffbe1';c.stroke();c.fillStyle='#204f5c';c.fill();c.fillStyle='#fffce7';c.font='900 43px Arial';c.letterSpacing='5px';c.fillText('KITTY FISHING DIARY',2,3);for(let i of [-1,1])ellipse(i*333,0,9,9,0,'#ffcb3e',1)
}
const drawings={
 book:'<rect x="8" y="6" width="33" height="38" rx="5" fill="#fe8749"/><path d="M15 7v35M10 37h29" fill="none"/><path fill="#fff2b0" d="M19 22Q26 12 33 20L38 16V28L33 24Q26 31 19 22Z"/>',
 bag:'<path d="M12 20Q10 0 24 4Q38 2 36 20" fill="none" stroke-width="4"/><path d="M6 16H42L38 41Q24 46 10 41Z" fill="#48c3bc"/><rect x="4" y="12" width="40" height="8" rx="3" fill="#a6efe0"/><circle cx="24" cy="30" r="6" fill="#ffe486"/>',
 shop:'<path d="M8 19H40V43H8Z" fill="#ffcd69"/><path d="M9 6H39L45 19Q42 29 34 21Q29 29 24 21Q19 29 14 21Q6 29 3 19Z" fill="#fb6441"/><path d="M17 7L14 20M30 7L34 20" stroke="#fff4ce" stroke-width="6"/><path d="M18 43V30H30V43" fill="#97604e"/>',
 tanki:'<path d="M10 7H38L34 13C64 52 -16 52 14 13Z" fill="#8ce2f9"/><path d="M10 22Q20 18 39 22" stroke="white"/><path d="M13 29Q20 20 29 27L34 23V35L29 31Q20 38 13 29Z" fill="#ff8244"/>',
 map:'<path fill="#83d59b" d="M4 10L17 5L31 11L44 6V37L31 43L17 37L4 42Z"/><path d="M17 5V37M31 11V43" stroke="#ffeda4" stroke-width="4"/><path fill="#ff6646" d="M24 33C19 27 6 11 24 7C42 10 29 27 24 33Z"/><circle cx="24" cy="17" r="4" fill="#fff"/>',
 rod:'<path d="M5 43L23 8Q40 -2 39 18V27" fill="none" stroke="#70401c" stroke-width="3.5"/><path d="M6 42L13 28" stroke="#ea5631" stroke-width="7"/><circle cx="18" cy="30" r="6" fill="#489aab"/><ellipse cx="38" cy="31" rx="6" ry="9" fill="#f95735"/><path d="M33 32H43" stroke="#fff" stroke-width="4"/>',
 gold:'<circle fill="#ffbf22" cx="24" cy="24" r="21" stroke="#d48618"/><circle cx="24" cy="24" r="15" fill="#ffdc49" stroke="#fff394"/><path d="M24 12L33 24L24 36L15 24Z" fill="#f89512" stroke="none"/>',
 sun:'<path stroke="#ff9732" stroke-width="4" d="M24 3V45M3 24H45M9 9L39 39M9 39L39 9"/><circle cx="24" cy="24" r="15" fill="#ffda45" stroke="#fff2bd"/>',
 gear:'<path fill="#668993" d="M20 4H28L30 10L35 12L41 11L45 19L40 24L42 30L41 37L32 38L28 44H20L16 38L8 37L5 30L9 24L4 18L8 11L15 12L18 10Z"/><circle cx="24" cy="24" r="8" fill="#fff4d9"/>',
 play:'<path fill="#714521" stroke="none" d="M9 9Q9 3 15 6L41 21Q47 24 41 27L15 42Q9 45 9 39Z"/>'
}
$('icons').innerHTML=Object.entries(drawings).map(([k,v])=>'<symbol id="'+k+'" viewBox="0 0 48 48" stroke="#453b36" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+v+'</symbol>').join('')
$('settings').innerHTML=icon('gear');$('start').innerHTML=icon('play')+'开始钓鱼';
$('bar').innerHTML=['map','book','bag','shop','tanki'].map((s,i)=>'<button class="tile" data-act="'+s+'">'+icon(s)+['旅行','图鉴','鱼篓','商店','鱼缸'][i]+'</button>').join('')
function draw(now){
 requestAnimationFrame(draw);if(now-last<13)return;let dt=min(.06,(now-last)/1000);last=now;frame++;
 if(notice>0&&(notice-=dt)<=0)$('notice').hidden=true;
 if(panel){if(panel==='tanki')tankDraw(now*.001);return}
 time+=dt;st+=dt;idle+=dt;
 if(state!=='home'){save.time+=dt;update(dt)}else wake.visible=false
 let skytime=lighting(dt);if(state!=='home')hud(skytime)
 animateCat(dt,walking);leapAction();camera(dt);uniforms.u.value=time;
 if(frame%2===1){renderer.shadowMap.enabled=false;water.visible=fx.visible=false;world.scale.y=-1;renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);world.scale.y=1;water.visible=fx.visible=true;renderer.shadowMap.enabled=true}
 renderer.render(scene,cam)
}
let walking=false;cat.position.set(-1.72,.67,0);cat.rotation.y=.488;logo();resize();build();camera(4);requestAnimationFrame(draw);addEventListener('resize',()=>{resize();camera(4)})

const $hide=(id,yes)=>$(id).hidden=yes
let lastTop='',lastcoin='',lock=false,saveTick=0,zone=.52,span=.21,strain=0,bonus=0,timer=0;
function hud([h,m,w]){
 let key=[save.loc,h,m,w].join()
 if(lastTop!==key){lastTop=key;$('top').innerHTML=(w==='晴朗'?icon('sun'):'<span style="font-size:1.8em">'+({星夜:'🌙',阵雨:'🌧️',小雪:'❄️',晚霞:'🌅'}[w])+'</span>')+'<div><b>'+places[save.loc]+'</b><small>'+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+'　'+w+'</small></div>'}
 if(lastcoin!==save.cash){$('coin').innerHTML=icon('gold')+save.cash;lastcoin=save.cash}
}
function change(s){
 state=s;st=0;idle=2;walking=false;keys={};drag=null;
 $hide('stick',true);$hide('splash',s!=='home');$hide('top',s==='home');$hide('coin',s==='home');$hide('bar',s!=='idle');$hide('action',s==='home'||s==='caught');$hide('meter',!['charge','reel'].includes(s));$hide('hint',!['idle','bite','wait'].includes(s));$hide('float',s!=='bite');if(s==='charge')$('notice').hidden=true
 let t={idle:'长按抛竿',charge:'松开抛竿',flight:'抛竿中',wait:'收回',bite:'提竿！',reel:'按住收线'}
 $('action').dataset.far='false';$('action').innerHTML=icon('rod')+(t[s]||'')
 $('hint').textContent=s==='idle'?(touch?'拖动走动 · 按住右下角抛竿':'WASD 走动　·　长按空格蓄力，松开抛竿'):s==='wait'?'等鱼漂下沉…　'+(bonus?'已用香饵':'普通饵'):'现在点一下，提竿！'
 if(s==='idle'){hold=false;strain=0;aimHome()}
 if(s==='charge'||s==='reel'){
 let q=s==='charge';$hide('progress',q);$hide('power',!q);$('help').textContent=q?'松开抛竿 · 绿色区域更容易遇到稀有鱼':'按住往右，松开往左 · 让指针留在绿色区'
 $('desc').textContent=q?'抛竿力度':'收线张力';meter(q?0:tension,q?.799:zone,q?.126:span)
 }
}
function aimHome(){cat.rotation.y=.488}
function resetPos(){cat.position.set(-1.72,.67,0);aimHome();idle=2}
function meter(p,z,w){
 $('power').style.width=p*100+'%';$('good').style.left=(z-w)*100+'%';$('good').style.width=w*200+'%';$('cursor').style.left=p*100+'%';$('progress').firstElementChild.style.width=progress*100+'%'
}
function down(){
 if(panel||hold)return;
 if(state==='home'){change('idle');ding();return}
 if(state==='idle'){
 if(cat.position.distanceTo(vec(-1.72,.67,0))>.86){resetPos();toast('已回到钓台，长按抛竿吧',1.3);return}
 resetPos();hold=true;cast=0;change('charge')
 }else if(state==='wait'&&st>.48){change('idle');toast('已收回鱼竿')}
 else if(state==='bite'){hold=true;ding(1.34);tension=.43;progress=.11;strain=0;zone=.52;span=.209+.036*save.rod-.017*(fishId%5);change('reel')}
 else if(state==='reel')hold=true;
}
function upKey(){
 hold=false;
 if(state==='charge'&&!panel){
 landing.set(1.08+cast*4.58,.126,-1.68*cast);startPoint.copy(bobber.position);change('flight');ding(.92)
 }
}
function beginWait(){
 bonus=save.auto&&save.bait>0;if(bonus){save.bait--;persist()}
 let sweet=abs(cast-.799)<=.126, roll=Math.random(),n=(sweet?.075:0)+(bonus?.12:0)+save.rod*.009;
 let rank=roll<.039+n*.37?4:roll<.139+n?3:roll<.336+n*1.34?2:roll<.638+n*.8?1:0
 fishId=save.loc*5+rank;wait=1.7+Math.random()*2.35-(bonus?.76:0);change('wait');ding(.81)
}
function reward(){
 let rank=fishId%5,cm=Math.round((10+rank*8+Math.random()*(16+rank*13))*(fishId===24||fishId===19||fishId===14?2.7:1)*10)/10;
 let fish={id:fishId,cm,price:Math.round([12,19,32,58,105][rank]*(.8+cm/(58+rank*45)))}
 let prev=save.book[fishId]||{n:0,max:0},chest=save.loc===4&&Math.random()<.27?40:0;
 award={fish,fresh:!prev.n,best:prev.n>0&&prev.max<cm,chest}
 save.book[fishId]={n:prev.n+1,max:max(cm,prev.max)};save.bag.push(fish);save.cash+=chest;save.total++;persist();change('caught');hold=false;ding(1.42)
}
const wake=group(fx);wake.visible=false;for(let i=0;i<3;i++)ring(wake,foam,0,.042,0,1,.046)
function update(dt){
 if((saveTick+=dt)>12){saveTick=0;persist()}
 wake.visible=['reel','bite','wait'].includes(state)
 if(wake.visible){wake.position.set(bobber.position.x,0,bobber.position.z);wake.children.forEach((o,i)=>{let r=(time*(state==='wait'?.71:1.55)+i/3)%1;o.visible=r<.88;o.scale.setScalar(.1+r*.86)})}
 if(state==='idle'){
 let a=vec(+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),0,+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0));
 if(drag)a.set(drag.dx,0,drag.dy)
 walking=a.length()>.16;
 if(walking){
 a.normalize();idle=0;let p=cat.position,q=p.clone().addScaledVector(a,dt*3.86)
 function valid(x,z){return ((x<=-.83&&x>=-7.3&&abs(z)<1.29)||hypot(x+11,z)<5.83)&&!(abs(x+12)<2.11&&abs(z+2.53)<1.97)&&!(abs(x+3.45)<.84&&z>.18)&&!(abs(x+3.16)<.57&&z<-.36)}
 if(valid(q.x,p.z))p.x=q.x;if(valid(p.x,q.z))p.z=q.z;
 let diff=atan2(a.x,a.z)-cat.rotation.y;cat.rotation.y+=atan2(sin(diff),cos(diff))*(1-exp(-dt*13))
 }
 let far=cat.position.distanceTo(vec(-1.72,.67,0))>.86;
 if($('action').dataset.far!==String(far)){$('action').dataset.far=String(far);$('action').innerHTML=icon('rod')+(far?'返回钓台':'长按抛竿')}
 if(far)$('hint').textContent='自由散步中 · 点右下角返回钓台'
 else if(!walking)$('hint').textContent=idle>29?'Z z z …':save.total?(save.bait&&save.auto?'香饵 × '+save.bait+'　·　下次自动使用':'长按抛竿　·　空格或右下角按钮'):touch?'拖动走动 · 按住右下角抛竿':'WASD 走动　·　长按空格蓄力，松开抛竿'
 $('hint').hidden=!far&&idle>10&&idle<29
 }else if(state==='charge'){cast=1-abs(1-(st*.906)%2);meter(cast,.799,.126);$('desc').textContent='抛竿力度　'+Math.round(cast*100)+'%'}
 else if(state==='flight'&&st>=.64)beginWait()
 else if(state==='wait'&&st>=wait){change('bite');ding(1.5)}
 else if(state==='bite'){
 let q=bobber.position.clone().add(vec(0,.85,0)).project(cam);
 $('float').style.left=clamp((q.x+1)*W*.5,70,W-70)+'px';$('float').style.top=clamp((1-q.y)*H*.5,105,H-118)+'px';
 if(st>4.6){change('idle');toast('鱼儿溜走了，下次看到咬钩就按一下',2.6)}
 }else if(state==='reel'){
 let r=fishId%5;
 zone=.52+sin(st*(1.52+r*.16))*(.073+r*.019)
 tension=clamp(tension+dt*(hold?.493:-.351)*(1+r*.052),0,1)
 let inside=abs(zone-tension)<span;progress=clamp(progress+dt*(inside?.342+.034*save.rod-.025*r:-.048),0,1)
 strain=clamp(strain+dt*(tension>.965||tension<.032?1:-1.43),0,1.6)
 $('desc').textContent=(tension>zone+span?'松开，放松鱼线':tension<zone-span?'按住，收紧鱼线':'稳住！')+'　'+Math.floor(progress*100)+'%'
 $('cursor').style.background=strain>.12?'#fb5234':inside?'#148172':'#37485a';meter(tension,zone,span)
 if(progress>=1)reward()
 else if(strain>=1.46){let msg=tension>.5?'拉得太紧啦，记得松手':'鱼线太松啦，记得按住';change('idle');toast(msg)}
 }else if(state==='caught'&&st>1.17)openPanel('reward')
}
$('start').onclick=down
$('action').onpointerdown=e=>{e.preventDefault();$('action').setPointerCapture(e.pointerId);down()}
$('action').onlostpointercapture=upKey;
canvas.onpointerdown=e=>{
 if(state==='bite'||state==='reel'){canvas.setPointerCapture(e.pointerId);down();return}
 if(state!=='idle')return;
 canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dx:0,dy:0};let s=$('stick');s.hidden=false;s.style.left=drag.x+'px';s.style.top=drag.y+'px';s.firstElementChild.style.transform='none'
}
canvas.onpointermove=e=>{if(!drag)return;let x=e.clientX-drag.x,y=e.clientY-drag.y,k=max(32,hypot(x,y));drag.dx=x/k;drag.dy=y/k;$('stick').firstElementChild.style.transform='translate('+32*drag.dx+'px,'+32*drag.dy+'px)'}
canvas.onlostpointercapture=()=>{drag=null;$hide('stick',true);upKey()}
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.code;if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;
 if(k==='Escape'){if(panel)closePanel();else openPanel('gear');return}
 if(panel)return;
 keys[k]=1;if(k==='Space')down();if(state==='idle') {let page={KeyM:'map',KeyB:'bag',KeyF:'book'}[k];if(page)openPanel(page)}
})
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='Space')upKey()})
addEventListener('blur',()=>{keys={};hold=false;drag=null;persist();if(!panel&&state!=='home'&&state!=='caught')openPanel('gear')})
addEventListener('pagehide',persist)

const ranks=['常见','少见','珍稀','史诗','传说'],rankColors=['#627577','#248470','#1c70c0','#9552be','#c1691b'],arts=[]
function fishArt(id){
 if(arts[id])return arts[id]
 const cv=document.createElement('canvas');cv.width=400;cv.height=240;const c=cv.getContext('2d');c.scale(2,2);c.translate(102,60);
 let color=paints[id],s=id%5,round=[3,13,15,18].includes(id),whale=[14,19,24].includes(id),h=round?44:whale?32:[27,34,31,26,29][s],w=round?47:63,ink='#293c50';
 function oval(x,y,a,b,f,r=0,l=0){c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);fill(f,l)}
 function fill(f,l=0){c.fillStyle=f;c.fill();if(l){c.strokeStyle=ink;c.lineWidth=l;c.lineJoin='round';c.stroke()}}
 function path(f,coords,l=0){c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();fill(f,l)}
 if(id===21){for(let i=-2;i<=2;i++)oval(i*15,24,5,26,color,i*.19,2);oval(0,-10,48,36,color,0,3);oval(-16,-26,14,6,'#fffa',-.42);for(let i of [-1,1])oval(i*16,-6,5,7,ink)}
 else {
 c.translate(10,1);
 let fin=[0,1,4,8,9,16,22].includes(id)?'#ff9936':color;
 if(id===24||id===4)path(fin,[-32,-16,-41,-58,9,-19],3)
 else oval(-9,-h*.79,26,13,fin,.19,2.4)
 path(fin,[-w+12,-4,-99,-33,-91,0,-99,32,-w+12,6],3);
 oval(-17,h*.82,18,10,fin,-.29,2.3)
 if(id===19||id===4)path('#ffcc45',[41,-15,87,-35,49,-1],2)
 let g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,color);g.addColorStop(.59,color);g.addColorStop(1,'#fff4c9');oval(0,0,w,h,g,0,3)
 c.save();c.clip();oval(6,h*.95,w,h*.48,'#fff9df');
 if([1,2,7,13,18,22].includes(id))for(let i=0;i<3;i++)oval(14-i*28,-11,8,42,id===7?'#ffe8bf':i%2||id===1?'white':'#22507d',.16);
 if(id===8||id===5||id===17||id===20)path('#ffffffa9',[-60,-7,29,1,-62,4])
 if(s===3||s===4||id===15||id===10||id===12)for(let i=0;i<8;i++)oval(-w*.71+i*8,-h*.37+sin(i*4)*7,3.1,3.1,'#fff7a6');
 c.restore();
 if(id===23){c.beginPath();c.moveTo(11,-23);c.quadraticCurveTo(58,-79,70,-25);c.strokeStyle=ink;c.lineWidth=3;c.stroke();oval(70,-25,9,9,'#ffdd3e',0,2)}
 oval(-11,11,17,8,fin,-.52,2);oval(w*.591,-4,8,9,ink);oval(w*.621,-7,3,3,'white');oval(w*.512,8,7,3,'#ff9b82');
 c.beginPath();c.arc(w-8,1,7,.44,2.62);c.strokeStyle=ink;c.lineWidth=2.4;c.stroke()
 }
 let im=new Image();im.src=cv.toDataURL();arts[id]=im;return im
}
const pic=(id,cls='')=>'<img class="'+cls+'" alt="'+fishnames[id]+'" src="'+fishArt(id).src+'">',rank=id=>'<small style="color:'+rankColors[id%5]+'">'+ranks[id%5]+'</small>',btn=(t,a,alt='',disabled=false)=>'<button data-act="'+a+'" class="mini '+alt+'" '+(disabled?'disabled':'')+'>'+t+'</button>',cash=n=>icon('gold')+' '+n;
function closePanel(){
 if(panel==='reward')change('idle')
 panel='';$('shade').hidden=true;hold=false;last=performance.now();if(state==='charge')change('idle');persist()
}
function openPanel(k,keep=false){
 if(k==='book'&&panel!=='book')bookTab=save.loc;
 panel=k;keys={};drag=null;hold=false;$hide('stick',true);$('shade').hidden=false
 $('title').textContent={reward:'钓到啦！',map:'小岛旅行',book:'鱼类图鉴',bag:'我的鱼篓',shop:'海风小铺',tanki:'小猫水族箱',gear:'猫咪钓鱼日记'}[k]
 let a='',p=$('content'),old=p.scrollTop;
 if(k==='reward'){
 let {fish:f,fresh,best,chest}=award;
 $('title').textContent=fresh?'解锁新鱼种！':best?'刷新长度纪录！':'钓到啦！'
 a=pic(f.id,'bigfish')+'<h2>'+fishnames[f.id]+'　'+rank(f.id)+'</h2><p>'+f.cm+' cm　·　'+cash(f.price)+'</p>'+(chest?'<p>打开沉船宝箱　+'+cash(chest)+'</p>':'')+'<div class="tags">'+btn('放进鱼篓','keep')+btn('出售','sell:'+(save.bag.length-1),'alt')+btn('养进鱼缸','add:'+(save.bag.length-1),'alt',save.tank.length>=10)+'</div>'
 }
 if(k==='gear'){
 a='<p class="sub">累计钓获 '+save.total+' 条　·　图鉴 '+Object.keys(save.book).length+' / 25</p><p>长按蓄力，松开抛竿。鱼漂下沉时点按提竿。</p><p>按住收紧，松开放线，把指针保持在绿色区。</p><p class="sub">'+(touch?'拖动走路，点按右下角钓鱼':'WASD / 方向键走动　·　空格钓鱼　·　Esc 暂停')+'</p><div class="tags">'+btn('音效 '+(save.sound?'开':'关'),'sound','alt')+btn('香饵自动使用 '+(save.auto?'开':'关'),'auto','alt')+btn(document.fullscreenElement?'退出全屏':'全屏','full','alt')+'</div><p style="margin-top:1.5em"><small>进度自动保存在当前浏览器 · 关闭窗口前也会保存</small></p><div class="tags">'+btn(state==='home'?'返回':'继续游戏','close')+(state==='home'?'':btn('回到首页','home','alt'))+'</div>'
 }
 if(k==='map'){
 a='<p class="sub">每处水域都有 5 种鱼，旅行免费</p>'+places.map((name,i)=>'<div class="row" style="background:'+['#ffedc2','#ffdfdf','#e6dcff','#d5f2ff','#d6e2ff'][i]+'">'+pic(i*5+min(i,4))+'<div>'+name+'　<small>'+[0,1,2,3,4].filter(j=>save.book[i*5+j]).length+'/5</small><br><small>'+['椰树沙滩与条纹灯塔','赏樱花，寻一尾锦鲤','夜空下的发光鱼群','浮冰和小企鹅','沉船附近偶尔能钓到宝箱'][i]+'</small></div>'+btn(save.loc===i?'所在岛':'出发','go:'+i,'',save.loc===i)+'</div>').join('')
 }
 if(k==='book'){
 a='<p class="sub">收集进度 '+Object.keys(save.book).length+' / 25　·　记录每种鱼的最大长度</p><div class="tabs">'+places.map((n,i)=>btn(n,'tab:'+i,i===bookTab?'':'alt')).join('')+'</div><div class="grid">'
 for(let id=bookTab*5;id<bookTab*5+5;id++){
 let b=save.book[id];a+='<div class="item"><span style="'+(b?'':'filter:brightness(0);opacity:.24')+'">'+pic(id)+'</span>'+(b?fishnames[id]:'？？？')+rank(id)+'<small>'+(b?b.n+' 条 · '+b.max+' cm':'尚未发现')+'</small></div>'}
 a+='</div><p><small>绿色力度区抛竿或使用香饵，更容易钓到稀有鱼。</small></p>'
 }
 if(k==='bag'||k==='tanki'){
 let tank=k==='tanki',list=tank?save.tank:save.bag;
 a=tank?'<canvas width="1060" height="420" id="tank"></canvas><p>入住 '+list.length+' / 10　'+btn('去鱼篓','bag','alt')+'</p>':'<div>共 '+list.length+' 条　'+btn('全部出售 '+cash(list.reduce((s,f)=>s+f.price,0)),'sellall','alt',!list.length)+'</div>'
 if(!list.length)a+='<p class="sub" style="margin-top:1.5em">'+(tank?'从鱼篓挑一条喜欢的鱼来养吧。':'还没有鱼，去栈桥试试手气吧。')+'</p>'
 a+=list.map((f,i)=>'<div class="row">'+pic(f.id)+'<div>'+fishnames[f.id]+'<br><small>'+f.cm+' cm · '+f.price+' 金币</small></div>'+(tank?btn('放回鱼篓','remove:'+i):btn('养鱼','add:'+i,'',save.tank.length>=10)+btn('卖出','sell:'+i,'alt'))+'</div>').reverse().join('')
 }
 if(k==='shop'){
 a='<p>余额 '+cash(save.cash)+'　·　香饵 × '+save.bait+'</p>'
 function row(ic,t,sub,label,act,off){a+='<div class="row">'+icon(ic)+'<div>'+t+'<br><small>'+sub+'</small></div>'+btn(label,act,'alt',off)+'</div>'}
 row('rod','鱼竿 Lv.'+(save.rod+1),'升级可扩大绿色收线区，加快收线',save.rod===3?'已满级':cash([60,160,350][save.rod]),'upgrade',save.rod===3);
 row('bag','香饵 × 5','缩短等待时间，提升稀有鱼概率',cash(25),'bait')
 ;['码头暖灯','沿岸花箱','海风彩旗'].forEach((t,i)=>row(['sun','shop','map'][i],t,'自动装饰小屋和栈桥',save.decor.includes(i)?'已布置':cash([50,85,135][i]),'deco:'+i,save.decor.includes(i)))
 }
 p.innerHTML=a;p.scrollTop=keep?old:0;if(k==='tanki')tankDraw(performance.now()*.001)
}
function tankDraw(t){
 let c=$('tank').getContext('2d'),g=c.createLinearGradient(0,0,0,420);g.addColorStop(0,'#78e7e1');g.addColorStop(1,'#126898');c.fillStyle=g;c.fillRect(0,0,1060,420);
 for(let i=0;i<64;i++){c.fillStyle='#ffffff66';c.beginPath();c.arc((i*191)%1060,420-((t*(27+i%17)+i*289)%420),2+i%5,0,TAU);c.fill()}
 for(let i=0;i<38;i++){c.fillStyle=i%2?'#20aea0':'#138c83';c.beginPath();c.ellipse(i*31,410,14,48+48*sin(i*37),sin(t+i)*.3,0,TAU);c.fill()}
 for(let i=0;i<36;i++){c.fillStyle=['#e4c795','#ffde9f','#aac4be'][i%3];c.beginPath();c.ellipse(i*32,418,35,20+sin(i*2)*7,0,0,TAU);c.fill()}
 save.tank.forEach((f,i)=>{let a=t*(.36+.045*(i%5))+i*12.3,x=530+419*sin(a),y=78+(i*89)%256+23*sin(t+i),r=125+min(86,f.cm*.56);c.save();c.translate(x,y);c.scale(cos(a)>0?1:-1,1);c.drawImage(fishArt(f.id),-r/2,-r*.3,r,r*.6);c.restore()})
}
$('settings').onclick=()=>openPanel('gear');$('close').onclick=closePanel;
function runAction(act){
 let [k,v]=act.split(':'),i=Number(v);ding()
 if(['book','map','shop','bag','tanki'].includes(k))return openPanel(k)
 if(k==='close'||k==='keep')return closePanel()
 if(k==='home'){closePanel();resetPos();change('home');return}
 if(k==='tab'){bookTab=i;return openPanel('book')}
 if(k==='go'){save.loc=i;resetPos();build();closePanel();change('idle');toast('抵达 '+places[i]);return}
 if(k==='full'){if(!document.fullscreenEnabled)return toast('此浏览器不支持全屏');(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('当前浏览器不支持全屏'));return closePanel()}
 if(k==='sound'||k==='auto')save[k]=!save[k]
 if(k==='sellall'){save.cash+=save.bag.reduce((s,f)=>s+f.price,0);save.bag=[];toast('鱼篓里的鱼已卖出')}
 if(k==='remove')save.bag.push(save.tank.splice(i,1)[0])
 if(k==='sell'||k==='add'){
 let f=save.bag.splice(i,1)[0]
 if(k==='sell'){save.cash+=f.price;toast('卖出 '+fishnames[f.id]+'　+'+f.price+' 金币')}
 else{save.tank.push(f);toast(fishnames[f.id]+' 已入住鱼缸')}
 if(panel==='reward')return closePanel()
 }
 if(['upgrade','bait','deco'].includes(k)){
 let cost=k==='upgrade'?[60,160,350][save.rod]:k==='bait'?25:[50,85,135][i]
 if(save.cash<cost)return toast('还差 '+(cost-save.cash)+' 金币，去鱼篓卖鱼吧')
 save.cash-=cost;if(k==='upgrade')save.rod++;if(k==='bait')save.bait+=5;if(k==='deco'){save.decor.push(i);build()}
 }
 persist();hud(lighting(0));openPanel(panel,true)
}
document.onclick=e=>{let b=e.target.closest('[data-act]');if(b)runAction(b.dataset.act)}

