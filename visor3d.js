// Visor 3D propio (WebGL, sin librerías): GLB, PLY, OBJ y STL — modelos de Polycam, Scaniverse, etc.
PL.v3d=(()=>{
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;};
async function glb(buf){const dv=new DataView(buf);if(dv.getUint32(0,true)!==0x46546C67)throw Error('GLB inválido');let o=12,g=null,bo=0;
 while(o<buf.byteLength){const L=dv.getUint32(o,true),T=dv.getUint32(o+4,true);if(T===0x4E4F534A)g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,o+8,L)));else if(T===0x004E4942&&!bo)bo=o+8;o+=8+L;}
 const CT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},GT={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
 const acc=i=>{const a=g.accessors[i],bv=g.bufferViews[a.bufferView],T=CT[a.componentType],nc=NC[a.type],sz=T.BYTES_PER_ELEMENT,st=bv.byteStride||sz*nc,off=bo+(bv.byteOffset||0)+(a.byteOffset||0);let d;
  if(st===sz*nc&&off%sz===0)d=new T(buf,off,a.count*nc);else{d=new T(a.count*nc);for(let k=0;k<a.count;k++)for(let j=0;j<nc;j++)d[k*nc+j]=dv[GT[a.componentType]](off+k*st+j*sz,true);}
  return{d,nc,f:a.componentType===5121?255:a.componentType===5123?65535:1};};
 const M4=n=>{if(n.matrix)return Float32Array.from(n.matrix);const t=n.translation||[0,0,0],[x,y,z,w]=n.rotation||[0,0,0,1],s=n.scale||[1,1,1];return new Float32Array([(1-2*(y*y+z*z))*s[0],2*(x*y+z*w)*s[0],2*(x*z-y*w)*s[0],0,2*(x*y-z*w)*s[1],(1-2*(x*x+z*z))*s[1],2*(y*z+x*w)*s[1],0,2*(x*z+y*w)*s[2],2*(y*z-x*w)*s[2],(1-2*(x*x+y*y))*s[2],0,t[0],t[1],t[2],1]);};
 const tc={},timg=i=>tc[i]||(tc[i]=(async()=>{const im=g.images[g.textures[i].source];let b;if(im.bufferView!=null){const bv=g.bufferViews[im.bufferView];b=new Blob([new Uint8Array(buf,bo+(bv.byteOffset||0),bv.byteLength)],{type:im.mimeType||'image/png'});}else if(im.uri&&im.uri.startsWith('data:')){const s=atob(im.uri.split(',')[1]),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);b=new Blob([u],{type:im.uri.slice(5,im.uri.indexOf(';'))});}else return null;return createImageBitmap(b);})());
 const parts=[],prim=(pr,m)=>{const A=pr.attributes;if(A.POSITION==null||(pr.mode!=null&&pr.mode!==4&&pr.mode!==0))return;const P0=acc(A.POSITION).d,P=new Float32Array(P0.length);
  for(let k=0;k<P.length;k+=3){const x=P0[k],y=P0[k+1],z=P0[k+2];P[k]=m[0]*x+m[4]*y+m[8]*z+m[12];P[k+1]=m[1]*x+m[5]*y+m[9]*z+m[13];P[k+2]=m[2]*x+m[6]*y+m[10]*z+m[14];}
  const nv=P.length/3,idx=pr.indices!=null?acc(pr.indices).d:null;let C=null,UV=null;
  if(A.COLOR_0!=null){const c=acc(A.COLOR_0);C=new Uint8Array(nv*4);for(let k=0;k<nv;k++)for(let j=0;j<4;j++)C[k*4+j]=j<c.nc?Math.min(255,c.d[k*c.nc+j]/c.f*255):255;}
  if(A.TEXCOORD_0!=null){const u=acc(A.TEXCOORD_0);UV=new Float32Array(nv*2);for(let k=0;k<nv*2;k++)UV[k]=u.d[k]/u.f;}
  const mt=pr.material!=null?g.materials[pr.material]:null,pb=(mt&&mt.pbrMetallicRoughness)||{},ti=pb.baseColorTexture;
  parts.push({P,idx,C,UV,fac:pb.baseColorFactor||[1,1,1,1],pts:pr.mode===0,tp:ti&&UV?timg(ti.index):null});};
 const walk=(i,pm)=>{const n=g.nodes[i],m=mul(pm,M4(n));if(n.mesh!=null)g.meshes[n.mesh].primitives.forEach(p=>prim(p,m));(n.children||[]).forEach(c=>walk(c,m));};
 const I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);(g.scenes&&g.scenes.length?g.scenes[g.scene||0].nodes:g.nodes.map((_,i)=>i)).forEach(i=>walk(i,I));
 for(const p of parts)p.tex=p.tp?await p.tp:null;return parts;}
