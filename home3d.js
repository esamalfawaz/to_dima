// Original lightweight WebGL 3D house. No external engine or assets.
(function(){
'use strict';
const original=document.getElementById('world'),host=original.parentElement;
const surface=document.createElement('canvas');surface.id='world3d';surface.width=900;surface.height=660;surface.setAttribute('aria-label','بيت ثلاثي الأبعاد قابل للدوران والتكبير');surface.style.cssText='width:100%;height:auto;display:block;touch-action:none';
let gl=null;try{gl=surface.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'})}catch(_){}
const software=!gl,ctx=software?surface.getContext('2d'):null;if(software&&!ctx)return;
let polygons=[];
const vertex=`attribute vec3 aPosition;attribute vec3 aNormal;uniform mat4 uViewProjection;uniform mat4 uModel;uniform mat3 uNormal;varying vec3 vNormal;varying vec3 vPosition;void main(){vec4 world=uModel*vec4(aPosition,1.0);vPosition=world.xyz;vNormal=normalize(uNormal*aNormal);gl_Position=uViewProjection*world;}`;
const fragment=`precision mediump float;uniform vec3 uColor;varying vec3 vNormal;varying vec3 vPosition;void main(){vec3 n=normalize(vNormal);vec3 l=normalize(vec3(-0.7,1.0,0.9));float diffuse=max(dot(n,l),0.0);float ambient=0.62;vec3 c=uColor*(ambient+0.38*diffuse);c+=vec3(0.03,0.021,0.011)*diffuse;gl_FragColor=vec4(c,1.0);}`;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program;
if(gl)try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}catch(e){console.warn('3D not available',e);return}
let A,N,VP,M,NM,C;if(gl){gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(.84,.88,.73,1);A=gl.getAttribLocation(program,'aPosition');N=gl.getAttribLocation(program,'aNormal');VP=gl.getUniformLocation(program,'uViewProjection');M=gl.getUniformLocation(program,'uModel');NM=gl.getUniformLocation(program,'uNormal');C=gl.getUniformLocation(program,'uColor')}
function mesh(verts){if(software){let f=[],tris=[];for(let i=0;i<verts.length;i+=18){let p=[],ns=[];for(let j=0;j<18;j+=6){p.push(verts.slice(i+j,i+j+3));ns.push(verts.slice(i+j+3,i+j+6))}const n=[0,1,2].map(k=>(ns[0][k]+ns[1][k]+ns[2][k])/3);f.push([p,n]);tris.push([p,ns]);}return {faces:f,tris}}const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);return{buffer,count:verts.length/6}}
let cv=[];const faces=[[[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],[[0,0,-1],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]]],[[1,0,0],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]]],[[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]]],[[0,1,0],[[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]]],[[0,-1,0],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]]];
for(const [n,v] of faces)for(const i of [0,1,2,0,2,3])cv.push(...v[i],...n);const cube=mesh(cv);if(software)cube.faces=faces.map(([n,p])=>[p,n]);
let sv=[];function sp(a,b){const n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];return [...n.map(v=>v*.5),...n]}const rings=software?4:10,sectors=software?6:16;for(let i=0;i<rings;i++)for(let j=0;j<sectors;j++){const a=i*Math.PI/rings,b=j*2*Math.PI/sectors,aa=(i+1)*Math.PI/rings,bb=(j+1)*2*Math.PI/sectors;sv.push(...sp(a,b),...sp(aa,b),...sp(aa,bb),...sp(a,b),...sp(aa,bb),...sp(a,bb))}const sphere=mesh(sv);let detailedVerts=[],dr=software?8:12,ds=software?12:18;for(let i=0;i<dr;i++)for(let j=0;j<ds;j++){const a=i*Math.PI/dr,b=j*2*Math.PI/ds,aa=(i+1)*Math.PI/dr,bb=(j+1)*2*Math.PI/ds;detailedVerts.push(...sp(a,b),...sp(aa,b),...sp(aa,bb),...sp(a,b),...sp(aa,bb),...sp(a,bb))}const detailed=mesh(detailedVerts);
let cy=[],steps=software?8:16;for(let i=0;i<steps;i++){const a=i*2*Math.PI/steps,b=(i+1)*2*Math.PI/steps;const p=(v,y,n)=>[Math.cos(v)*.5,y,Math.sin(v)*.5,...n];const an=[Math.cos(a),0,Math.sin(a)],bn=[Math.cos(b),0,Math.sin(b)];cy.push(...p(a,-.5,an),...p(b,-.5,bn),...p(b,.5,bn),...p(a,-.5,an),...p(b,.5,bn),...p(a,.5,an));for(const y of [-.5,.5]){const n=[0,y*2,0];cy.push(0,y,0,...n,...p(a,y,n),...p(b,y,n))}}const cylinder=mesh(cy);let skirtV=[];const profile=[[-.5,.50],[-.40,.49],[-.16,.41],[.12,.34],[.38,.29],[.5,.28]];for(let i=0;i<profile.length-1;i++){const [a,r1]=profile[i],[b,r2]=profile[i+1],slope=(r1-r2)/(b-a);for(let j=0;j<24;j++){const q=j*Math.PI/12,v=(j+1)*Math.PI/12;const p=(angle,Y,r)=>[Math.cos(angle)*r,Y,Math.sin(angle)*r,Math.cos(angle)/Math.hypot(1,slope),slope/Math.hypot(1,slope),Math.sin(angle)/Math.hypot(1,slope)];skirtV.push(...p(q,a,r1),...p(v,a,r1),...p(v,b,r2),...p(q,a,r1),...p(v,b,r2),...p(q,b,r2))}}const skirt=mesh(skirtV);
const colorCache=new Map();function rgb(s){if(!colorCache.has(s)){const x=parseInt(s.slice(1),16);colorCache.set(s,[(x>>16)/255,((x>>8)&255)/255,(x&255)/255])}return colorCache.get(s)}
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function multiply(a,b){const m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=a[k*4+r]*b[c*4+k];return m}
const pos=(x,z)=>[(x-450)/100,(z-330)/100];
let angle=.37,zoom=1,viewProj,right,up,forward,eye,orthoW,orthoH;
let focusScene=null,previewUntil=0,previewActor=null,ignoredUntil=0;
function camera(){const focus=!!focusScene,a=focus?.10:angle,distance=16,target=focus?[0,.82,0]:[0,0,0];const direction=[Math.sin(a)*distance*.7,focus?4.9:13,Math.cos(a)*distance*.7];eye=direction.map((v,i)=>v+target[i]);forward=norm(direction);right=norm(cross([0,1,0],forward));up=cross(forward,right);const view=new Float32Array([right[0],up[0],forward[0],0,right[1],up[1],forward[1],0,right[2],up[2],forward[2],0,-dot(right,eye),-dot(up,eye),-dot(forward,eye),1]);orthoW=focus?3.4:11.6/zoom;orthoH=orthoW*surface.height/surface.width;const proj=new Float32Array([2/orthoW,0,0,0,0,2/orthoH,0,0,0,0,-2/50,0,0,0,-1,1]);viewProj=multiply(proj,view);if(gl)gl.uniformMatrix4fv(VP,false,viewProj)}
function project(x,y,z){const m=viewProj,a=m[0]*x+m[4]*y+m[8]*z+m[12],b=m[1]*x+m[5]*y+m[9]*z+m[13];return [(a+1)*50,(1-b)*50]}
let lastMesh=null;const light=norm([-.55,1,.8]);
function basis(rot){if(Array.isArray(rot))return rot;const co=Math.cos(rot),si=Math.sin(rot);return [[co,0,-si],[0,1,0],[si,0,co]]}
const meshFor=k=>k==='s'?sphere:k==='d'?detailed:k==='c'?cylinder:k==='skirt'?skirt:cube;
let raster=null;
function rasterStart(){const w=Math.min(760,surface.width),h=Math.round(w*surface.height/surface.width),image=ctx.createImageData(w,h),depth=new Float32Array(w*h);depth.fill(-1e9);const buf=image.data;for(let i=0;i<w*h;i++){const j=i*4;buf[j]=232;buf[j+1]=216;buf[j+2]=197;buf[j+3]=255}raster={w,h,image,depth,buf}}
function rasterDraw(kind,x,y,z,w,h,d,col,rot){const r=raster,axes=basis(rot),mesh=meshFor(kind),base=rgb(col),m=viewProj;for(const [ps,ns] of mesh.tris){
 const nworld=ns.map(n=>norm([axes[0][0]*n[0]/w+axes[1][0]*n[1]/h+axes[2][0]*n[2]/d,axes[0][1]*n[0]/w+axes[1][1]*n[1]/h+axes[2][1]*n[2]/d,axes[0][2]*n[0]/w+axes[1][2]*n[1]/h+axes[2][2]*n[2]/d]));
 if(nworld.every(n=>dot(n,forward)<-.02))continue;
 const p=ps.map((v,i)=>{const X=x+axes[0][0]*v[0]*w+axes[1][0]*v[1]*h+axes[2][0]*v[2]*d,Y=y+axes[0][1]*v[0]*w+axes[1][1]*v[1]*h+axes[2][1]*v[2]*d,Z=z+axes[0][2]*v[0]*w+axes[1][2]*v[1]*h+axes[2][2]*v[2]*d;return [(m[0]*X+m[4]*Y+m[8]*Z+m[12]+1)*r.w*.5,(1-m[1]*X-m[5]*Y-m[9]*Z-m[13])*r.h*.5,dot([X,Y,Z],forward),.62+.38*Math.max(0,dot(nworld[i],light))]});
 const [a,b,c]=p,det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(det)<.001)continue;const minX=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),maxX=Math.min(r.w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),minY=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),maxY=Math.min(r.h-1,Math.ceil(Math.max(a[1],b[1],c[1])));if(minX>maxX||minY>maxY)continue;
 const du=(b[1]-c[1])/det,dv=(c[1]-a[1])/det;for(let py=minY;py<=maxY;py++){let u=((b[1]-c[1])*(minX+.5-c[0])+(c[0]-b[0])*(py+.5-c[1]))/det,v=((c[1]-a[1])*(minX+.5-c[0])+(a[0]-c[0])*(py+.5-c[1]))/det;for(let px=minX;px<=maxX;px++,u+=du,v+=dv){const q=1-u-v;if(u<-.001||v<-.001||q<-.001)continue;const z0=a[2]*u+b[2]*v+c[2]*q,idx=py*r.w+px;if(z0<r.depth[idx])continue;r.depth[idx]=z0;const sh=a[3]*u+b[3]*v+c[3]*q,k=idx*4;r.buf[k]=base[0]*255*sh;r.buf[k+1]=base[1]*255*sh;r.buf[k+2]=base[2]*255*sh}}
 }
}
function rasterFinish(){if(raster.w===surface.width&&raster.h===surface.height){ctx.putImageData(raster.image,0,0)}else{if(!rasterCanvas){rasterCanvas=document.createElement('canvas')}rasterCanvas.width=raster.w;rasterCanvas.height=raster.h;rasterCanvas.getContext('2d').putImageData(raster.image,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(rasterCanvas,0,0,surface.width,surface.height)}raster=null}
let rasterCanvas=null;
function softDraw(kind,x,y,z,w,h,d,col,rot){const axes=basis(rot),m=meshFor(kind),base=rgb(col);for(const [points,normal] of m.faces){const n=norm([0,1,2].map(i=>axes[0][i]*normal[0]/w+axes[1][i]*normal[1]/h+axes[2][i]*normal[2]/d));if(dot(n,forward)<=0.003)continue;const transformed=points.map(p=>[0,1,2].map(i=>[x,y,z][i]+axes[0][i]*p[0]*w+axes[1][i]*p[1]*h+axes[2][i]*p[2]*d));const depth=transformed.reduce((sum,p)=>sum+dot(p,forward),0)/transformed.length;const shade=.66+.34*Math.max(0,dot(n,light));const fill='rgb('+base.map(v=>Math.round(v*255*shade)).join(',')+')';polygons.push({points:transformed.map(p=>project(...p)),depth,fill,layer:y+h/2<=.06?0:1,height:y+h/2})}}
function flushSoftware(){ctx.fillStyle=focusScene?'#ebd9c3':'#d6e1bd';ctx.fillRect(0,0,surface.width,surface.height);polygons.sort((a,b)=>a.layer-b.layer||(a.layer===0?a.height-b.height:0)||a.depth-b.depth);for(const f of polygons){ctx.beginPath();for(let i=0;i<f.points.length;i++){const [x,y]=f.points[i];i?ctx.lineTo(x*surface.width/100,y*surface.height/100):ctx.moveTo(x*surface.width/100,y*surface.height/100)}ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();ctx.strokeStyle=f.fill;ctx.lineWidth=.45;ctx.stroke()}polygons=[]}
function draw(kind,x,y,z,w,h,d,col,rot=0){if(software){if(raster)rasterDraw(kind,x,y,z,w,h,d,col,rot);else softDraw(kind,x,y,z,w,h,d,col,rot);return}const axes=basis(rot),model=new Float32Array([...axes[0].map(v=>v*w),0,...axes[1].map(v=>v*h),0,...axes[2].map(v=>v*d),0,x,y,z,1]);const normal=new Float32Array([...axes[0].map(v=>v/w),...axes[1].map(v=>v/h),...axes[2].map(v=>v/d)]);const m=meshFor(kind);if(m!==lastMesh){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.enableVertexAttribArray(A);gl.vertexAttribPointer(A,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(N);gl.vertexAttribPointer(N,3,gl.FLOAT,false,24,12);lastMesh=m}gl.uniformMatrix4fv(M,false,model);gl.uniformMatrix3fv(NM,false,normal);gl.uniform3fv(C,rgb(col));gl.drawArrays(gl.TRIANGLES,0,m.count)}
let staticModels=[],dynamicModels=[],buildList=staticModels;
function model(kind,px,pz,y,w,h,d,col,rot=0){const [x,z]=pos(px,pz);buildList.push([kind,x,y,z,w/100,h,d/100,col,rot])}
function b(x,z,y,w,h,d,col,rot=0){model('b',x,z,y,w,h,d,col,rot)}
function s(x,z,y,w,h,d,col,rot=0){model('s',x,z,y,w,h,d,col,rot)}
function cyl(x,z,y,w,h,d,col){model('c',x,z,y,w,h,d,col)}
function floor(x,z,w,d,color){b(x+w/2,z+d/2,-.07,w,.14,d,color)}
function rug3(x,z,w,d,col){b(x,z,.018,w,.035,d,col);b(x,z,.038,w-12,.008,d-12,'#ead4bd');b(x,z,.045,w-22,.008,d-22,col)}
function woodFloor(x,z,w,d){floor(x,z,w,d,'#d4b18c');for(let i=0;i<Math.ceil(d/18);i++)b(x+w/2,z+8+i*18,.008,w-4,.014,16,i%3===0?'#e2c5a0':i%3===1?'#dbba93':'#e0be99')}
function wall3(x,z,w,shade){b(x+w/2,z,.47,w,.94,7,shade);b(x+w/2,z,.96,w,.06,9,'#fbefdb');b(x+w/2,z+.035,.045,w,.09,10,'#bfa887')}
function window3(x,z,w=60){b(x,z+.04,.61,w,.51,5,'#ae8c65');b(x,z+.08,.61,w-8,.43,6,'#c5e0e0');b(x,z+.12,.61,3,.43,3,'#fff0d7');b(x,z+.12,.61,w-8,.026,3,'#fff0d7');b(x,z+.13,.34,w+8,.05,13,'#bd9c78')}
function shortWall(x,z,d,shade){b(x,z+d/2,.23,7,.46,d,shade);b(x,z+d/2,.48,9,.05,d,'#f9ecda')}
function table3(x,z,w=72,d=45){for(const dx of [-1,1])for(const dz of [-1,1])b(x+dx*(w/2-6),z+dz*(d/2-6),.24,5,.48,5,'#8c5f42');b(x,z,.52,w,.075,d,'#c89c72')}
function chair3(x,z){b(x,z,.25,32,.08,31,'#c49572');for(const dx of [-1,1])for(const dz of [-1,1])b(x+dx*12,z+dz*12,.12,4,.24,4,'#8e6044');b(x,z-13,.44,32,.35,5,'#c79d7a')}
function pot3(x,z){cyl(x,z,.09,19,.18,19,'#bf8162');cyl(x,z,.185,18,.025,18,'#75523b');for(let i=0;i<6;i++){const a=i*2.4;s(x+Math.sin(a)*9,z+Math.cos(a)*9,.27+(i%3)*.04,18,.16,10,i%2?'#92ae6c':'#617c50',a)}}
function bed3(x,z,w=115,d=96){b(x,z,.15,w,.28,d,'#986e50');b(x,z-d/2,.49,w,.85,8,'#b58f6d');b(x,z,.34,w-5,.14,d-5,'#fff2de');b(x-24,z-d/2+14,.46,44,.12,23,'#f9e3c8');b(x+24,z-d/2+14,.46,44,.12,23,'#f9e3c8');b(x,z+15,.46,w-4,.12,d-35,colors3[state.decor%4]);b(x,z+15,.53,w-12,.025,5,'#ebc6bc')}
const colors3=['#c58d99','#89a378','#bda481','#99abc2'];
function cabinet3(x,z,w,d=35){b(x,z,.35,w,.70,d,'#82956e');b(x,z,.73,w+3,.065,d+3,'#e7d9c6');for(let i=0;i<w;i+=35){b(x-w/2+i+18,z+d/2+.4,.38,31,.55,2,'#9caf8a');b(x-w/2+i+18,z+d/2+2,.56,13,.027,3,'#c5ab7c')}}
function couch3(x,z,w=156){for(const dx of [-1,1])for(const dz of [-1,1])b(x+dx*(w/2-8),z+dz*15,.09,7,.18,7,'#78543c');b(x,z,.30,w,.28,48,colors3[state.decor%4]);b(x,z-20,.53,w,.46,13,colors3[state.decor%4]);b(x-w/2+6,z,.48,15,.38,48,colors3[state.decor%4]);b(x+w/2-6,z,.48,15,.38,48,colors3[state.decor%4]);for(let i=0;i<3;i++)b(x-w/3+i*w/3,z+1,.48,w/3-6,.12,35,'#e6c3bd');s(x-w/3,z-12,.67,28,.27,12,'#f4dfbd');s(x+w/3,z-12,.67,28,.27,12,'#e4b7bd')}
function flower3(x,z,col='#db92a1'){cyl(x,z,.10,2,.20,2,'#66874e');s(x-3,z,.12,8,.035,4,'#8cad61');for(let i=0;i<5;i++){const a=i*1.256;s(x+Math.cos(a)*3,z+Math.sin(a)*3,.23,6,.059,6,col)}s(x,z,.25,4,.045,4,'#efc46a')}
function tree3(x,z){cyl(x,z,.53,14,1.06,14,'#8f7753');for(let i=0;i<8;i++){const a=i*2.4;s(x+Math.cos(a)*22,z+Math.sin(a)*22,1.07+(i%3)*.13,46,.55,45,i%2?'#8fa56b':'#708b53')}s(x,z,1.45,48,.50,48,'#9fb87b')}
function buildStatic(){staticModels=[];buildList=staticModels;b(450,330,-.22,930,.35,690,'#a4ba77');for(const [key,[x,z,w,d]] of Object.entries(rooms)){if(key==='garden')continue;woodFloor(x,z,w,d);wall3(x,z,w,key==='kitchen'?'#d5dfc1':'#edd5c4');shortWall(x,z,d,'#e7cfb9');window3(x+w-65,z,76)}
// Bedroom
rug3(210,142,240,140,'#c6a0a2');bed3(155,128);b(74,109,.24,26,.48,30,'#bc956f');s(74,109,.56,19,.18,19,'#f3dc99');b(238,109,.24,31,.48,32,'#bc956f');pot3(405,190);b(359,102,.41,100,.82,28,'#b08a64');for(let i=0;i<8;i++)b(315+i*12,112,.47,8,.29,14,['#d2ad82','#6d8966','#af7477'][i%3]);rug3(350,166,80,60,'#748c64');b(350,166,.18,44,.09,30,'#a17a53',.3);b(350,166,.24,34,.045,25,'#4f795f',.3);
// Nursery
rug3(655,146,330,110,'#e4b8ad');b(565,123,.22,94,.38,64,'#c6a17c');b(565,123,.43,86,.10,55,'#f6e1cc');for(let i=0;i<9;i++){b(522+i*11,95,.65,3,.49,3,'#b28b68');b(522+i*11,151,.65,3,.49,3,'#b28b68')}b(565,95,.9,97,.055,5,'#b28b68');b(565,151,.9,97,.055,5,'#b28b68');b(748,112,.28,75,.56,34,'#bc966e');b(748,112,.58,77,.06,36,'#e1c3a5');s(744,112,.75,22,.26,22,'#b88968');s(744,110,.91,17,.16,17,'#b88968');s(737,109,1.0,7,.08,7,'#b88968');s(751,109,1.0,7,.08,7,'#b88968');pot3(829,188);
// Living room
rug3(235,342,335,122,'#cba4a3');couch3(180,310);table3(221,364,88,43);cyl(207,360,.59,15,.05,15,'#f4e7ce');cyl(235,371,.61,10,.12,10,'#b48b65');b(353,270,.29,73,.58,30,'#b28c65');b(353,262,.77,65,.42,6,'#4e5550');b(353,266,.77,59,.36,1,'#777f72');pot3(61,395);chair3(340,360);
// Kitchen
cabinet3(641,277,324,41);b(513,276,.77,49,.035,28,'#797e78');b(513,276,.79,38,.015,22,'#a8afa8');cyl(513,264,.86,4,.19,4,'#b2b9bb');b(629,276,.78,55,.035,29,'#4d504f');for(const x of [615,644])for(const z of [270,282])cyl(x,z,.81,15,.025,15,'#777a74');cyl(615,270,.90,18,.17,18,'#a6aba1');b(615,270,1.0,21,.025,21,'#bec4bd');b(825,289,.63,45,1.26,44,'#a3b396');b(825,312,.4,43,.045,1,'#627a60');b(811,314,.83,4,.28,4,'#e5dfcb');table3(666,341,122,44);b(665,338,.573,42,.025,26,'#d8b383');for(let i=0;i<4;i++)s(650+i*10,338,.62,9,.09,9,'#d45d4f');chair3(745,369);pot3(484,395);
// Garden
floor(30,440,840,185,'#a9bd7b');b(459,551,.012,185,.026,143,'#d1b996');for(let i=0;i<5;i++)b(459,493+i*24,.028,177,.023,21,i%2?'#d7c2a1':'#decaa8');tree3(98,530);tree3(806,510);table3(270,542,73,45);chair3(214,542);chair3(326,542);b(655,545,.08,170,.16,101,'#ac8a60');b(655,545,.17,158,.025,90,'#775639');for(let i=0;i<12;i++)flower3(49+i*72,606,i%2?'#eac16b':'#d787a2');for(let i=0;i<8;i++)b(55+i*105,619,.07,70,.14,6,'#e1c69b');}
let decor=-1;
// Articulated characters: joint-to-joint limbs, layered hair and expressive features.
function character(id,px,pz,t,moving,options={}){
const child=id==='hala',female=id!=='asem',k=(child?.66:1)*(options.scale||1.07),yaw=options.yaw??.05,seated=!!options.seated,lift=options.lift||0,shirt=id==='dima'?'#aa7084':id==='asem'?'#76845c':'#f0d5b8',pants=id==='dima'?'#aa7084':id==='asem'?'#a58e71':'#d99aa9',skin='#e9b492',hair=id==='dima'?'#31211d':id==='hala'?'#4b2e25':'#201f1d',shoe='#7b6557';
const walk=moving?Math.sin(t/110):0,bob=moving?Math.abs(walk)*.018:options.bob||0;
const co=Math.cos(yaw),si=Math.sin(yaw);function world(p){return [(co*p[0]+si*p[2])*k,p[1]*k+lift+bob,(-si*p[0]+co*p[2])*k]}
function P(kind,p,w,h,d,col,rotation=0){const a=world(p);model(kind,px+a[0]*100,pz+a[2]*100,a[1],w*k*100,h*k,d*k*100,col,yaw+rotation)}
function bone(a,b,w,col,kind='d',depth=w){const u=world(a),v=world(b),dir=norm(v.map((q,i)=>q-u[i])),ref=Math.abs(dir[1])>.92?[1,0,0]:[0,1,0],x=norm(cross(dir,ref)),z=cross(x,dir),mid=u.map((q,i)=>(q+v[i])/2),length=Math.hypot(...v.map((q,i)=>q-u[i]));model(kind,px+mid[0]*100,pz+mid[2]*100,mid[1],w*k*100,length+.045*k,depth*k*100,col,[x,dir,z])}
const head=seated?1.33:1.47,hip=seated?.53:.73,chest=seated?.88:1.07,shoulder=seated?1.04:1.22,neck=seated?1.17:1.31;
const detail=options.detail?'d':'s';
const S=(p,w,h,d,col)=>P(detail,p,w,h,d,col);
const leg=(side)=>{let x=side*.11;const a=[x,hip,0],b=seated?[x,.43,.34]:[x,.39,walk*side*.15],c=seated?[x,.10,.39]:[x,.11,-walk*side*.19];bone(a,b,.17,pants,detail,.18);S(b,.15,.14,.17,pants);bone(b,c,.13,pants,detail,.145);S([c[0],c[1]-.035,c[2]+.075],.16,.12,.27,shoe);P('b',[c[0],c[1]-.075,c[2]+.065],.16,.035,.22,'#c6ab8b')};
leg(-1);leg(1);if(id!=='dima'||seated)S([0,hip+.035,0],.37,.20,.25,pants);
if(id==='dima'){if(!seated){P('skirt',[0,.57,0],.53,.78,.39,shirt);P('skirt',[0,.205,0],.53,.055,.39,'#9c6278')}else S([0,hip-.05,.15],.45,.22,.56,shirt)}
S([0,chest,0],female?.35:.43,.47,.28,shirt);S([0,chest+.11,-.015],female?.36:.44,.26,.25,shirt);S([0,neck,0],.15,.20,.16,skin);
if(id==='asem'){S([0,chest-.16,0],.40,.10,.29,'#68784f');S([0,chest+.205,0],.19,.07,.20,'#68784f')}else if(id==='dima'){S([0,chest-.18,.02],.36,.055,.31,'#985e75')}
const action=state.acts[id],active=action&&action.until>Date.now(),brush=active&&action.kind==='brush',cook=active&&action.kind==='cook',clean=active&&action.kind==='clean',coffee=active&&action.kind==='coffee';
const hands={},arm=(side)=>{
const x=side*(female?.20:.24),a=[x,shoulder,0];let e=[x*1.20,shoulder-.23,walk*side*.13],hand=[x*1.15,shoulder-.44,-walk*side*.15];
if(seated){e=[x*1.15,shoulder-.20,.13];hand=[x,shoulder-.25,.32]}
if(options.hands&&options.hands[side]){hand=options.hands[side];e=[side*.29,Math.min(shoulder-.12,hand[1]-.08),hand[2]*.48]}
else if(active&&(brush||cook||clean||coffee)){let f=(Math.sin(t/220)+1)/2;e=[x*1.1,shoulder-.19,.13];hand=[x*.65,brush?shoulder+.09*f:shoulder-.18+f*.07,.22+f*.10]}
bone(a,e,.125,shirt,detail,.135);S(e,.11,.11,.12,shirt);bone(e,hand,.085,skin,detail,.095);S(hand,.09,.09,.11,skin);S([hand[0]+side*.032,hand[1]-.012,hand[2]+.018],.038,.059,.046,skin);hands[side]=hand};
arm(-1);arm(1);
// Hair forms are separate flowing strands, not one block.
if(id==='dima'){S([0,head-.12,-.125],.39,.62,.22,hair);for(let sign of [-1,1]){for(let i=0;i<4;i++){const x=sign*(.15+i*.019);bone([x,head+.12,-.07-i*.018],[x+sign*.02,head-.49-i*.014,-.045-i*.014],.095,i%2?'#493027':'#35231f',detail,.105);S([x+sign*.02,head-.45-i*.015,-.015-i*.01],.092,.19,.10,i%2?'#44302a':'#32231f')}}}
if(id==='hala'){S([0,head+.015,-.13],.36,.37,.22,hair);S([.04,head+.20,-.10],.19,.23,.18,hair);S([.08,head+.20,-.16],.12,.11,.13,'#cd7893')}
S([0,head,.01],female?.37:.39,.40,.34,skin);S([0,head-.105,.032],.27,.20,.28,skin);
for(let q of [-1,1]){S([q*.178,head-.015,.005],.074,.12,.09,skin);S([q*.192,head-.018,.020],.038,.07,.045,'#d38f76')}
S([0,head+.145,-.035],.39,.20,.33,hair);
if(id==='asem'){for(let i=0;i<5;i++)S([-.13+i*.06,head+.17+i%2*.012,.035-i*.012],.13,.14,.25,i%2?'#342e29':'#24221f');S([-.14,head+.075,-.015],.12,.19,.28,hair);S([.14,head+.075,-.015],.12,.19,.28,hair)}
else {bone([-.14,head+.11,.075],[.06,head+.175,.071],.11,'#3c2923',detail,.16);bone([.02,head+.16,.08],[.15,head+.07,.035],.10,hair,detail,.13);for(let q of [-1,1])S([q*.162,head+.018,-.035],.095,.25,.19,hair)}
const blink=options.blink??(Math.sin(t/1900+id.length*1.6)>.995);for(let sign of [-1,1]){let ex=sign*.082;S([ex,head+.012,.161],.091,blink?.013:.052,.024,'#fff4e9');if(!blink){S([ex,head+.012,.168],.048,.047,.015,'#27221e');S([ex,head+.012,.178],.027,.035,.008,'#141315');S([ex-.009,head+.025,.184],.016,.016,.01,'#fff8ee')}bone([ex-.045,head+.075,.147],[ex+.043,head+.080,.149],.018,hair,detail,.014);if(female&&!blink)bone([ex-.042,head+.039,.167],[ex+.042,head+.045,.173],.011,hair,detail,.012)}
S([0,head-.044,.171],.045,.063,.046,skin);for(let sign of [-1,1])S([sign*.12,head-.055,.145],.053,.025,.009,'#dca08b');
if(id==='asem'){S([0,head-.132,.055],.25,.09,.19,'#6c493a');S([0,head-.103,.139],.16,.06,.045,skin)}
const open=!!options.open;S([0,head-.101,.169],open?.108:.098,open?.058:.022,.022,open?'#713b3a':'#a76161');if(open){S([0,head-.112,.180],.063,.016,.016,'#d79b95');S([0,head-.083,.181],.057,.012,.012,'#fff3dc')}else{S([0,head-.093,.180],.060,.008,.01,'#f4c0a5')}
if(brush||options.brush){const hand=hands[options.brush?-1:1];bone(hand,[hand[0],hand[1]+.21,hand[2]],.04,'#855e40','c');P('b',[hand[0],hand[1]+.22,hand[2]],.12,.08,.05,'#bc8f6d')}
if(coffee){const hand=hands[1];P('c',[hand[0],hand[1]+.10,hand[2]],.11,.14,.11,'#f6e4cc')}
if(options.spoon){const hand=hands[-1];const tip=[hand[0],hand[1]+.025,hand[2]+.24];bone(hand,tip,.025,'#bfc3c0','c');S(tip,.078,.027,.115,'#bfc3c0');if(options.food)S([tip[0],tip[1]+.014,tip[2]+.012],.050,.034,.064,'#ebd3ac');const bowl=hands[1];P('c',[bowl[0],bowl[1]+.09,bowl[2]],.24,.12,.24,'#e4c4ab');P('c',[bowl[0],bowl[1]+.155,bowl[2]],.215,.025,.215,'#fff1dd')}
if(id===role&&!options.detail)P('c',[0,.009,0],.50,.018,.46,'#f3d18d');
}
function animal3(type,x,z){const co={دجاجة:'#f3d9ba',بقرة:'#aa8d75',خروف:'#f0e4d0',أرنب:'#c2b1ac',قطة:'#b58e78'}[type]||'#e8d4b5',large=type==='بقرة'||type==='خروف',size=large?37:23;s(x,z,.20,size,.37,size,co);s(x,z+size*.4,.25,size*.56,.23,size*.56,co);for(let i=0;i<4;i++)s(x+(i%2===0?-1:1)*size*.25,z+(i>1?-1:1)*size*.25,.08,7,.15,8,'#866e59');if(type==='دجاجة'){s(x,z+12,.42,14,.19,15,co);s(x,z+18,.42,7,.06,6,'#d2964e');s(x,z+12,.53,6,.07,6,'#b85d55')}else if(type==='أرنب'||type==='قطة'){s(x-5,z+10,.43,6,.18,6,co);s(x+5,z+10,.43,6,.18,6,co)}}
function feedStage(t){
 const id=focusScene.actor,other=id==='asem'?'dima':'asem',phase=((Date.now()-focusScene.at)%3600+3600)%3600/3600,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},reach=phase<.34?ease(phase/.34):phase<.58?1:1-ease((phase-.58)/.42);
 dynamicModels=[];buildList=dynamicModels;
 // A separate 3D close-up stage inside the room: kitchen wall, tile floor, high chair and adult chair.
 floor(275,257,350,200,'#d5b99a');for(let i=0;i<10;i++)b(450,268+i*19,.006,350,.012,17,i%2?'#e0c8a8':'#d9bc9d');b(450,252,.87,350,1.74,7,'#e2ccb5');b(450,255,.04,350,.08,9,'#bba084');
 b(493,260,1.24,110,.75,7,'#b4916e');b(493,265,1.24,100,.65,5,'#bcd6dc');b(493,269,1.24,4,.65,4,'#f4e4ce');b(493,269,1.24,100,.035,4,'#f4e4ce');b(493,267,.87,118,.055,16,'#c5a37f');b(345,268,.44,100,.88,28,'#809375');b(345,268,.91,105,.07,31,'#e5cfb5');pot3(310,267);cyl(372,267,.99,12,.16,12,'#b78965');cyl(385,267,.98,10,.14,10,'#d7baa0');
 // parent seat oriented towards Hala
 for(const x of [361,392])for(const z of [286,319])b(x,z,.22,4,.44,4,'#9d7454');
 b(376,302,.47,39,.08,42,'#b88f70');b(357,302,.82,5,.71,43,'#b88f70');b(360,302,.90,7,.09,43,'#e4d0b8');b(376,302,.52,34,.045,37,'#e9cbb5');
 // Hala's high chair and tray
 for(const x of [475,510])for(const z of [314,348])b(x,z,.36,5,.72,5,'#b68d65');
 b(493,330,.74,43,.09,43,'#f2e4cd');b(510,330,.95,10,.43,44,'#f1dec3');b(473,330,.99,35,.06,52,'#f7ead5');b(481,310,.90,4,.18,4,'#f0e1cb');b(481,350,.90,4,.18,4,'#f0e1cb');
 const hand=[-.15+.165*reach, .81+.395*reach, .34+.38*reach],bowl=[.18,.78,.30];
 character(id,385,302,t,false,{detail:true,seated:true,yaw:1.2,hands:{'-1':hand,'1':bowl},spoon:true,food:phase<.48});
 character('hala',493,330,t,false,{detail:true,seated:true,yaw:-1.2,lift:.45,open:reach>.72&&phase<.51,bob:.012*Math.sin(t/260),hands:{'-1':[-.20,.81,.32],'1':[.20,.81,.32]}});
 character(other,567,294,t,false,{detail:true,yaw:-.26,hands:{'-1':[-.15,.70,.14],'1':[.12,.73,.17]}});
 if(software)rasterStart();for(const m of dynamicModels)draw(...m);if(software)rasterFinish();
 for(const key of Object.keys(rooms))textLabels[key].style.display='none';
 placeLabel(id,385,302,1.66);placeLabel('hala',493,330,1.67);placeLabel(other,567,294,1.80);textLabels.act.style.display='none';
 host.querySelector('.scenehint').textContent='إطعام هالة ♡ • حركة الملعقة وفتح الفم، ثم العودة للبيت';
}
function brushStage(t){
 const wave=(1-Math.cos((Date.now()-focusScene.at)/1400*Math.PI*2))/2;dynamicModels=[];buildList=dynamicModels;
 floor(275,257,350,200,'#ddc0a7');for(let i=0;i<10;i++)b(450,268+i*19,.006,350,.012,17,i%2?'#ebceaf':'#dabc9d');b(450,252,.87,350,1.74,7,'#edd3c6');
 b(350,269,.40,80,.80,28,'#b58b6c');b(350,269,.83,86,.07,34,'#e4c6a6');b(350,256,1.25,65,.70,8,'#b58b6c');b(350,263,1.25,57,.61,5,'#d8ded8');cyl(327,270,.94,13,.18,13,'#d4a1a6');cyl(368,269,.90,14,.11,14,'#f0d9bb');pot3(565,272);rug3(450,350,210,130,'#c7a0ab');
 for(const x of [424,458])for(const z of [323,356])b(x,z,.22,4,.44,4,'#a07859');b(441,340,.47,44,.08,42,'#c79f7e');b(441,322,.80,43,.67,5,'#bd9578');b(441,340,.52,40,.04,36,'#efcfcd');
 character('dima',441,340,t,false,{detail:true,seated:true,yaw:.1,hands:{'-1':[-.14,.64,.25],'1':[.14,.64,.25]},blink:wave>.96});
 character('asem',505,315,t,false,{detail:true,yaw:-.73,brush:true,hands:{'-1':[-.10,1.04+.22*(1-wave),.39],'1':[.19,.77,.15]}});
 if(software)rasterStart();for(const m of dynamicModels)draw(...m);if(software)rasterFinish();
 for(const key of Object.keys(rooms))textLabels[key].style.display='none';placeLabel('dima',441,340,1.66);placeLabel('asem',505,315,1.80);textLabels.hala.style.display='none';textLabels.act.style.display='none';
 host.querySelector('.scenehint').textContent='عاصم يسرّح شعر ديما ♡ • اضغط زر البيت للعودة';
}
window.HOME_FEED_PREVIEW=()=>{previewActor=role;previewUntil=Date.now()+11000;ignoredUntil=0};
const labels=document.createElement('div');labels.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';const controls=document.createElement('div');controls.style.cssText='position:absolute;top:10px;left:10px;display:flex;gap:5px;z-index:2';const makeButton=(label,title,fn)=>{const e=document.createElement('button');e.textContent=label;e.title=title;e.setAttribute('aria-label',title);e.style.cssText='width:35px;height:35px;border:1px solid #d4bc9c;background:#fff8e8de;border-radius:11px;font-size:17px;box-shadow:0 2px 8px #6546';e.onclick=fn;controls.append(e)};
makeButton('↶','دوران البيت لليسار',()=>angle-=Math.PI/4);makeButton('↷','دوران البيت لليمين',()=>angle+=Math.PI/4);makeButton('+','تكبير',()=>zoom=Math.min(1.6,zoom+.12));makeButton('−','تصغير',()=>zoom=Math.max(.75,zoom-.12));makeButton('⌂','إعادة المنظور',()=>{angle=.37;zoom=1;if(focusScene){ignoredUntil=focusScene.until;previewUntil=0;focusScene=null}});makeButton('▶','معاينة حركة إطعام هالة',()=>window.HOME_FEED_PREVIEW());
const textLabels={};function label3(id,text,style=''){const el=document.createElement('span');el.textContent=text;el.style.cssText='position:absolute;white-space:nowrap;transform:translate(-50%,-50%);font-size:clamp(9px,2.2vw,13px);font-weight:bold;color:#68483a;padding:2px 7px;border-radius:12px;background:#fff9ebdf;box-shadow:0 1px 3px #7653;'+style;labels.append(el);textLabels[id]=el}
for(const [id,name] of Object.entries({bed:'غرفة النوم',nursery:'غرفة هالة',living:'غرفة الجلوس',kitchen:'المطبخ',garden:'الحديقة'}))label3(id,name,'font-size:10px;background:#fff4dbbf');
for(const id of Object.keys(people))label3(id,people[id]);label3('act','♡','font-size:20px;background:#fff1e4;color:#b65e79;display:none');
original.style.display='none';host.insertBefore(surface,original);host.append(labels,controls);host.querySelector('.scenehint').textContent='اضغط على المكان للتحرك • دوّر البيت وكبّره من الأزرار';
surface.addEventListener('webglcontextlost',e=>{e.preventDefault();surface.style.display='none';labels.style.display='none';controls.style.display='none';original.style.display='block'});
const vis={dima:[...state.pos.dima],asem:[...state.pos.asem],hala:[...state.pos.hala]};
let lastPaint=0,lastState=null,lastSignature='',wasAnimating=false;function placeLabel(id,px,pz,h){const [x,z]=pos(px,pz);const [a,b]=project(x,h,z);const e=textLabels[id];e.style.left=a+'%';e.style.top=b+'%';e.style.visibility=a<2||a>98||b<2||b>98?'hidden':'visible'}
function paint(t){requestAnimationFrame(paint);if(document.hidden||surface.style.display==='none'||t-lastPaint<(software?65:32))return;const now=Date.now(),activeFeed=Object.entries(state.acts).filter(([_,a])=>['feed','brush'].includes(a.kind)&&a.until>now&&a.until!==ignoredUntil).sort((a,b)=>b[1].until-a[1].until)[0];focusScene=previewUntil>now?{actor:previewActor,kind:'feed',at:previewUntil-11000,until:previewUntil}:activeFeed?{actor:activeFeed[0],kind:activeFeed[1].kind,at:activeFeed[1].until-10000,until:activeFeed[1].until}:null;const movingNow=Object.keys(vis).some(id=>Math.hypot(vis[id][0]-state.pos[id][0],vis[id][1]-state.pos[id][1])>1),activeNow=Object.values(state.acts).some(a=>a.until>Date.now()),animating=movingNow||activeNow||!!focusScene;
const signature=[angle,zoom,role,!!focusScene,surface.clientWidth,state.plants.map(p=>Boolean(p.grown&&p.grown<=Date.now())).join(',')].join('|');
if(!animating&&!wasAnimating&&lastState===state&&signature===lastSignature)return;lastState=state;lastSignature=signature;wasAnimating=animating;lastPaint=t;if(decor!==state.decor){decor=state.decor;buildStatic()}const width=Math.round(surface.clientWidth*Math.min(software?1.15:1.6,window.devicePixelRatio||1)),height=Math.round(width*660/900);if(width>0&&(surface.width!==width||surface.height!==height)){surface.width=width;surface.height=height}if(gl){gl.viewport(0,0,surface.width,surface.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}camera();lastMesh=null;if(focusScene){if(focusScene.kind==='brush')brushStage(t);else{textLabels.hala.style.display='';feedStage(t)}return}textLabels.hala.style.display='';host.querySelector('.scenehint').textContent='اضغط على المكان للتحرك • دوّر البيت وكبّره من الأزرار';for(const key of Object.keys(rooms))textLabels[key].style.display='';for(const m of staticModels)draw(...m);dynamicModels=[];buildList=dynamicModels;
for(let i=0;i<Math.min(12,state.flowers);i++)flower3(380+i*13,480,'#db91a6');
for(let i=0;i<state.plants.length;i++){const p=state.plants[i],x=595+i%4*39,z=520+Math.floor(i/4)*44;for(let j=0;j<3;j++)s(x+(j-1)*7,z,.24,10,.30,11,'#8bb266');if(p.grown&&p.grown<=Date.now())for(let j=0;j<3;j++)s(x+(j-1)*6,z+3,.31,8,.08,8,p.key==='بندورة'?'#d76d58':'#e1b56d')}
let ai=0;for(const [type] of Object.entries(state.animals)){animal3(type,70+(ai%4)*48,570+Math.floor(ai/4)*25);ai++}
for(const id of Object.keys(vis)){const v=vis[id],p=state.pos[id];let dx=p[0]-v[0],dz=p[1]-v[1],d=Math.hypot(dx,dz),moving=d>2;if(d>1){v[0]+=dx*Math.min(1,8/d);v[1]+=dz*Math.min(1,8/d)}character(id,v[0],v[1],t,moving,{yaw:moving?Math.atan2(dx,dz):.08});placeLabel(id,v[0],v[1],id==='hala'?1.20:1.82);
textLabels[id].style.background=id===role?'#f1dfb5':'#fff8ed'}
for(const [id,[x,z,w,d]] of Object.entries(rooms))placeLabel(id,x+w/2,z+18,id==='garden'?.12:1.12);
let actionId=Object.keys(state.acts).find(id=>state.acts[id]?.until>Date.now());const bubble=textLabels.act;if(actionId){const a=state.acts[actionId],v=vis[actionId];bubble.style.display='block';bubble.textContent=({heart:'♥',brush:'🪮',coffee:'☕',clean:'✨',cook:'🍳'})[a.kind]||'♥';placeLabel('act',v[0],v[1],1.73+Math.sin(t/250)*.06)}else bubble.style.display='none';for(const m of dynamicModels)draw(...m);if(software)flushSoftware()}
requestAnimationFrame(paint);
surface.addEventListener('pointerup',e=>{if(focusScene)return;const rect=surface.getBoundingClientRect(),ux=(e.clientX-rect.left)/rect.width,uy=(e.clientY-rect.top)/rect.height;
for(const id of Object.keys(vis)){const [px,pz]=vis[id],[x,z]=pos(px,pz),[sx,sy]=project(x,id==='hala'?.65:.95,z);if(Math.abs(ux-sx/100)<.042&&Math.abs(uy-sy/100)<.075){tab=id==='hala'?'family':'care';render();return}}
const u=(ux-.5)*orthoW,v=(.5-uy)*orthoH;let p=eye.map((a,i)=>a+right[i]*u+up[i]*v);const travel=p[1]/forward[1];p=p.map((x,i)=>x-forward[i]*travel);const px=p[0]*100+450,pz=p[2]*100+330;
for(const [key,[x,z,w,d]] of Object.entries(rooms))if(px>=x&&px<=x+w&&pz>=z&&pz<=z+d){dispatch('move',{p:[Math.round(Math.max(x+25,Math.min(x+w-25,px))),Math.round(Math.max(z+70,Math.min(z+d-25,pz)))]});if(key==='nursery')tab='family';else if(key==='kitchen')tab='cook';else if(key==='garden')tab='farm';render();return}});
})();
