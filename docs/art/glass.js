// Stained glass: shapes are cut into panes, and lead runs wherever two panes meet.
const Q=2,WW=1920,HH=1080,GW=WW*Q,GH=HH*Q;let ID,PANES,shapeNo;
const mc=new OffscreenCanvas(GW,GH),mx=mc.getContext('2d',{willReadFrequently:true});
const hsh=(a,b=0)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b+0x7f4a7c15,0xc2b2ae35);h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return(h>>>0)/4294967296};
const cut={none:()=>0,
 brick:(w,h,j=.25)=>(x,y)=>{const r=Math.floor(y/h),o=(r&1)*w/2,c=Math.floor((x+o+(hsh(r,Math.floor((x+o)/w))-.5)*w*j*0)/w);return(r+64)*97+c+64},
 strip:(a,w)=>{const c=Math.cos(a),s=Math.sin(a);return(x,y)=>Math.floor((x*c+y*s)/w)+2000},
 fan:(cx,cy,n,rr)=>(x,y)=>{const d=Math.hypot(x-cx,y-cy);let r=0;while(r<rr.length&&d>rr[r])r++;const m=r===0?1:n*(r>2?2:1);return r*131+Math.floor((Math.atan2(y-cy,x-cx)/6.28319+1+(r&1)*.5/m)*m)%m},
 shard:(g,sd=1)=>(x,y)=>{const i=Math.floor(x/g),j=Math.floor(y/g);let b=1e9,k=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const n=(i+u+90)*211+(j+v+90),px=(i+u+.15+.7*hsh(n,sd))*g,py=(j+v+.15+.7*hsh(n,sd+9))*g,d=(x-px)**2+(y-py)**2;if(d<b){b=d;k=n}}return k}};
// o: cols, lit, cut, out (lead around it), inn (lead inside), local (cut in its own coordinates), kind
function pane(p,o){const q=curve(p,true,!o.smooth);const s=++shapeNo;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of q){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}a=Math.max(0,Math.floor(a*Q)-1);b=Math.max(0,Math.floor(b*Q)-1);c=Math.min(GW,Math.ceil(c*Q)+1);d=Math.min(GH,Math.ceil(d*Q)+1);if(c<=a||d<=b)return;
 mx.clearRect(a,b,c-a,d-b);mx.fillStyle='#000';mx.beginPath();q.forEach(([x,y],i)=>i?mx.lineTo(x*Q,y*Q):mx.moveTo(x*Q,y*Q));mx.closePath();mx.fill();const im=mx.getImageData(a,b,c-a,d-b).data,f=o.cut||cut.none,w=c-a,m=new Map(),t=T,cs=Math.cos(-t.r),sn=Math.sin(-t.r);
 for(let y=b;y<d;y++)for(let x=a;x<c;x++){if(im[((y-b)*w+x-a)*4+3]<128)continue;let X=x/Q,Y=y/Q;if(o.local){const dx=(X-t.x)/t.s,dy=(Y-t.y)/t.s;X=(dx*cs-dy*sn)*t.f;Y=dx*sn+dy*cs}const k=f(X,Y);let id=m.get(k);if(id===undefined){id=PANES.length;const h=hsh(s,k),cc=hex(o.cols[Math.floor(h*o.cols.length)]),j=.86+.28*hsh(k,s+5);PANES.push({c:cc.map(v=>v*j),lit:typeof o.lit==='function'?null:(o.lit??.5),lf:typeof o.lit==='function'?o.lit:null,s,out:(o.out??5)*(o.scaled?t.s:1),inn:(o.inn??2.6)*(o.scaled?t.s:1),l:o.l||0,a:hsh(k,s+3)*3.14,ox:hsh(k,s)*500,oy:hsh(s,k+1)*500,x:0,y:0,n:0,sm:o.sm||0,gold:o.gold||0});m.set(k,id)}const P=PANES[id];P.x+=x/Q;P.y+=y/Q;P.n++;ID[y*GW+x]=id}}