function ply(buf){const u8=new Uint8Array(buf),head=new TextDecoder().decode(u8.subarray(0,Math.min(u8.length,8192))),e=head.indexOf('end_header');if(e<0)throw Error('PLY inválido');let off=e+10;if(u8[off]===13)off++;if(u8[off]===10)off++;
 const els=[];let fmt='ascii',cur=null;head.slice(0,e).split(/\r?\n/).forEach(l=>{const w=l.trim().split(/\s+/);if(w[0]==='format')fmt=w[1];else if(w[0]==='element'){cur={n:w[1],c:+w[2],p:[]};els.push(cur);}else if(w[0]==='property'&&cur)cur.p.push(w[1]==='list'?{list:1,ct:w[2],it:w[3],name:w[4]}:{t:w[1],name:w[2]});});
 const SZ={char:1,int8:1,uchar:1,uint8:1,short:2,int16:2,ushort:2,uint16:2,int:4,int32:4,uint:4,uint32:4,float:4,float32:4,double:8,float64:8},GT={char:'Int8',int8:'Int8',uchar:'Uint8',uint8:'Uint8',short:'Int16',int16:'Int16',ushort:'Uint16',uint16:'Uint16',int:'Int32',int32:'Int32',uint:'Uint32',uint32:'Uint32',float:'Float32',float32:'Float32',double:'Float64',float64:'Float64'};
 const dv=new DataView(buf),le=fmt!=='binary_big_endian',txt=fmt==='ascii'?new TextDecoder().decode(u8.subarray(off)).split(/\r?\n/):null;let ti=0,V=null;const F=[],rd=t=>{const v=dv['get'+GT[t]](off,le);off+=SZ[t];return v;};
 for(const el of els){if(el.n==='vertex'){const np=el.p.length;V={n:el.c,np,names:el.p.map(p=>p.name),t:el.p.map(p=>p.t),d:new Float32Array(el.c*np)};for(let i=0;i<el.c;i++){if(txt){const w=txt[ti++].trim().split(/\s+/);for(let j=0;j<np;j++)V.d[i*np+j]=+w[j];}else for(let j=0;j<np;j++)V.d[i*np+j]=rd(el.p[j].t);}}
  else if(el.n==='face'){for(let i=0;i<el.c;i++){let poly=null;if(txt){const w=txt[ti++].trim().split(/\s+/).map(Number);poly=w.slice(1,1+w[0]);}else for(const p of el.p){if(p.list){const c=rd(p.ct),a=[];for(let k=0;k<c;k++)a.push(rd(p.it));if(/vertex_ind/.test(p.name))poly=a;}else rd(p.t);}if(poly)for(let k=1;k<poly.length-1;k++)F.push(poly[0],poly[k],poly[k+1]);}}
  else for(let i=0;i<el.c;i++){if(txt)ti++;else for(const p of el.p){if(p.list){const c=rd(p.ct);off+=c*SZ[p.it];}else off+=SZ[p.t];}}}
 if(!V)throw Error('PLY sin vértices');const ix=n=>V.names.indexOf(n),X=ix('x'),Y=ix('y'),Z=ix('z'),nv=V.n,P=new Float32Array(nv*3);
 for(let i=0;i<nv;i++){P[i*3]=V.d[i*V.np+X];P[i*3+1]=V.d[i*V.np+Y];P[i*3+2]=V.d[i*V.np+Z];}
 let C=null;const R=ix('red'),G=ix('green'),B=ix('blue'),A=ix('alpha');if(R>=0&&G>=0&&B>=0){C=new Uint8Array(nv*4);const fl=/float|double/.test(V.t[R])?255:1;for(let i=0;i<nv;i++){C[i*4]=V.d[i*V.np+R]*fl;C[i*4+1]=V.d[i*V.np+G]*fl;C[i*4+2]=V.d[i*V.np+B]*fl;C[i*4+3]=A>=0?V.d[i*V.np+A]*fl:255;}}
 return[{P,idx:F.length?F:null,C,UV:null,fac:[1,1,1,1],pts:!F.length}];}
