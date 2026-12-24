'use strict';
const T=THREE,$=s=>document.getElementById(s),icon=(s,c='')=>'<svg class="'+c+'"><use href="#'+s+'"/></svg>',{sin,cos,PI,hypot,abs,sqrt,exp,max,min,atan2}=Math,TAU=PI*2,clamp=(v,a,b)=>min(max(v,a),b),mix=(a,b,t)=>a+(b-a)*t;
function logo(){
 const c=$('logo').getContext('2d');c.lineJoin='round';c.lineCap='round';
 function oval(x,y,w,h,r,fill,line='#fffef2',lw=12){c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fillStyle=fill;c.strokeStyle=line;c.lineWidth=lw;c.stroke();c.fill()}
 function star(x,y,r){c.beginPath();for(let i=0;i<8;i++){let a=i*PI/4,s=i%2?r*.38:r;c.lineTo(x+cos(a)*s*.79,y+sin(a)*s)}c.closePath();c.strokeStyle='#fff';c.lineWidth=13;c.stroke();c.fillStyle='#ffcb31';c.fill()}
 function line(x,y,x2,y2,co,l){c.strokeStyle=co;c.lineWidth=l;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 oval(589,103,71,33,.5,'#86d746');oval(704,85,81,40,-.63,'#b1e546');line(645,142,711,85,'#68b644',11)
 star(1120,95,45);star(266,133,34);star(1313,397,25);
 for(let i of [-1,1]){let a=718+i*628;oval(a,287,55,27,-i*.68,'#57e2ed');oval(a-i*39,201,31,18,-i*1.13,'#85f6f1');oval(a,380,31,17,i*.02,'#32c5ef')}
 const draw=(off,l,col)=>Array.from('小鸭归队').forEach((s,i)=>{
 c.save();c.translate(302+277*i,310+[-1,-26,-29,-9][i]+off);c.rotate([-.14,.023,-.077,.102][i]);c.font='700 265px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';
 let g=c.createLinearGradient(0,-80,0,127);g.addColorStop(0,i<2?'#fffef1':'#fff383');g.addColorStop(1,i<2?'#ffefc0':'#ffb52c');
 c.fillStyle=c.strokeStyle=col||g;c.lineWidth=l;c.strokeText(s,0,0);c.fillText(s,0,0);c.restore()})
 draw(23,96,'#fffef2');draw(0,96,'#fffef2');draw(23,72,'#124e54');draw(0,72,'#176269');draw(9,6,'#d88334');draw(0,3);
 c.translate(720,528);c.rotate(-.015);c.fillStyle='#176269';c.beginPath();c.roundRect(-355,-49,710,98,49);c.fill();c.strokeStyle='#fffef2';c.lineWidth=10;c.stroke();
 c.textAlign='center';c.fillStyle='#fffde7';c.font='1000 43px "Arial Rounded MT Bold",Arial';c.letterSpacing='6px';c.fillText('DUCKLING PARADE',2,17);for(let i of [-1,1])oval(i*308,0,9,9,0,'#ffcd38','#ffcd38',1)
}
logo();
const canvas=$('sea'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,135),V=T.Vector3,vec=(x=0,y=0,z=0)=>new V(x,y,z);
let level=0,mode='menu',seed=2,time=0,elapsed=0,last=0,W,H,touch=matchMedia('(pointer:coarse)').matches;
function rnd(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(a,b,seed/4294967296)}
const pick=a=>a[Math.floor(rnd(0,a.length))];
const stages=[
 {name:'晴空浅湾',r:17,sky:['#fffddc','#82e5ff','#38aeed'],water:['#1bbbd4','#68ecdb'],sun:0xfff1ce,light:2.04,fog:0xc1f6fa,grass:[0x91db4c,0xb5e858,0x82d354],trees:[0x41bc76,0x76d653,0x32b979,0xc3e84b],start:[0,6],babies:[[3.4,2],[-9.2,1],[9,-6]],stars:[[-5,8],[10,4],[-6,-8]],land:[[-4,-2,2.25],[5.8,-3,1.85],[-9,6,1.7],[6.5,9.8,2.15]],swirls:[]},
 {name:'蜜桃落日',r:20,sky:['#fff0b1','#ffb398','#c88ad8'],water:['#638ecb','#ffbda1'],sun:0xffd399,light:2.45,fog:0xffd7bc,grass:[0xe4c657,0xf1ba66,0xf3db67],trees:[0xff9375,0xffaf51,0xf47478,0xffca53],start:[-3,9],babies:[[-12,7],[-9,-10],[3,-4],[14,2],[6,13]],stars:[[-2,-11],[11,-9],[-12,-2]],land:[[-7,4,2.35],[-6,-5,2.8],[1,2,1.65],[5,-10,2.5],[9,5,2.7],[11,-4,1.7],[-1,14,1.3]],swirls:[[4,7],[-12,-5],[8,-2]]},
 {name:'星萤月湖',r:22,sky:['#ffc4db','#848ae3','#374d99'],water:['#305297','#39b5c0'],sun:0xb1d6ff,light:2.15,fog:0x8d93dc,grass:[0x47af9d,0x438f9d,0x62b9a9],trees:[0x976fcc,0x388baf,0x6474cc,0xcb81b7],start:[0,11],babies:[[-6,15],[-16,5],[-13,-9],[3,-9],[15,-11],[16,5],[0,0]],stars:[[-9,-15],[9,14],[8,-3]],land:[[-7,8,2.8],[6,7,2.45],[11,-7,2.25],[1,-4.5,2.3],[-7,-6,2.3],[7,-14,1.7],[-11,0,2.1],[13,10,1.8],[-3,-13,1.7]],swirls:[[0,5],[-10,12],[11,1],[-6,-10],[6,-7],[-15,-4]]}
];
const hemi=new T.HemisphereLight(0xfffefa,0xffe0d1,1.93),sun=new T.DirectionalLight(0xfff2d3,2.1),rim=new T.DirectionalLight(0xd4ffff,.66);
sun.position.set(-7,11,6);rim.position.set(3,5,-8);scene.add(hemi,sun,rim);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.5,far:95});sun.shadow.camera.updateProjectionMatrix();sun.position.multiplyScalar(3);sun.shadow.bias=-.00044;sun.shadow.normalBias=.036;scene.add(sun.target);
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
const sky=new T.Mesh(new T.SphereGeometry(105,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()}},vertexShader:'varying float v;void main(){v=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying float v;uniform vec3 a,b,c;void main(){gl_FragColor=vec4(mix(mix(a,b,smoothstep(-.09,.12,v)),c,smoothstep(.1,.36,v)),1.);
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
vec3 col=mix(a,b,clamp(k,.0,1.));
vec2 uv=clip.xy/clip.w*.5+.5;uv.y+=f*.009+h*.002;uv.x+=.005*h;
vec3 refl=texture2D(reflectTex,uv).rgb;
col=mix(col,refl,.14+menu*.13+f*.035);
col+=vec3(.4,.8,.8)*(.06*smoothstep(1.25,1.92,h)+.32*smoothstep(1.93,2.,h)*smoothstep(.28,.9,f));
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`}));
water.rotation.x=-PI/2;scene.add(water);
function bloom(p,x,y,z,r,col=0xfffaff,n=5){
 for(let i=0;i<n;i++){let a=i*TAU/n;ball(p,col,x+r*cos(a)*.59,y,z+r*sin(a)*.59,.53*r,.32*r,.43*r,8).rotation.y=-a}
 ball(p,0xffbe24,x,y+.19*r,z,.43*r,.36*r,.43*r,10)
}
const hats=['荷叶帽','草莓帽','水手帽','星星王冠'];
let outfit=0;
function dress(h){
 if(outfit===1){
 ball(h,0xf43c39,0,.13,0,.625,.38,.622,28);
 for(let i=0;i<12;i++){
 let a=TAU*i/12,d=i%2?.56:.609;
 ball(h,0xffecac,d*sin(a),.16+.125*(i%2),d*cos(a),.025,.048,.025);
 }
 for(let i=0;i<6;i++){let g=group(h);g.rotation.y=i*TAU/6;ball(g,0x67c439,0,.455,.193,.115,.055,.264).rotation.x=.3}
 cyl(h,0x408e31,0,.56,0,.049,.24).rotation.z=-.25
 }else if(outfit===2){
 ball(h,0x214da4,0,.045,.225,.565,.063,.587,28);cyl(h,0x2866b5,0,.116,0,.489,.21,1,28);
 ball(h,0xfffaff,0,.289,0,.654,.247,.66,28);ball(h,0xf14431,0,.568,0,.123);ball(h,0xffbb31,0,.19,.576,.107,.108,.034)
 }else{
 cyl(h,0xe99415,0,.096,0,.449,.177,1.12,32);cyl(h,0xffc41f,0,.196,0,.483,.15,1.04,32);
 for(let i=0;i<7;i++){
 let g=group(h);g.rotation.y=i*TAU/7;
 let v=mesh(g,geom('prong',()=>new T.ConeGeometry(.228,.416,4)),0xffc42c,0,.378,.465,1,1,.33);v.rotation.x=.242;
 ball(g,0xffdb57,0,.582,.525,.071);ball(g,i?0x58b9eb:0xff4638,0,.229,.507,.09,.111,.044)
 }
 }
}
function duck(parent,baby=false){
 const o=group(parent),body=group(o),head=group(body,0,1.32,.22),face=group(head),feather=baby?0xffd233:0xfff9e3,white=0xfffef7;
 let n=baby?20:36;
 ball(body,feather,0,.43,-.1,.83,.67,1.03,n);
 ball(body,feather,0,.56,-.85,.45,.29,.53,n).rotation.x=.52;
 for(let i of [-1,1]){
 let wing=ball(body,baby?0xffe966:white,i*.737,.48,-.14,.228,.365,.638,n);wing.rotation.x=.28;wing.rotation.z=-i*.23;
 }
 ball(face,feather,0,0,0,.906,.834,.866,n);
 const eyes=[];
 for(let i of [-1,1]){
 let e=group(head,i*.394,.025,.781);e.rotation.y=i*.43;
 ball(e,0x412720,0,0,0,.086,.113,.061,18);ball(e,white,-.022,.041,.05,.027,.028,.016);eyes.push(e)
 let cheek=ball(face,0xff9681,i*.557,-.133,.655,.134,.069,.035,18);cheek.rotation.y=i*.73;cheek.rotation.x=.14;
 }
 ball(face,0xe76a1e,0,-.139,.923,.226,.076,.174,n);ball(face,0xff9b22,0,-.067,.925,.257,.106,.213,n)
 if(!baby){
 let scarf=mesh(body,geom('scarf',()=>new T.TorusGeometry(.66,.123,12,42)),0xf45539,0,.801,.146,1,1.08,.86);scarf.rotation.x=1.47;
 ball(body,0xd8382b,-.65,.822,.35,.175,.157,.17);
 for(let i=0;i<2;i++)ball(body,0xfe5337,-.83,.735+i*.11,.15-i*.11,.16,.107,.41).rotation.y=.91-i*.35;
 const hat=group(face,.114,.753,.02);hat.rotation.z=-.16;hat.rotation.x=.05;
 if(outfit)dress(hat);else{ball(hat,0x118b59,0,0,0,.747,.115,.71,n);
 ball(hat,0x46c578,0,.065,0,.745,.124,.714,n);
 ball(hat,0x57cd70,0,.159,0,.49,.193,.51,n);
 cyl(hat,0x3ea653,0,.41,0,.036,.27).rotation.z=-.06;
 for(let i of [-1,1])ball(hat,i==1?0x81d839:0xb6eb4d,i*.161,.579,0,.228,.081,.122,18).rotation.z=i*.52;
 let fl=group(hat,.435,.196,.475);fl.rotation.x=1.02;fl.rotation.z=-.36;bloom(fl,0,0,0,.224,0xfffdf8,6)}
 }else{
 ball(face,0xffc21c,0,.782,-.05,.128,.265,.131).rotation.x=-.86;ball(face,0xffd538,-.13,.771,.06,.136,.214,.122).rotation.z=.67;
 }
 batch(face);
 return {o,body,head,eyes,phase:rnd(0,6),bounce:0};
}
function bob(d,dt,swim=0){
 let u=time*3+d.phase;d.bounce=max(0,d.bounce-dt*2.2);
 d.body.position.y=sin(u)*.043+sin(PI*d.bounce)*.6;d.body.rotation.z=sin(u*.74)*.035+swim*.08*sin(time*12);
 d.head.rotation.y=sin(u*.56)*.102;d.head.rotation.x=-.075-.06*sin(u*.7);
 for(let e of d.eyes)e.scale.y=(time+d.phase)%3.73<.12?.08:1
}
let S,zone,hero,babies=[],stars=[],ripples=[],bits=[],flies=[],decor=[],whirls=[],home,boat,starGeo;
const stone=[0x91a6a7,0xb3bdaf,0xadc7c7],wood=0x995133;
function tree(p,x,y,z,s){
 let g=group(p,x,y,z);g.scale.setScalar(s);shadow(g,0,0,1.12,.83,padShade,.03);
 cyl(g,wood,0,.72,0,.19,1.54,.68);
 let c=pick(S.trees);ball(g,c,0,1.92,0,.928,1.26,.91,14);
 for(let i of [-1,1])ball(g,c,i*.47,1.68,rnd(-.29,.23),.594,.743,.58);
 ball(g,c,-.155,2.48,-.09,.628,.872,.628);
 for(let i=0;i<4;i++){let a=rnd(0,TAU);ball(g,level===2?shine:pick([0xff7c45,0xffca2c]),.827*cos(a),rnd(1.75,2.35),.826*sin(a),.111)}
}
function reeds(p,x,z,s){
 let g=group(p,x,.04,z);g.scale.setScalar(s);
 for(let i=0;i<7;i++){let a=i*2.4,h=rnd(.25,.56);let b=group(g,.134*sin(a),0,.134*cos(a));b.rotation.y=a;b.rotation.x=rnd(.25,.91);ball(b,pick([0x50b84b,0x97ce3a,0x74c634]),0,h*.79,0,.107,h,.058,8)}
 for(let i=0;i<2;i++){let q=group(g,i*.193,0,0);q.rotation.z=rnd(-.34,.1);let y=rnd(.86,1.38);cyl(q,0x68a02f,0,y*.5,0,.022,y);ball(q,0xb85c31,0,y,0,.08,.247,.08)}
}
function island(x,z,r,type='tree'){
 let g=group(land,x,0,z);
 shadow(g,0,0,r*1.73,1);ring(g,foam,0,.031,0,r*1.065,.019);
 ball(g,0xeab572,0,-.24,0,r,.68,r,24);ball(g,pick(S.grass),0,.16,0,r*.943,.474,r*.943,24);
 if(type==='tree'){tree(g,0,.607,-r*.13,rnd(.77,1.08));if(r>2)tree(g,-.465*r,.52,.1,.635)}
 for(let i=0;i<r*3.5;i++){
 let a=rnd(0,TAU),s=rnd(.18,.438);let xx=sin(a),zz=cos(a);
 ball(g,pick(S.trees),xx*r*.75,.38,zz*r*.75,s*1.36,s,s,10);
 if(i%3===0)ball(g,pick(stone),xx*r*.96,.09,zz*r*.96,s,.78*s,s,9);
 if(i%4===0&&type!='house')reeds(g,xx*r*1.05,zz*r*1.05,.68)
 }
 for(let i=0;i<12;i++){let a=rnd(0,TAU),u=rnd(.48,.83);bloom(g,sin(a)*u*r,.19+.49*sqrt(1-u*u),cos(a)*u*r,rnd(.083,.159),pick([0xfff9df,0xff7797,0xffbb26]))}
 return g
}
function cottage(){
 let g=island(mode==='menu'?3.8:0,-S.r-1,4.4,'house');tree(g,-2.4,.42,1,1.32);tree(g,2.38,.45,-.22,1.7);
 let h=group(g,0,.61,1);box(h,0xffdf9f,0,1.09,0,3,2.19,2.5);
 for(let k of [-1,1]){
 let roof=group(h,0,3.51,0);roof.rotation.z=k*.68;
 box(roof,0xb5402a,-k*1.16,0,0,2.44,.28,3.38);
 for(let i=0;i<10;i++){let z=-1.56+i*.35;box(roof,i%2?0xff6540:0xff7944,-k*1.16,.166,z,2.52,.185,.337);ball(roof,0xfd5c34,-k*2.42,.13,z,.165,.15,.169)}
 for(let i=0;i<2;i++)box(h,wood,k*1.43,1.07,i?1.21:-1.21,.18,2.22,.18);
 box(h,wood,k*1.021,1,1.27,.64,.8,.114);box(h,shine,k*1.021,1,1.34,.505,.65,.062);box(h,wood,k*1.021,1,1.384,.045,.68,.062);
 }
 for(let i=0;i<13;i++)box(h,0xffdf9f,0,2.19+i*.091,0,3.04-i*.225,.102,2.5);
 box(h,0x208775,0,.695,1.33,.91,1.39,.14);ball(h,0x238c7d,0,1.392,1.33,.46,.45,.07);
 ball(h,0xffca41,.283,.708,1.45,.082);
 ball(h,wood,0,2.45,1.331,.36,.36,.055);ball(h,shine,0,2.45,1.374,.28,.28,.049);
 cyl(h,wood,1.05,3,-.55,.23,1.84);cyl(h,0xffb774,1.05,3.9,-.55,.32,.234);
 for(let i=0;i<9;i++){box(g,i%2?0xd78544:0xf5a759,0,.46-i*.019,2.47+i*.418,2.52,.265,.404)}
 for(let k of [-1,1])for(let i of [3,4.51,5.96]){
 cyl(g,wood,k*1.12,.44,i,.134,1.19);cyl(g,0xffc580,k*1.12,1.043,i,.144,.077);
 if(i===5.96){cyl(g,0xe24330,k*1.12,.76,i,.143,.148);ball(g,shine,k*1.12,1.186,i,.17)}
 }
 let flag=group(g,1.38,.37,4.22);cyl(flag,wood,0,1.3,0,.047,2.6);box(flag,0xff5541,.41,2.28,0,.82,.56,.043);bloomFlag(flag);
}
function bloomFlag(flag){ball(flag,0xfff8c3,.41,2.29,.032,.166,.166,.021)}
function lily(x,z,s,flower=false){
 let p=group(plants,x,.049,z);p.rotation.y=rnd(0,TAU);p.scale.setScalar(s);
 shadow(p,0,0,1.4,1,padShade,-.031);
 mesh(p,geom('lily',()=>new T.CylinderGeometry(1,.97,.075,26,1,false,.155,5.94)),pick(level===2?[0x288f83,0x3fafa7]:[0x52c451,0x8dd93d,0x5ac865,0x38b974]),0,0,0)
 for(let i=1;i<7;i++){let a=i*.89;ball(p,0x9cdf66,.61*sin(a),.038,.61*cos(a),.016,.006,.302,6).rotation.y=a}
 if(flower){
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){let a=i*TAU/7+j*.45,g=group(p);g.rotation.y=a;ball(g,j?0xffbdd5:0xff6ea3,0,.19+j*.115,.285-j*.084,.157,.127,.326,12).rotation.x=-.56-j*.48}
 ball(p,0xffc32b,0,.474,0,.154,.133,.154)}
}
function makeStar(){
 let shape=new T.Shape();for(let i=0;i<10;i++){let a=PI*.5+i*PI/5,r=i%2?.26:.51;shape[i?'lineTo':'moveTo'](cos(a)*r,sin(a)*r)}
 shape.closePath();starGeo=new T.ExtrudeGeometry(shape,{depth:.1,bevelSegments:3,bevelSize:.079,bevelThickness:.084});starGeo.center()
}
makeStar()
function setup(idx,isMenu){
 level=idx;S=stages[idx];seed=383+idx;[land,plants,actors,fx].forEach(clear);babies=[];stars=[];ripples=[];bits=[];flies=[];whirls=[];decor=[];$('markers').replaceChildren();$('markers').hidden=false;
 scene.fog=new T.FogExp2(S.fog,isMenu?.024:.012);
 sun.color.set(S.sun);sun.intensity=S.light;hemi.color.set([0xffffff,0xfff2f4,0xccc7ff][idx]);hemi.intensity=idx===2?1.45:1.96;hemi.groundColor.set(idx===2?0xdfa1df:0xffdfda);
 ['a','b','c'].forEach((k,i)=>sky.material.uniforms[k].value.set(S.sky[i]));
 uniforms.a.value.set(S.water[0]);uniforms.b.value.set(S.water[1]);uniforms.menu.value=isMenu?1:0;
 const R=S.r;
 if(isMenu){
 for(let i=0;i<14;i++){
 let g=group(land,rnd(-32,32),rnd(4,8),rnd(-52,-37));for(let k=0;k<5;k++)ball(g,idx===2?0xe0c6f8:0xfffdf5,k*1.72,0,0,2.74,rnd(.8,2.34),2.14);
 }
 if(idx)ball(land,shine,5.8,6.73,-43,2.29,2.29,2.29,30)
 }
 for(let i=0;i<54;i++){
 let a=i*TAU/54,r=R+rnd(2.85,4.88),x=cos(a)*r,z=sin(a)*r;
 let g=group(land,x,0,z);ball(g,pick(S.grass),0,.04,0,4.16,rnd(.77,1.52),3.68);
 if(!isMenu||z<0){tree(g,0,.72,0,rnd(.75,1.58));ball(g,pick(S.trees),cos(a)*6,0,sin(a)*6,6,rnd(2.4,6.7),5)}
 let b=group(g);b.rotation.y=-a;
 if(z<0&&abs(x)<4)continue;
 for(let j=-1;j<=1;j++){let s=rnd(.46,1.12);ball(b,pick(stone),R-r+.18,rnd(-.21,.13),j*.95,s,s*.91,s,10)}
 if(i%2===0)reeds(b,R-r-.61,.3,.88);
 }
 cottage();
 if(!isMenu){
 for(let [x,z,r] of S.land)island(x,z,r);
 for(let i=0;i<36;i++){let a=rnd(0,TAU),r=rnd(4,R-.72),x=r*cos(a),z=r*sin(a);if(S.land.some(([u,v,w])=>hypot(x-u,z-v)<w+1)||abs(x)<2.5&&z<0)continue;
 if([S.start,...S.babies,...S.stars].some(([u,v])=>hypot(x-u,z-v)<1.62))continue;
 lily(x,z,rnd(.42,.74),i%3===0);lily(x+.82,z+.4,.31)}
 for(let [x,z] of S.swirls){let g=group(actors,x,.06,z);whirls.push(g);shadow(g,0,0,2.15,1,padShade,-.02);
 for(let i=0;i<42;i++){let a=i*.28,r=.45+i*.032;ball(g,foam,r*cos(a),.015,r*sin(a),.056,.022,.145).rotation.y=-a}}
 }else{
 for(let i=0;i<14;i++){let a=rnd(-15,7);lily(a,rnd(-10,-6),rnd(.32,.7),i%3===1)}
 island(-12,-8,2.75);island(6,-8,2.48);
 }
 for(let i=0;i<200;i++){let a=rnd(0,TAU),r=rnd(1,R);ball(plants,foam,r*cos(a),.02,r*sin(a),rnd(.05,.235),.005,rnd(.01,.042),6)}
 batch(land);
 hero=duck(actors);hero.o.position.set(isMenu?-4.11:S.start[0],0,isMenu?0:S.start[1]);hero.o.rotation.y=isMenu?-.53:PI;hero.o.scale.setScalar(isMenu?1:.747);
 function wake(o,r){let g=group(fx);shadow(g,0,0,r*1.22,.86);ring(g,foam,0,.036,0,r,.032);o.wake=g}
 wake(hero,isMenu?1.11:.78);
 (isMenu?[[-5.84,.75],[-2.79,.93],[-.74,-2.77]]:S.babies).forEach(([x,z],i)=>{
 let d=duck(actors,true);babies.push(d);d.o.position.set(x,0,z);d.o.scale.setScalar(isMenu?.495:.45);d.o.rotation.y=isMenu?[-.16,-.91,-.65][i]:rnd(-1,1);wake(d,.52);
 d.rest=d.o.rotation.y;d.base=d.o.position.clone();if(!isMenu)d.pin=marker('pin')
 });
 if(isMenu){
 lily(-3.42,2.6,.65,true);lily(-4.42,2.92,.39);lily(-.28,1.78,.75);lily(-8.91,2.56,.75,true);lily(-7.82,2.73,.48);lily(-.57,-.44,.53,true);lily(-7.31,-.12,.53);lily(-5.47,-2.55,.42,true);
 reeds(plants,-1.41,2.45,1.1);reeds(plants,-9.94,2.62,1.36)
 }else{
 for(let [x,z] of S.stars){let g=group(actors,x,.77,z);mesh(g,starGeo,0xffbf12,0,0,0);g.rotation.x=-.67;stars.push(g);g.glow=shadow(fx,x,z,1,.93,halo,.035)}
 }
 batch(plants);
 for(let i=0;i<(isMenu?28:70);i++){const f=group(fx,rnd(-R,R),rnd(.25,2.5),rnd(-R,3));ball(f,shine,0,0,0,.051);let s=new T.Sprite(speck);s.scale.setScalar(.5);f.add(s);flies.push(f)}
 home=vec(0,0,-R+6.8);if(!isMenu){boat=marker('home');boat.hidden=true;zone=group(fx,home.x,0,home.z);zone.visible=false;ring(zone,shine,0,.063,0,1.88,.047);ring(zone,foam,0,.06,0,1.63,.021);shadow(zone,0,0,2.1,1,halo,.049)}
 world.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.receiveShadow=true;o.castShadow=true}});resize();positionCamera(1,true)
}
function marker(id){let d=document.createElement('div');d.className='marker';d.innerHTML=icon(id);$('markers').append(d);return d}

let keys={},drag=null,playerV=vec(),trail=[],line=[],got=0,cool=0,boost=0,aim=vec(),popTime=0,foot=0,frame=0,enabled=true;
const load=(k,f)=>{try{return JSON.parse(localStorage.getItem('pond-v1-'+k))??f}catch{return f}},save=(k,v)=>{try{localStorage.setItem('pond-v1-'+k,JSON.stringify(v))}catch{}};
outfit=clamp(Number(load('outfit',0))||0,0,3);const sfx=[new Audio('data:audio/wav;base64,@pop'),new Audio('data:audio/wav;base64,@duck')];
function sound(i=0,gain=.5){if(!enabled)return;const a=sfx[i];a.volume=gain;a.currentTime=0;a.play().catch(()=>{})}
function resize(){
 W=innerWidth;H=innerHeight;cam.aspect=W/H;cam.fov=mode==='menu'?36:46;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,1.6,1650/max(W,H)));renderer.setSize(W,H,false);let w=min(640,W*.46);rt.setSize(Math.floor(w),Math.floor(w*H/W))
}
function positionCamera(dt,init){
 let a=W/H,p=hero.o.position;
 if(mode==='menu'){
 let port=a<=1,dist=port?max(9.2,6.84/a):max(8.46,13.14/a),x=p.x-(port?0:min(a,2.1)*.113*dist),y=port?1.35+.111*dist:1.54;
 cam.position.set(x,port?4.7:2.98,dist);cam.lookAt(x,y,0);
 }else{
 let height=12.4*clamp(1.19/a,1,1.44),z=p.z-1.04;
 const k=init?1:1-exp(-dt*6.2);
 cam.position.lerp(vec(p.x+playerV.x*.19,height,z+height*.697+playerV.z*.15),k);cam.lookAt(cam.position.x,0,cam.position.z-height*.697)
 }
 cam.updateMatrixWorld();sky.position.copy(cam.position)
}
function showMenu(l){
 mode='menu';resetInput();$('stylePicker').hidden=false;$('stylePicker').innerHTML=icon('hat'+outfit)+' 换装';$('menu').hidden=false;$('dialog').hidden=$('game').hidden=$('guide').hidden=$('stop').hidden=true;
 $('screen').hidden=false;setup((l+3)%3,true);
 $('stageName').innerHTML='<b>0'+(level+1)+'</b>'+S.name+(load('result'+level,null)?' ✓':'')
}
function resetInput(){keys={};drag=null;$('stick').hidden=true}
function frameDraw(now){
 requestAnimationFrame(frameDraw);if(now-last<12)return;let dt=min((now-last)/1000,.07);last=now;if(mode==='pause'&&!redraw)return;redraw=false;
 time+=dt;frame++;uniforms.u.value=time;
 if(mode==='play')playStep(dt);
 if(mode==='menu'){
 hero.o.rotation.y=-.52+.125*sin(time*1.1);
 babies.forEach((d,i)=>{let port=W<=H;d.o.visible=d.wake.visible=!port||i<2;
 d.o.position.x=(port?hero.o.position.x+(i===0?-1.36:1.36):d.base.x)+.076*sin(time*.73+i);
 d.o.position.z=(port?.52:d.base.z)+.113*sin(time*1.1+i);d.o.rotation.y=d.rest+.17*cos(time*.81+i)})
 }
 positionCamera(dt,false);
 for(let d of [hero,...babies]){
 bob(d,dt,mode==='play'&&(d===hero||d.found)?min(playerV.length()/5,1):0);d.wake.position.copy(d.o.position);d.wake.scale.setScalar(1+.052*sin(d.phase+time*3.1))
 }
 stars.forEach((s,i)=>{s.position.y=.85+sin(time*3+i)*.15;s.rotation.y=sin(time*2+i)*.66;s.rotation.z=cos(time*1.8+i)*.16})
 whirls.forEach(g=>g.rotation.y=time*1.7)
 flies.forEach((f,i)=>{f.position.y+=dt*.24*sin(time+i);f.position.x+=dt*.37*cos(.73*time+i);f.scale.setScalar((.56+.44*sin(time*2.2+i))*(level===2?1.65:.68))})
 if(mode==='play'||mode==='win')updateFx(dt)
 if(mode==='play')guidance();
 if(redraw||frame%2||frame<4||mode==='play'&&frame%3===0){
 renderer.shadowMap.enabled=false;water.visible=fx.visible=false;world.scale.y=-1;renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);world.scale.y=1;water.visible=fx.visible=true;renderer.shadowMap.enabled=true
 }
 renderer.render(scene,cam)
}
let redraw=true;
addEventListener('resize',()=>{world.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.receiveShadow=true;o.castShadow=true}});resize();positionCamera(1,true);redraw=true});
enabled=load('sound',true);$('sound').innerHTML=icon(enabled?'speaker':'mute')
showMenu(0);requestAnimationFrame(frameDraw);

function start(){
 mode='play';resetInput();$('stylePicker').hidden=true;$('wardrobe').hidden=true;$('summary').hidden=false;$('menu').hidden=$('dialog').hidden=$('screen').hidden=$('toast').hidden=true;$('game').hidden=$('stop').hidden=false;
 playerV.set(0,0,0);line=[];got=elapsed=boost=cool=popTime=foot=0;setup(level,false);trail=[];for(let i=0;i<130;i++)trail.push(hero.o.position.clone().add(vec(0,0,i*.102)))
 $('hint').innerHTML=touch?'拖动水面游动　·　轻触冲刺':'<span><kbd>W A S D</kbd> / <kbd>↑ ← ↓ →</kbd> 游动</span><span>按住鼠标引路</span><span><kbd>空格</kbd> 冲刺</span>';
 $('hint').style.opacity=1;hud();sound(1,.32);hero.bounce=1;
}
function hud(){
 $('count').textContent=line.length+' / '+babies.length;
 $('stars').innerHTML=starDisplay(got);
 $('goal').textContent=complete()?'带队回到小屋码头':level?'靠近鸭宝宝，避开漩涡':'靠近鸭宝宝，让它们跟上你';
 if(complete()){boat.hidden=false;zone.visible=true}
}
function starDisplay(n){return [0,1,2].map(i=>icon('star',i>=n?'empty':'')).join('')}
function complete(){return line.length===babies.length}
function toast(s){$('toast').textContent=s;$('toast').hidden=false;popTime=2.2}
function pulse(p,big=false){
 let o=ring(fx,foam,p.x,.057,p.z,.7,big?.045:.021);
 ripples.push({o,t:0,big})
}
function burst(p,n,colors){
 for(let j=0;j<n;j++){
 let a=rnd(0,TAU),b=rnd(.64,2.87),v=vec(cos(a)*b,rnd(2,5),sin(a)*b),o=ball(fx,pick(colors),p.x,p.y+.53,p.z,.095,.12,.088,7);
 bits.push({o,v,t:0})
 }
}
function updateFx(dt){
 for(let i=ripples.length-1;i>=0;i--){
 let w=ripples[i];w.t+=dt*(w.big?1.32:1.73);
 if(w.t>1){fx.remove(w.o);ripples.splice(i,1);continue}
 let r=(.53+w.t*(w.big?3.6:.56));w.o.scale.set(r,r,1);w.o.position.y=.047-.06*w.t*w.t;
 }
 for(let i=bits.length-1;i>=0;i--){
 let b=bits[i];b.t+=dt;b.v.y-=10.8*dt;b.o.position.addScaledVector(b.v,dt);b.o.rotation.x+=dt*6;
 if(b.o.position.y<0){fx.remove(b.o);bits.splice(i,1)}
 }
}
function dash(){
 if(cool>0||mode!=='play')return;let input=moveAxis();if(input.length()>.1)aim.copy(input).normalize();
 boost=.32;cool=2.25;hero.bounce=1;sound(1,.34);pulse(hero.o.position,true);
 if(aim.length()<.1)aim.set(sin(hero.o.rotation.y),0,cos(hero.o.rotation.y));
}
function moveAxis(){
 let a=vec(+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),0,+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0));
 if(a.lengthSq()>.1)return a.normalize();
 if(!drag)return a;
 if(drag.touch){
 let dx=drag.x-drag.ox,dz=drag.y-drag.oy,l=hypot(dx,dz);if(l<7)return a;
 return a.set(dx,0,dz).normalize().multiplyScalar(min(1,l/34))
 }
 let hit=vec(drag.x*2/W-1,1-drag.y*2/H,.4).unproject(cam).sub(cam.position);
 hit.multiplyScalar(-cam.position.y/hit.y).add(cam.position).sub(hero.o.position);hit.y=0;
 if(hit.length()<.22)return a;
 return hit.multiplyScalar(1/max(hit.length(),1.4))
}
function keepOut(p,x,z,r){
 let a=p.x-x,b=p.z-z,d=hypot(a,b);
 if(d<r){p.x=x+(d?a/d:1)*r;p.z=z+(d?b/d:0)*r}
}
function playStep(dt){
 elapsed+=dt;popTime-=dt;if(popTime<=0)$('toast').hidden=true;
 if(elapsed>7)$('hint').style.opacity=0;
 cool=max(0,cool-dt);boost=max(0,boost-dt);
 $('dash').style.setProperty('--p',100*(1-cool/2.25)+'%');
 let mov=moveAxis(),p=hero.o.position,old=p.clone();
 if(mov.length()>.1)aim.copy(mov).normalize();
 let target=boost?aim.clone().multiplyScalar(14.3):mov.multiplyScalar(5.2);
 for(let g of whirls){
 let q=p.clone().sub(g.position);q.y=0;let f=q.length();
 if(!boost&&f<2.08){target.multiplyScalar(.62);target.add(vec(q.z,0,-q.x).normalize().multiplyScalar(min(1.78,(2.08-f)*2.6)))}
 }
 playerV.lerp(target,1-exp(-dt*(boost?24:10)));
 p.addScaledVector(playerV,dt);
 if(p.length()>S.r-1.22)p.setLength(S.r-1.22);
 for(let [x,z,r] of S.land)keepOut(p,x,z,r+.52)
 keepOut(p,0,-S.r-1,4.9);
 if(p.z<-S.r+5.68&&abs(p.x)<1.77){
 if(old.z>=-S.r+5.68)p.z=-S.r+5.68;else p.x=Math.sign(old.x||1)*1.77
 }
 if(playerV.length()>.3){
 let a=atan2(playerV.x,playerV.z)-hero.o.rotation.y;hero.o.rotation.y+=atan2(sin(a),cos(a))*(1-exp(-dt*12));
 }
 foot+=old.distanceTo(p);
 if(foot>.49){pulse(old);foot=0}
 let dist=p.distanceTo(trail[0]);
 while(dist>.102){trail.unshift(trail[0].clone().lerp(p,.102/dist));trail.pop();dist-=.102}
 for(let d of babies){
 if(d.found)continue;
 d.o.rotation.y=d.rest+sin(time*.83+d.phase)*.43;d.o.position.z=d.base.z+.165*sin(time*1.6+d.phase);
 if(d.o.position.distanceTo(p)<1.53){
 d.found=true;d.bounce=1;line.push(d);d.pin.hidden=true;hud();sound(1,.48);burst(d.o.position,12,[0xfffce7,0xffbb30,0xff8973]);pulse(d.o.position,true);
 toast(complete()?'全员到齐！去码头集合吧':'跟上啦！  '+line.length+' / '+babies.length);
 }
 }
 line.forEach((d,i)=>{
 let pos=d.o.position,goal=trail[13+10*i],a=goal.clone().sub(pos);
 if(a.length()>.055){let e=atan2(a.x,a.z)-d.o.rotation.y;d.o.rotation.y+=atan2(sin(e),cos(e))*(1-exp(-dt*9));pos.lerp(goal,1-exp(-dt*7.9))}
 });
 for(let g of stars){
 if(g.visible&&hypot(g.position.x-p.x,g.position.z-p.z)<1.22){g.visible=false;g.glow.visible=false;got++;hud();sound(0,.54);burst(g.position,14,[0xffb727,0xffdf42,0xfffee0]);toast(got===3?'三颗星星都找到啦！':'星星  +1')}
 }
 if(complete()&&p.distanceTo(home)<1.89)finish()
}
function project(p){
 const q=p.clone().project(cam);return [(q.x+1)*W/2,(1-q.y)*H/2,q.z]
}
function placePin(el,p,h){
 const [x,y,z]=project(p.clone().add(vec(0,h,0)));
 el.hidden=z>1||z<0||x<12||x>W-12||y<22||y>H-4;el.style.left=x+'px';el.style.top=y+'px'
}
function guidance(){
 if($('mapBtn').classList.contains('open'))drawMap()
 let closest=null,dist=Infinity,nearestPin;
 for(let d of babies)if(!d.found){
 let p=d.o.position,dis=p.distanceTo(hero.o.position);
 if(dis<dist){dist=dis;closest=p;nearestPin=d.pin}
 placePin(d.pin,p,1.36+sin(time*3+d.phase)*.148)
 }
 if(complete()){closest=home;nearestPin=boat;placePin(boat,home,1.41+sin(time*3)*.15)}
 let guide=$('guide'),[tx,ty,tz]=project(closest);
 if(tz<=1&&tz>=0&&tx>=25&&tx<W-25&&ty>94&&ty<H-35){guide.hidden=true;return}
 nearestPin.hidden=true;guide.hidden=false;let dx=closest.x-hero.o.position.x,dy=(closest.z-hero.o.position.z)*.83,a=atan2(dy,dx);
 const rx=W/2-49,ry=H/2-min(84,H*.23),s=min(rx/(abs(cos(a))+.0001),ry/(abs(sin(a))+.0001));
 let gx=clamp(W/2+s*cos(a),39,W-39),gy=clamp(H/2+s*sin(a)+16,104,H-48);
 let ms=$('mapBtn').offsetWidth;
 if(gx<ms+51&&gy>H-ms-51)gy=H-ms-55;
 if(gx>W-145&&gy>H-143)gy=H-145;
 if(gx<249&&gy<135)gy=138;
 guide.style.left=gx+'px';guide.style.top=gy+'px';
 $('needle').style.transform='rotate('+a+'rad)';
 const kind=complete()?'home':'duck';if(guide.dataset.icon!==kind){guide.lastElementChild.innerHTML=icon(kind);guide.dataset.icon=kind}
}
function fmt(n){return Math.floor(n/60)+':'+('0'+Math.floor(n%60)).slice(-2)}
function modal(win){
 $('dialog').hidden=false;$('guide').hidden=true;$('toast').hidden=true;$('hint').style.opacity=0;
 $('place').textContent='第 '+(level+1)+' 关  ·  '+S.name;
 document.querySelector('h1').textContent=win?'小鸭到家啦！':'休息一下';
 $('score').innerHTML=starDisplay(got);
 $('continue').innerHTML=icon('play')+(win?(level===2?'返回首页':'下一关'):'继续游戏');
 $('back').hidden=win&&level===2;
 if(!win)$('stats').textContent='靠近鸭宝宝，全部归队后游回小屋码头\n星星可以顺路收集，无需集齐\n'+(touch?'拖动游动，轻触冲刺':'方向键或按住鼠标游动，空格冲刺')
}
function finish(){
 mode='win';resetInput();let old=load('result'+level,{best:99999,stars:0}),best=min(old.best,elapsed);save('result'+level,{best,stars:max(old.stars,got)});
 burst(hero.o.position,47,[0xffcc37,0xff6a55,0x60ff98,0xfff8de]);sound(1);$('guide').hidden=true;$('markers').hidden=true;
 setTimeout(()=>{if(mode!=='win')return;modal(true);$('stats').textContent=babies.length+' 只鸭宝宝全部回家  ·  用时 '+fmt(elapsed)+'\n最快 '+fmt(best)+'　·　最多收集 '+max(old.stars,got)+' 颗星'+(got===3&&old.stars<3?'\n解锁了'+hats[level+1]+'！可在首页换装':'');sound(0)},720)
}
function pause(){if(mode!=='play')return;mode='pause';resetInput();modal(false)}
function resume(){mode='play';$('dialog').hidden=true;last=performance.now()}
function next(){
 if(!$('wardrobe').hidden){closeCloset();return}
 if(mode==='menu')start();
 else if(mode==='pause')resume();
 else if(mode==='win'&&!$('dialog').hidden){if(level===2)showMenu(0);else{level++;start()}}
}
$('stop').onclick=pause;$('begin').onclick=next;$('continue').onclick=next;$('back').onclick=()=>showMenu(level);$('replay').onclick=start;
function choose(d){showMenu(level+d);sound(0,.27)}
$('prev').onclick=()=>choose(-1);$('nextStage').onclick=()=>choose(1);
$('sound').onclick=()=>{enabled=!enabled;save('sound',enabled);$('sound').innerHTML=icon(enabled?'speaker':'mute');if(enabled)sound(0,.38)};
$('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
$('dash').onpointerdown=e=>{e.preventDefault();dash()};
document.addEventListener('pointerdown',e=>{if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()},true)
canvas.onpointerdown=e=>{
 if(mode!=='play'||drag||e.button!==0)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse'};
 if(drag.touch){let s=$('stick');s.hidden=false;s.style.left=drag.x+'px';s.style.top=drag.y+'px';s.firstElementChild.style.transform='none'}
}
canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;drag.x=e.clientX;drag.y=e.clientY;
 if(drag.touch){let x=drag.x-drag.ox,y=drag.y-drag.oy,k=min(1,38/(hypot(x,y)||1));$('stick').firstElementChild.style.transform='translate('+x*k+'px,'+y*k+'px)'}}
canvas.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId){drag=null;$('stick').hidden=true}}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
 if(e.repeat)return;
 keys[e.code]=1;
 if(!$('wardrobe').hidden){if(e.code==='Escape')closeCloset();return}
 if(e.code==='KeyM'&&mode==='play')toggleMap();
 if(e.code==='Escape'||e.code==='KeyP'){if(mode==='play')pause();else if(mode==='pause')resume()}
 if(e.code==='Space'){if(mode==='play')dash();else if(mode==='menu')start()}
 if(e.code==='Enter'&&!(document.activeElement instanceof HTMLButtonElement))next();
 if(mode==='menu'&&['ArrowRight','ArrowLeft'].includes(e.code))choose(e.code==='ArrowRight'?1:-1)
})
addEventListener('keyup',e=>keys[e.code]=0);
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});


function closeCloset(){$('wardrobe').hidden=true;$('dialog').hidden=true;$('summary').hidden=false}
function closet(){
 $('wardrobe').hidden=false;$('dialog').hidden=false;$('summary').hidden=true;
 let wrap=document.querySelector('.hats');wrap.replaceChildren();
 hats.forEach((name,i)=>{
 let free=i===0||load('result'+(i-1),{}).stars>=3;
 let btn=document.createElement('button');btn.disabled=!free;btn.className=outfit===i?'chosen':'';
 btn.innerHTML=icon('hat'+i)+name+'<small>'+(free?(i===outfit?'已佩戴':'点击佩戴'):'第 '+i+' 关集齐三星')+'</small>';
 btn.onclick=()=>{outfit=i;save('outfit',i);closeCloset();showMenu(level);sound(0)};wrap.append(btn)
 })
}
$('stylePicker').onclick=closet;$('wear').onclick=closeCloset;
function toggleMap(){$('mapBtn').classList.toggle('open');sound(0,.21)}
$('mapBtn').onclick=toggleMap;
function drawMap(){
 const c=$('map').getContext('2d'),k=156/S.r;
 c.clearRect(0,0,340,340);c.save();c.translate(170,170);c.lineJoin='round';
 function dot(x,z,r,f,edge){c.beginPath();c.arc(x*k,z*k,r,0,TAU);c.fillStyle=f;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=3;c.stroke()}}
 dot(0,0,156,'#458f9f','#9bded3');
 for(let [x,z,r] of S.land)dot(x,z,r*k,'#6eba79','#a1d57b');
 for(let g of whirls)dot(g.position.x,g.position.z,9,'#326674','#76b9d3');
 for(let g of stars)if(g.visible){
 c.beginPath();for(let i=0;i<10;i++){let a=i*PI/5-PI*.5,r=i%2?7:15;c.lineTo(g.position.x*k+r*cos(a),g.position.z*k+r*sin(a))}c.closePath();c.strokeStyle='#fff9bd';c.lineWidth=3;c.stroke();c.fillStyle='#ffc117';c.fill()
 }
 let y=home.z*k-14;c.fillStyle='#fff4cb';c.fillRect(-11,y,22,20);c.fillStyle='#f46753';c.beginPath();c.moveTo(-16,y+1);c.lineTo(0,y-13);c.lineTo(16,y+1);c.fill();
 for(let d of babies)if(!d.found)dot(d.o.position.x,d.o.position.z,11,'#ffb000','white');
 let p=hero.o.position;c.translate(p.x*k,p.z*k);c.rotate(-hero.o.rotation.y);c.beginPath();c.moveTo(-12,-10);c.lineTo(0,17);c.lineTo(12,-10);c.lineTo(0,-5);c.closePath();c.strokeStyle='#165569';c.lineWidth=6;c.stroke();c.fillStyle='white';c.fill();c.restore()
}