function shade(prog){const n=GW*GH,seed=new Int32Array(n).fill(-1),wd=new Float32Array(n);
 for(const p of PANES){p.x/=p.n||1;p.y/=p.n||1;if(p.lf)p.lit=p.lf(p.x,p.y)}
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const i=y*GW+x,a=ID[i];let w=0;for(const[u,v]of[[1,0],[0,1],[-1,0],[0,-1]]){const X=x+u,Y=y+v;if(X<0||Y<0||X>=GW||Y>=GH)continue;const b=ID[Y*GW+X];if(b!==a){const A=PANES[a],B=PANES[b];w=Math.max(w,A.s===B.s?A.inn:(A.s>B.s?A.out:B.out))}}if(w){seed[i]=i;wd[i]=w}}
 // nearest lead line for every pixel
 const dd=(i,x,y)=>{const s=seed[i];if(s<0)return 1e12;const X=s%GW,Y=(s/GW)|0;return Math.hypot(X-x,Y-y)-wd[s]*Q*.5};
 const pass=(ys,xs,nb)=>{for(const y of ys())for(const x of xs()){const i=y*GW+x;let b=dd(i,x,y),k=seed[i];for(const[u,v]of nb){const X=x+u,Y=y+v;if(X<0||Y<0||X>=GW||Y>=GH)continue;const j=Y*GW+X;if(seed[j]<0||seed[j]===k)continue;const e=dd(j,x,y);if(e<b){b=e;k=seed[j]}}seed[i]=k}};
 const up=n=>function*(){for(let i=0;i<n;i++)yield i},dn=n=>function*(){for(let i=n-1;i>=0;i--)yield i};
 pass(up(GH),up(GW),[[-1,0],[0,-1],[-1,-1],[1,-1]]);pass(dn(GH),dn(GW),[[1,0],[0,1],[1,1],[-1,1]]);
 const nm=new Float32Array(WW*HH*3),al=new Float32Array(WW*HH);const out=new Float32Array(WW*HH*3),em=new Float32Array(WW*HH*3);
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const i=y*GW+x,P=PANES[ID[i]],s=seed[i],X=x/Q,Y=y/Q;let dx=x-s%GW,dy=y-((s/GW)|0);const D=Math.hypot(dx,dy)/Q,h=wd[s]*.5,j=(((y/Q)|0)*WW+((x/Q)|0))*3;const t=D-h;
  const ca=Math.cos(P.a),sa=Math.sin(P.a),u=X*ca+Y*sa,v=Y*ca-X*sa;const st=sm(mid,u*.35+P.ox+2048,v*1.5+P.oy+2048),cl2=sm(low,X*1.1+P.ox+2048,Y*1.1+P.oy+2048),gr=sm(fine,X+P.ox,Y+P.oy);
  const k=P.sm;let g=1+(st-.5)*lerp(1.1,.25,k)+(cl2-.5)*lerp(1.3,.5,k)+(gr-.5)*lerp(.34,.12,k);if(!k&&gr>.7)g+=.5*(gr-.7)/.3;
  const edge=lerp(.55,1,Math.min(1,Math.max(0,t)/lerp(15,7,k))),bev=t>0&&t<1.6?(.5-.5*(dx+dy)/(Math.abs(dx)+Math.abs(dy)+1e-6))*.35:0;
  const L=P.lit*g*edge+bev*P.lit;const aa=Math.max(0,Math.min(1,t*Q*.5+.5));const hi=Math.max(0,-(dx*.6+dy*.8)/(Q*(h||1)));const ld=.045+.16*Math.pow(hi,2)*(P.l?.35:1);
  if(ID[i]||t<0)al[j/3]+=1/(Q*Q);{const m=Math.hypot(dx,dy)||1,b=t<0?Math.min(1,D/(h||1)):Math.max(0,1-t/7)*.6,sg=t<0?1:-1;nm[j]+=(sg*dx/m*b+(st-.5)*1.1)/(Q*Q);nm[j+1]+=(sg*dy/m*b+(cl2-.5)*1.1)/(Q*Q);nm[j+2]+=aa/(Q*Q)}
  for(let z=0;z<3;z++){const hot=Math.max(0,L-.85)*.55;const c=P.c[z]*L+hot*(.12+P.c[z]*.8);const lead=[ld*.95,ld*.86,ld*1.25][z];const q=(lead*(1-aa)+c*aa)/(Q*Q);out[j+z]+=q;if(P.lit>.62)em[j+z]+=c*aa*Math.min(1,(P.lit-.62)*2)/(Q*Q)}}
 return{out,em,nm,al}}
const lerp=(a,b,t)=>a+(b-a)*t;
function boxB(a,r){let s=a;for(let k=0;k<2;k++)for(const ax of[0,1]){const o=new Float32Array(a.length),N=ax?HH:WW,M=ax?WW:HH,st=ax?WW*3:3,sl=ax?3:WW*3;for(let m=0;m<M;m++)for(let z=0;z<3;z++){const b=m*sl+z;let v=0;for(let i=0;i<=r;i++)v+=s[b+Math.min(N-1,i)*st];for(let i=0;i<N;i++){o[b+i*st]=v/(2*r+1);if(i+r+1<N)v+=s[b+(i+r+1)*st];if(i-r>=0)v-=s[b+(i-r)*st]}}s=o}return s}
function show(b,lights=[]){const px=[0,0,0],g1=boxB(b.em,9),g2=boxB(b.em,54);const c=document.querySelector('canvas');c.width=WW;c.height=HH;const x=c.getContext('2d'),im=x.createImageData(WW,HH);for(let Y=0;Y<HH;Y++)for(let X=0;X<WW;X++){const i=Y*WW+X;let lr=0,lg=0,lb=0;for(const l of lights){const f=l(X,Y);if(f){lr+=f[0];lg+=f[1];lb+=f[2]}}for(let z=0;z<3;z++){const j=i*3+z,l=[lr,lg,lb][z];let v=b.out[j]*(1+l*1.6)+g1[j]*.2+g2[j]*.3+l*.03;px[z]=1-Math.exp(-v*1.42)}const Lm=px[0]*.3+px[1]*.55+px[2]*.15;for(let z=0;z<3;z++)im.data[i*4+z]=255*Math.pow(Math.max(0,Math.min(1,Lm+(px[z]-Lm)*1.5)),.95);im.data[i*4+3]=255}x.putImageData(im,0,0)}