function obj(txt){const P=[],C=[],F=[];let hc=false;txt.split(/\r?\n/).forEach(l=>{if(l[0]==='v'&&l[1]===' '){const w=l.trim().split(/\s+/);P.push(+w[1],+w[2],+w[3]);if(w.length>=7){hc=true;C.push(w[4]*255,w[5]*255,w[6]*255,255);}else C.push(200,200,205,255);}
 else if(l[0]==='f'&&l[1]===' '){const w=l.trim().split(/\s+/).slice(1).map(s=>{const k=parseInt(s.split('/')[0]);return k<0?P.length/3+k:k-1;});for(let k=1;k<w.length-1;k++)F.push(w[0],w[k],w[k+1]);}});
 return[{P:Float32Array.from(P),idx:F.length?F:null,C:hc?Uint8Array.from(C):null,UV:null,fac:[1,1,1,1],pts:!F.length}];}
function stl(buf){const dv=new DataView(buf),n=buf.byteLength>84?dv.getUint32(80,true):0;let P;if(84+n*50===buf.byteLength){P=new Float32Array(n*9);for(let i=0;i<n;i++)for(let j=0;j<9;j++)P[i*9+j]=dv.getFloat32(84+i*50+12+j*4,true);}else{const a=[];new TextDecoder().decode(buf).replace(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g,(m,x,y,z)=>{a.push(+x,+y,+z);return m;});P=Float32Array.from(a);}return[{P,idx:null,C:null,UV:null,fac:[1,1,1,1],pts:false}];}
function expandir(p){const n=p.idx?p.idx.length:p.P.length/3,pos=new Float32Array(n*3),nrm=new Float32Array(n*3),col=p.C?new Uint8Array(n*4):null,uv=p.UV?new Float32Array(n*2):null;
 for(let i=0;i<n;i++){const k=p.idx?p.idx[i]:i;pos[i*3]=p.P[k*3];pos[i*3+1]=p.P[k*3+1];pos[i*3+2]=p.P[k*3+2];if(col)col.set(p.C.subarray(k*4,k*4+4),i*4);if(uv){uv[i*2]=p.UV[k*2];uv[i*2+1]=p.UV[k*2+1];}}
 if(!p.pts)for(let t=0;t+2<n;t+=3){const a=[pos[t*3],pos[t*3+1],pos[t*3+2]],b=[pos[t*3+3],pos[t*3+4],pos[t*3+5]],c=[pos[t*3+6],pos[t*3+7],pos[t*3+8]],q=nm(cr(sub(b,a),sub(c,a)));for(let j=0;j<3;j++){nrm[(t+j)*3]=q[0];nrm[(t+j)*3+1]=q[1];nrm[(t+j)*3+2]=q[2];}}
 return{pos,nrm,col,uv,n,fac:p.fac,pts:p.pts,tex:p.tex};}
