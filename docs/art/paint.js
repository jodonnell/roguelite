let LAST=null;
let W,H,buf,seed=7;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const N=512;function mk(base,oct){const o=new Float32Array(N*N);let amp=1,tot=0;for(let k=0;k<oct;k++){const n=base<<k;if(n>N)break;const g=new Float32Array(n*n).map(R);const s=n/N;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let fx=x*s,fy=y*s,i=fx|0,j=fy|0;let u=fx-i,v=fy-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const i1=(i+1)%n,j1=(j+1)%n;o[y*N+x]+=amp*((g[j*n+i]*(1-u)+g[j*n+i1]*u)*(1-v)+(g[j1*n+i]*(1-u)+g[j1*n+i1]*u)*v)}tot+=amp;amp*=.55}for(let i=0;i<o.length;i++){o[i]/=tot}return o}
const low=mk(4,6),mid=mk(16,5),fine=mk(128,3);
const sm=(t,x,y)=>t[((y|0)&511)*N+((x|0)&511)];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const PAPER=[.985,.962,.905];
function init(w,h){W=w;H=h;buf=new Float32Array(w*h*3);for(let i=0;i<w*h;i++)for(let k=0;k<3;k++)buf[i*3+k]=PAPER[k]}
let T={x:0,y:0,s:1,f:1,r:0};const at=(x,y,s,f=1,r=0)=>T={x,y,s,f,r};const off=()=>T={x:0,y:0,s:1,f:1,r:0};
const tp=(x,y)=>{x*=T.f;const c=Math.cos(T.r),q=Math.sin(T.r);return[T.x+(x*c-y*q)*T.s,T.y+(x*q+y*c)*T.s]};
function curve(p,closed,sharp){const q=[];for(let i=0;i<p.length;i+=2)q.push(tp(p[i],p[i+1]));const n=q.length,o=[];const g=i=>closed?q[(i+n)%n]:q[Math.max(0,Math.min(n-1,i))];for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);const L=Math.hypot(c[0]-b[0],c[1]-b[1]),m=Math.max(2,Math.ceil(L/6));for(let k=0;k<m;k++){const t=k/m;if(sharp){o.push([b[0]+(c[0]-b[0])*t,b[1]+(c[1]-b[1])*t]);continue}const f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}if(!closed)o.push(q[n-1]);return o}
const cv=()=>{const c=new OffscreenCanvas(1,1);return c};const A=cv(),B=cv();const ac=A.getContext('2d',{willReadFrequently:true}),bc=B.getContext('2d',{willReadFrequently:true});
function lay(draw,b,o){const pad=(o.blur||0)*3+16;const x0=Math.max(0,Math.floor(b[0]-pad)),y0=Math.max(0,Math.floor(b[1]-pad)),x1=Math.min(W,Math.ceil(b[2]+pad)),y1=Math.min(H,Math.ceil(b[3]+pad));const w=x1-x0,h=y1-y0;if(w<1||h<1)return;
A.width=B.width=w;A.height=B.height=h;ac.filter=o.blur?`blur(${o.blur}px)`:'none';ac.translate(-x0,-y0);ac.fillStyle=ac.strokeStyle='#000';ac.lineCap=ac.lineJoin='round';draw(ac);
const er=o.er||Math.max(2,Math.min(7,3.2*T.s+1.5));bc.filter=`blur(${er}px)`;bc.drawImage(A,0,0);const m=ac.getImageData(0,0,w,h).data,mb=bc.getImageData(0,0,w,h).data;
const c1=hex(o.c),c2=hex(o.c2||o.c),a=o.a??.75,ed=o.edge??.55,li=o.lift??0,gr=o.g??.35,va=o.v??.8;const ox=R()*512|0,oy=R()*512|0;const sc=o.ns||Math.max(.6,1.6/Math.sqrt(T.s));
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4+3;const k=m[i]/255;if(k<.004)continue;const X0=x+x0,Y0=y+y0,j=(Y0*W+X0)*3;const wx=sm(mid,X0*.6+oy,Y0*.6)-.5,wy=sm(mid,X0*.6,Y0*.6+ox)-.5;const X=X0+wx*70/sc+2048,Y=Y0+wy*70/sc+2048;const n1=sm(low,X*sc+ox,Y*sc+oy),n2=sm(low,X*sc*.8+oy,Y*sc*.8+ox),f=sm(fine,X0,Y0),md=sm(mid,X+ox,Y+oy);
let d=a*(1+va*(n1-.5)*2)+(k-mb[i]/255)*ed*1.5*(.5+md)+(f-.5)*gr;if(o.bloom){const e=n1-.52;if(e>0&&e<.05)d+=o.bloom*(1-e/.05)*.4}d=Math.max(0,Math.min(1,d))*k;let q=o.grad?Math.max(0,Math.min(1,(o.grad==='x'?x/w:y/h)+(n2-.5)*.7)):Math.max(0,Math.min(1,(n2-.5)*2.6+.5));
for(let z=0;z<3;z++){let v=buf[j+z];if(li)v+=(PAPER[z]-v)*k*li;if(!o.only)v*=1-d+d*(c1[z]+(c2[z]-c1[z])*q);buf[j+z]=v}}}
function bb(p,e=0){let b=[1e9,1e9,-1e9,-1e9];for(const[x,y]of p){b[0]=Math.min(b[0],x-e);b[1]=Math.min(b[1],y-e);b[2]=Math.max(b[2],x+e);b[3]=Math.max(b[3],y+e)}return b}
function wash(p,o={}){const q=curve(p,true,o.sharp);const w=(o.wob??1.4)*Math.min(2,.6+T.s*.6);const s=R()*512;for(const t of q){const a=sm(mid,t[0]*1.7+s,t[1]*1.7),b=sm(mid,t[0]*1.7,t[1]*1.7+s);t[0]+=(a-.5)*w*5;t[1]+=(b-.5)*w*5}if(!o.clip)LAST=q;const cl=o.clip;lay(c=>{if(cl){c.beginPath();cl.forEach((t,i)=>i?c.lineTo(...t):c.moveTo(...t));c.clip()}c.beginPath();q.forEach((t,i)=>i?c.lineTo(...t):c.moveTo(...t));c.fill()},bb(q),o)}
function brush(p,w,o={}){const q=curve(p,false);const n=q.length,ww=w*T.s;const s=R()*512;lay(c=>{for(let i=0;i<n-1;i++){const t=i/(n-1);const tap=o.tap===0?1:Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,(t*.94+.03)))),o.tap??.5);c.lineWidth=Math.max(.5,ww*tap*(.75+.5*sm(mid,i*5+s,s)));c.beginPath();c.moveTo(...q[i]);c.lineTo(...q[i+1]);c.stroke()}},bb(q,ww),{a:.85,edge:.2,v:.35,...o})}
const ink=(p,w=1.6,o={})=>brush(p,w,{c:'#3b2f3a',a:.72,...o});
const ell=(x,y,a,b,n=10)=>{const p=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;p.push(x+Math.cos(t)*a,y+Math.sin(t)*b)}return p};
const dot=(x,y,r,o)=>wash(ell(x,y,r,r,8),{wob:.4,...o});
function glow(x,y,r,c,a=.4){wash(ell(x,y,r*.5,r*.5),{only:1,c,lift:a,blur:r*T.s*.25});wash(ell(x,y,r*.6,r*.6),{c,a:.3,blur:r*T.s*.25,edge:0})}
function spat(x,y,r,n,c){for(let i=0;i<n;i++){const t=R()*7,d=r*Math.sqrt(R());dot(x+Math.cos(t)*d,y+Math.sin(t)*d,.8+R()*R()*4,{c,a:.4+R()*.3})}}
function finish(){const c=document.querySelector('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H);for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X;const e=(sm(fine,X,Y)-sm(fine,X+1,Y+1))*.16;for(let k=0;k<3;k++)im.data[i*4+k]=Math.max(0,Math.min(255,(buf[i*3+k]*(1+e))*255));im.data[i*4+3]=255}x.putImageData(im,0,0)}