const VS='attribute vec3 p;attribute vec3 n;attribute vec4 c;attribute vec2 t;uniform mat4 mvp;uniform mat4 mv;uniform float ps;varying vec4 vc;varying vec2 vt;varying float vl;void main(){gl_Position=mvp*vec4(p,1.);gl_PointSize=ps;vc=c;vt=t;vl=.55+.45*abs(normalize(mat3(mv)*n).z);}';
const FS='precision mediump float;varying vec4 vc;varying vec2 vt;varying float vl;uniform sampler2D tx;uniform float ut;uniform float lit;uniform vec4 fac;void main(){vec4 b=ut>.5?texture2D(tx,vt):vc;b*=fac;gl_FragColor=vec4(b.rgb*(lit>.5?vl:1.),1.);}';
function crear(cv,ov,cb){
 const gl=cv.getContext('webgl',{antialias:true,preserveDrawingBuffer:true})||cv.getContext('experimental-webgl',{preserveDrawingBuffer:true});if(!gl)throw Error('Este dispositivo no admite WebGL');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
 const pg=gl.createProgram();gl.attachShader(pg,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,FS));['p','n','c','t'].forEach((a,i)=>gl.bindAttribLocation(pg,i,a));gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error('Shader');
 const U=n=>gl.getUniformLocation(pg,n),oc=ov.getContext('2d'),FOV=45*Math.PI/180,clamp=v=>Math.max(.25,Math.min(14,v));
 let parts=[],R=1,zup=false,mode='3d',tx=[0,0,0],dist=4.2,az=.8,el=.5,pins=[],dirty=true,raf=0;
 const cam=()=>{let e,f,u,r;if(mode==='planta'){e=[tx[0],tx[1]+dist,tx[2]];f=[0,-1,0];u=[0,0,-1];r=[1,0,0];}else{e=[tx[0]+dist*Math.cos(el)*Math.cos(az),tx[1]+dist*Math.sin(el),tx[2]+dist*Math.cos(el)*Math.sin(az)];f=nm(sub(tx,e));r=nm(cr(f,[0,1,0]));u=cr(r,f);}return{e,f,r,u,asp:cv.width/Math.max(1,cv.height)};};
 const MM=()=>zup?new Float32Array([1,0,0,0,0,0,-1,0,0,1,0,0,0,0,0,1]):new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
 const view=c=>new Float32Array([c.r[0],c.u[0],-c.f[0],0,c.r[1],c.u[1],-c.f[1],0,c.r[2],c.u[2],-c.f[2],0,-dt(c.r,c.e),-dt(c.u,c.e),dt(c.f,c.e),1]);
 const proj=c=>{const o=new Float32Array(16);if(mode==='planta'){const hh=dist*Math.tan(FOV/2),hw=hh*c.asp;o[0]=1/hw;o[5]=1/hh;o[10]=-2/100;o[15]=1;}else{const t=1/Math.tan(FOV/2),n=.02,f=100;o[0]=t/c.asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);}return o;};
 const dc=()=>window.devicePixelRatio||1,info=()=>({pins:pins.length,d:pins.length>1?Math.hypot(...sub(pins[pins.length-1],pins[pins.length-2]))*R:null});
 function draw(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h){dirty=true;return;}const d=dc();if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);ov.width=cv.width;ov.height=cv.height;}
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(.93,.945,.96,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(pg);
  const c=cam(),mv=mul(view(c),MM()),P=proj(c),mvp=mul(P,mv);gl.uniformMatrix4fv(U('mv'),false,mv);gl.uniformMatrix4fv(U('mvp'),false,mvp);gl.uniform1f(U('ps'),3*d);gl.uniform1i(U('tx'),0);
  for(const p of parts){const at=(i,b,s,t,nz)=>{if(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,t,nz,0,0);}else gl.disableVertexAttribArray(i);};
   at(0,p.bp,3,gl.FLOAT,false);at(1,p.bn,3,gl.FLOAT,false);at(2,p.bc,4,gl.UNSIGNED_BYTE,true);at(3,p.bt,2,gl.FLOAT,false);if(!p.bn)gl.vertexAttrib3f(1,0,0,1);if(!p.bc)gl.vertexAttrib4f(2,.78,.78,.8,1);if(!p.bt)gl.vertexAttrib2f(3,0,0);
   gl.uniform1f(U('ut'),p.gt?1:0);gl.uniform1f(U('lit'),p.pts?0:1);gl.uniform4fv(U('fac'),p.fac);if(p.gt){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,p.gt);}gl.drawArrays(p.pts?gl.POINTS:gl.TRIANGLES,0,p.n);}
  oc.clearRect(0,0,ov.width,ov.height);const sp=q=>{const m=mvp,x=m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],y=m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],ww=m[3]*q[0]+m[7]*q[1]+m[11]*q[2]+m[15];return[(x/ww*.5+.5)*cv.width,(1-(y/ww*.5+.5))*cv.height];};
  if(pins.length>1){const a=sp(pins[pins.length-2]),b=sp(pins[pins.length-1]),t=info().d.toFixed(2)+' m';oc.strokeStyle='#e11d48';oc.lineWidth=2*d;oc.beginPath();oc.moveTo(a[0],a[1]);oc.lineTo(b[0],b[1]);oc.stroke();oc.font='bold '+14*d+'px system-ui';oc.textAlign='left';oc.textBaseline='alphabetic';oc.lineWidth=3*d;oc.strokeStyle='#fff';oc.fillStyle='#e11d48';oc.strokeText(t,(a[0]+b[0])/2+8*d,(a[1]+b[1])/2-8*d);oc.fillText(t,(a[0]+b[0])/2+8*d,(a[1]+b[1])/2-8*d);}
  pins.forEach((q,i)=>{const s=sp(q);oc.fillStyle='#e11d48';oc.strokeStyle='#fff';oc.lineWidth=2*d;oc.beginPath();oc.arc(s[0],s[1],9*d,0,7);oc.fill();oc.stroke();oc.fillStyle='#fff';oc.font='bold '+11*d+'px system-ui';oc.textAlign='center';oc.textBaseline='middle';oc.fillText(i+1,s[0],s[1]);});}
 const loop=()=>{if(dirty){dirty=false;draw();}raf=requestAnimationFrame(loop);};loop();
 function ray(px,py){const r=cv.getBoundingClientRect(),nx=(px-r.left)/r.width*2-1,ny=1-(py-r.top)/r.height*2,c=cam();let o,d;if(mode==='planta'){const hh=dist*Math.tan(FOV/2),hw=hh*c.asp;o=[0,1,2].map(i=>c.e[i]+c.r[i]*nx*hw+c.u[i]*ny*hh);d=c.f;}else{const t=Math.tan(FOV/2);o=c.e;d=nm([0,1,2].map(i=>c.f[i]+c.r[i]*nx*t*c.asp+c.u[i]*ny*t));}
  if(zup){o=[o[0],-o[2],o[1]];d=[d[0],-d[2],d[1]];}return{o,d};}
 function hit(o,d){let best=1e9;for(const p of parts){const a=p.pos,n=p.n;if(p.pts){for(let i=0;i<n;i++){const vx=a[i*3]-o[0],vy=a[i*3+1]-o[1],vz=a[i*3+2]-o[2],t=vx*d[0]+vy*d[1]+vz*d[2];if(t<=0||t>=best)continue;const qx=vx-t*d[0],qy=vy-t*d[1],qz=vz-t*d[2];if(qx*qx+qy*qy+qz*qz<4e-4)best=t;}}
  else for(let i=0;i+2<n;i+=3){const k=i*3,e1x=a[k+3]-a[k],e1y=a[k+4]-a[k+1],e1z=a[k+5]-a[k+2],e2x=a[k+6]-a[k],e2y=a[k+7]-a[k+1],e2z=a[k+8]-a[k+2],hx=d[1]*e2z-d[2]*e2y,hy=d[2]*e2x-d[0]*e2z,hz=d[0]*e2y-d[1]*e2x,det=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(det)<1e-12)continue;const f=1/det,sx=o[0]-a[k],sy=o[1]-a[k+1],sz=o[2]-a[k+2],u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(d[0]*qx+d[1]*qy+d[2]*qz);if(v<0||u+v>1)continue;const t=f*(e2x*qx+e2y*qy+e2z*qz);if(t>1e-6&&t<best)best=t;}}
  return best<1e9?[o[0]+d[0]*best,o[1]+d[1]*best,o[2]+d[2]*best]:null;}
 const pick=(x,y)=>{const r=ray(x,y),h=hit(r.o,r.d);if(h){pins.push(h);dirty=true;cb&&cb();}};
 const pan=(dx,dy)=>{const c=cam(),s=2*dist*Math.tan(FOV/2)/Math.max(1,cv.clientHeight);for(let i=0;i<3;i++)tx[i]+=-c.r[i]*dx*s+c.u[i]*dy*s;};
 const ptr=new Map();let down=null;
 cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch(x){}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});down={x:e.clientX,y:e.clientY,t:Date.now(),moved:false,n:ptr.size};});
 cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p||!down)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(ptr.size===1){if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down.moved=true;if(down.moved){if(mode==='planta')pan(dx,dy);else{az-=dx*.008;el=Math.max(-1.45,Math.min(1.45,el+dy*.008));}}}
  else if(ptr.size===2){const o=[...ptr.entries()].find(([k])=>k!==e.pointerId)[1],d0=Math.hypot(p.x-o.x,p.y-o.y),d1=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(d1>0)dist=clamp(dist*d0/d1);pan(dx/2,dy/2);down.moved=true;}
  p.x=e.clientX;p.y=e.clientY;dirty=true;});
 cv.addEventListener('pointerup',e=>{if(down&&!down.moved&&down.n===1&&Date.now()-down.t<600)pick(e.clientX,e.clientY);ptr.delete(e.pointerId);if(!ptr.size)down=null;});
 cv.addEventListener('pointercancel',e=>{ptr.delete(e.pointerId);down=null;});
 cv.addEventListener('wheel',e=>{e.preventDefault();dist=clamp(dist*Math.exp(e.deltaY*.001));dirty=true;},{passive:false});
 const buf=a=>{if(!a)return null;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return b;};
 const libre=()=>{parts.forEach(p=>{[p.bp,p.bn,p.bc,p.bt].forEach(b=>b&&gl.deleteBuffer(b));p.gt&&gl.deleteTexture(p.gt);});parts=[];};
 async function cargar(file){const b0=await file.arrayBuffer(),ext=(file.name.split('.').pop()||'').toLowerCase();let raw;
  if(ext==='glb')raw=await glb(b0);else if(ext==='ply')raw=ply(b0);else if(ext==='obj')raw=obj(new TextDecoder().decode(b0));else if(ext==='stl')raw=stl(b0);else throw Error('Formato no admitido (usa GLB, PLY, OBJ o STL)');
  const ex=raw.map(expandir).filter(p=>p.n>0);if(!ex.length)throw Error('El modelo está vacío');
  const mn=[1e30,1e30,1e30],mx=[-1e30,-1e30,-1e30];ex.forEach(p=>{for(let i=0;i<p.pos.length;i+=3)for(let j=0;j<3;j++){const v=p.pos[i+j];if(v<mn[j])mn[j]=v;if(v>mx[j])mx[j]=v;}});
  const c=[0,1,2].map(j=>(mn[j]+mx[j])/2);R=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/2||1;libre();let tris=0,pts=0;const MX=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  ex.forEach(p=>{for(let i=0;i<p.pos.length;i+=3)for(let j=0;j<3;j++)p.pos[i+j]=(p.pos[i+j]-c[j])/R;p.bp=buf(p.pos);p.bn=p.pts?null:buf(p.nrm);p.bc=buf(p.col);p.bt=p.tex?buf(p.uv):null;
   if(p.tex){let im=p.tex;if(im.width>MX||im.height>MX){const k=Math.min(MX/im.width,MX/im.height),cc=document.createElement('canvas');cc.width=im.width*k|0;cc.height=im.height*k|0;cc.getContext('2d').drawImage(im,0,0,cc.width,cc.height);im=cc;}
    p.gt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,p.gt);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));}
   if(p.pts)pts+=p.n;else tris+=p.n/3;parts.push(p);});
  pins=[];tx=[0,0,0];dist=4.2;az=.8;el=.5;mode='3d';zup=false;dirty=true;cb&&cb();return{tris:Math.round(tris),pts};}
 return{cargar,info,modo:m=>{if(m){mode=m;dist=m==='planta'?3.2:4.2;tx=[0,0,0];dirty=true;}return mode;},zup:()=>{zup=!zup;pins=[];dirty=true;cb&&cb();},deshacer:()=>{pins.pop();dirty=true;cb&&cb();},limpiar:()=>{pins=[];dirty=true;cb&&cb();},
  captura:()=>{draw();const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');x.drawImage(cv,0,0);x.drawImage(ov,0,0);return c;},destruir:()=>{cancelAnimationFrame(raf);libre();}};}
return{crear};})();
