const V={wall:['#232a6a','#2c2f78','#34307a','#1f3a72','#3c2f74'],stone:['#4a4f9a','#5a55a6','#46609c','#6a5aa8'],gold:['#f2b236','#ffcc55','#e89a28'],sea:['#1f9a94','#2fb5a0','#1a7f92'],rose:['#d8385a','#e8566a','#b8284e'],amber:['#ff9a2e','#ffb84a','#ff7f2a'],cream:['#fff0c4','#ffe6a6'],leaf:['#4fae5a','#86c04a','#2f9a6e','#b8cc4a']};
const box=(x,y,w,h)=>[x,y,x+w,y,x+w,y+h,x,y+h];
const lancet=(x,y,w,h)=>{const p=[x-w/2,y],top=y-h+w*.866;for(let i=0;i<=14;i++){const a=i/14*1.0472;p.push(x-w/2+w*(1-Math.cos(a)),top-w*Math.sin(a))}for(let i=13;i>=0;i--){const a=i/14*1.0472;p.push(x+w/2-w*(1-Math.cos(a)),top-w*Math.sin(a))}p.push(x+w/2,y);return p};
const bellP=(x,y,s)=>[x-20*s,y,x-15*s,y-7*s,x-12*s,y-26*s,x-7*s,y-36*s,x,y-39*s,x+7*s,y-36*s,x+12*s,y-26*s,x+15*s,y-7*s,x+20*s,y];
function limbP(p,w){const q=[];for(let i=0;i<p.length;i+=2){const a=[p[Math.max(0,i-2)],p[Math.max(0,i-2)+1]],b=[p[Math.min(p.length-2,i+2)],p[Math.min(p.length-2,i+2)+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,r=w[i/2];q.push([p[i]-(b[1]-a[1])/L*r,p[i+1]+(b[0]-a[0])/L*r,p[i]+(b[1]-a[1])/L*r,p[i+1]-(b[0]-a[0])/L*r])}return[...q.flatMap(v=>[v[0],v[1]]),...q.reverse().flatMap(v=>[v[2],v[3]])]}
const C=(p,c,o={})=>pane(p,{cols:[c],lit:.92,out:5.5,inn:3,sm:.75,smooth:1,scaled:1,local:1,...o});
function bellguard(){ // the same silhouette, cut from glass
 C([-20,-94,-64,-92,-122,-108,-106,-84,-132,-66,-94,-58,-98,-34,-56,-40,-24,-34],'#ffb52e',{cut:cut.strip(1.3,26)});
 C([-14,-46,-30,-34,-52,-22,-58,-6,-60,2,-24,2,-26,-6,-12,-22],'#8a4a30');C([10,-46,34,-34,38,-18,58,-8,60,2,26,2,20,-20],'#a55c3a');
 C(limbP([-20,-84,-42,-86,-46,-70],[12,12,10]),'#1f8f8c');
 {const o=T;const[a,b]=tp(66,-64);T={...o,x:a,y:b,r:o.r+1.62*o.f};C([-15,-22,-20,-120,-17,-158,6,-190,20,-150,21,-22],'#e4f2ff',{lit:1.05,cut:(x,y)=>x<0?1:2});C([-34,-25,34,-25,30,-11,-30,-11],'#ffc23a',{smooth:0});T=o}
 C([-34,-96,34,-96,42,-46,34,-24,-32,-24,-40,-46],'#23a59a',{cut:(x,y)=>x<-8?1:2});C([-41,-53,41,-53,40,-38,-40,-38],'#7a3f2a',{smooth:0});C([-10,-57,11,-57,11,-34,-10,-34],'#ffcf4a',{smooth:0,lit:1.1});
 C(limbP([22,-84,48,-82,64,-66],[13,12,9]),'#2bb5a6');C(ell(66,-64,11,10.5),'#a8683f');C(ell(-46,-66,10.5,10),'#a8683f');
 {const o=T;const[a,b]=tp(10,-88);T={...o,x:a,y:b,r:o.r+.12*o.f};
  C([-11,-104,-15,-126,4,-138,23,-126,19,-104,9,-104,11,-121,4,-126,-4,-121,-2,-104],'#ffcf4a');
  C([-50,-14,-42,-60,-28,-96,4,-108,36,-96,50,-60,57,-14],'#e39a35',{cut:(x,y)=>(y<-64?0:3)+(x<-20?0:x<30?1:2)});C([-66,4,-52,-17,4,-10,58,-17,74,4,4,12],'#b8702c',{cut:(x,y)=>Math.floor(x/27)});
  C([-6,-58,56,-58,58,-31,-8,-29],'#1a1030',{lit:.5});C([3,-51,24,-44,22,-35,6,-36],'#ffe27a',{lit:1.7,out:2});C([33,-44,51,-51,49,-36,35,-35],'#ffe27a',{lit:1.7,out:2});T=o}}
function beetle2(){
 for(const[x,f]of[[-70,-1],[-28,-1],[26,1],[58,1]])C([x-9,-40,x+9,-40,x+f*14+8,-16,x+f*12+13,3,x+f*12-9,3,x+f*6-6,-18],'#8a3a72');
 for(const[x,y,h]of[[-76,-84,26],[-50,-112,40],[-14,-128,54],[24,-120,36],[50,-98,24]]){C([x-10,y+26,x-10,y-h,x+10,y-h,x+10,y+26],'#fff0c4',{smooth:0});C([x-9,y-h-4,x-7,y-h-17,x,y-h-38,x+8,y-h-16,x+7,y-h-4],'#ffa92e',{lit:1.7,out:3})}
 C([-108,-30,-106,-76,-76,-116,-24,-138,30,-126,66,-92,78,-54,70,-24,0,-18,-80,-18],'#c22a48',{cut:cut.fan(-14,-70,6,[24,58]),inn:3.6});
 for(const[x,y,r]of[[-62,-56,15],[34,-60,15],[-14,-70,21]]){C(ell(x,y,r,r*1.12),'#ffbe3a',{lit:1.15,out:3.4});C(ell(x,y,r*.45,r*.5),'#4a1038',{lit:.6,out:2})}
 C([-96,-88,-78,-118,-26,-146,30,-134,64,-94,50,-88,42,-106,30,-110,26,-88,14,-86,10,-114,-10,-118,-16,-98,-30,-96,-32,-114,-50,-108,-56,-82,-68,-80,-72,-98],'#ffedb8',{lit:1});
 C([54,-82,92,-100,126,-80,132,-46,108,-22,64,-26,52,-52],'#6a3f9a',{cut:(x,y)=>y<-68?1:2});C([98,-90,108,-124,144,-146,134,-116,140,-94,122,-76],'#ffc23a',{lit:1.05});C([112,-42,146,-52,160,-22,138,-32,118,-20],'#fff0c4');
 C([76,-76,100,-66,97,-50,80,-54],'#ffd23a',{lit:1.7,out:2.6});C([106,-65,125,-75,123,-55,108,-51],'#ffd23a',{lit:1.7,out:2.6})}
function biter2(c,c2){for(let i=4;i>=0;i--){const a=-2.6+i*.3,l=118-i*10,x=-34+Math.cos(a)*l,y=-14+Math.sin(a)*l,nx=-Math.sin(a)*19,ny=Math.cos(a)*19;C([-30,-12,(x-34)/2+nx*.8,(y-14)/2+ny*.8,x+nx*.6,y+ny*.6,x-nx*.4,y-ny*.4,(x-34)/2-nx*.6,(y-14)/2-ny*.6],i%2?'#fff0c4':'#ffdf9a',{lit:.95,out:3.6})}
 C([-46,-8,60,-60,78,-30,72,30,-30,20],'#3a0f3c',{lit:.45,smooth:0});C([-22,8,16,-6,52,4,86,-4,98,18,80,14,50,22,14,14],'#ff4a5e',{out:3.4});
 for(let i=0;i<5;i++){const x=-6+i*17,y=-10-i*8.6;C([x-8,y+3,x+8,y-5,x+5,y+21],'#ffffff',{smooth:0,out:2.6,lit:1.05});C([x-6,17+i*3.4,x+9,20+i*3.4,x+4,0+i*3.4],'#ffffff',{smooth:0,out:2.6,lit:1.05})}
 C([-62,-10,-52,-30,56,-88,72,-82,78,-60,66,-54,-44,-2],c,{smooth:0,cut:cut.strip(0,44)});C([-54,22,-44,18,68,42,80,54,70,66,54,66,-50,42],c,{smooth:0,cut:cut.strip(0,44)});C([-46,-22,-68,-12,-74,8,-66,32,-44,38,-34,8],c2);
 for(const q of[[54,-88,74,-82,80,-60,60,-56],[56,39,82,54,70,66,50,64]])C(q,'#ffc23a',{smooth:0,lit:1.05,out:3.6});C(ell(12,-54,15,16),'#ffcf4a',{lit:1.1});C(ell(14,-52,8.5,9.5),'#fff8e0',{lit:1.2,out:2});C(ell(17,-51,4,4.6),'#c01838',{lit:1,out:1.6})}
function chapel(lost){init(8,8);ID=new Int32Array(GW*GH);PANES=[];shapeNo=0;off();const f=lost?.0:1;
 const far=(x,y)=>(.34+.34*Math.exp(-((x-1080)**2/420000+(y-430)**2/200000)))*(lost?.5:1);
 pane(box(-5,-5,1930,1090),{cols:V.wall,lit:far,cut:cut.shard(118,3),inn:2,l:1});
 // blind arches along the nave, far off
 for(const x of[150,390,1530,1770]){pane(lancet(x,900,190,700),{cols:['#2f5f9a','#3a4fa0','#2f7a9a','#4a4aa8'],lit:(X,Y)=>far(X,Y)*1.25,cut:cut.brick(64,92),inn:2,out:5,l:1});pane(lancet(x,900,96,560),{cols:['#1f2560','#262a6c'],lit:(X,Y)=>far(X,Y),cut:cut.brick(48,140),inn:1.8,out:4,l:1})}
 for(const x of[30,270,655,1505,1650,1895]){pane(box(x-24,150,48,800),{cols:V.stone,lit:(X,Y)=>far(X,Y)*1.35,cut:cut.brick(48,86),inn:2.2,out:5,l:1});pane([x-44,150,x+44,150,x+30,196,x-30,196],{cols:['#c98a2a'],lit:lost?.3:.7,out:4})}
 // the great window: a tree that grows bells
 const wx=1080,wy=850,ww=760,wh=790,on=v=>lost?(typeof v==='function'?((x,y)=>v(x,y)*.16):v*.16):v;
 pane(lancet(wx,wy+22,ww+56,wh+50),{cols:['#8a6a2e','#a07a34','#6f5a3a'],lit:lost?.35:.75,cut:cut.fan(wx,430,26,[10]),inn:3,out:8});
 pane(lancet(wx,wy,ww,wh),{cols:['#58c4d8','#7ad2d2','#4aa6d8','#9adcc8','#f2d68a','#ffc98a'],lit:on((x,y)=>1.02+.4*Math.exp(-((x-wx)**2+(y-330)**2)/52000)),cut:cut.fan(wx,330,14,[96,190,290,400,520]),inn:3.6,out:9});
 pane(ell(wx,330,96,96,26),{cols:['#ffe9a0'],lit:on(1.7),cut:cut.fan(wx,330,10,[40]),inn:3,smooth:1,out:6});
 pane([wx-380,860,wx-380,700,wx-250,650,wx-120,690,wx,640,wx+150,690,wx+270,640,wx+380,700,wx+380,860],{cols:V.leaf,lit:on(.85),cut:cut.shard(82,8),inn:3.4,out:6,smooth:0});
 const bark={cols:['#8a4a7a','#a85a72','#74407e'],lit:on(.95),inn:3,out:6,smooth:1};
 pane([wx-76,810,wx-34,700,wx-30,560,wx-20,430,wx+22,430,wx+32,560,wx+38,700,wx+84,810,wx+20,790,wx-20,790],{...bark,cut:cut.brick(400,58)});
 for(const[p,w]of[[[0,560,-90,470,-190,440,-270,470],[22,18,12,5]],[[0,480,-80,360,-170,290,-210,230],[20,16,11,5]],[[4,560,100,480,200,452,280,486],[22,18,12,5]],[[4,470,86,360,170,300,214,236],[20,16,11,5]],[[0,440,-14,330,14,230,4,170],[20,15,10,4]]])pane(limbP(p.map((v,i)=>i%2?v:v+wx),w),{...bark,cut:cut.strip(.6,70)});
 for(const[x,y,r]of[[-262,420,58],[-206,262,58],[-112,176,52],[4,140,52],[118,178,52],[212,266,58],[272,430,58],[-120,300,42],[126,306,42],[-196,356,36],[204,366,36]])pane(ell(wx+x,y,r*1.25,r,12),{cols:V.leaf,lit:on(1),cut:cut.fan(wx+x,y+r*.2,6,[r*.3]),inn:2.8,out:5,smooth:1});
 for(const[x,y,s]of[[-268,560,1.7],[-176,470,1.3],[-92,560,1.5],[106,580,1.6],[186,480,1.3],[278,574,1.7],[-206,300,1],[212,306,1],[0,262,1.1]]){pane(box(wx+x-1.5,y-39*s-26,3,28),{cols:['#ffcf4a'],lit:on(1),out:2});pane(bellP(wx+x,y,s),{cols:V.gold,lit:on(1.35),cut:(X,Y)=>(X<wx+x-3?0:1)+(Y>y-9*s?2:0),inn:2.6,out:5});pane(ell(wx+x,y+4*s,5*s,5*s),{cols:V.rose,lit:on(1.3),out:2.4,smooth:1})}
 for(const dx of[-128,128])pane(box(wx+dx-4,wy-wh+72,8,wh-72),{cols:['#5a3a2a'],lit:.35,out:5});
 // ---- what can be stood on: dark deep glass, with a lip of bright gold
 const solid=(x,y,w,h)=>{pane(box(x,y,w,h),{cols:['#2a2468','#352a78','#24346f','#43306f'],lit:(X,Y)=>Math.max(.2,.62-(Y-y)/420)*(lost?.75:1),cut:cut.brick(104,62),inn:4,out:7});pane(box(x-8,y-6,w+16,24),{cols:['#ffd564','#ffc23e','#ffe08a','#f5ae32'],lit:lost?.72:1.02,cut:cut.brick(76,900),inn:3.4,out:6,sm:.4})};
 pane([-10,-10,1930,-10,1930,70,1700,60,1500,36,1080,20,700,36,420,60,250,96,130,150,-10,240],{cols:['#2a2468','#352a78','#24346f'],lit:.42,cut:cut.brick(110,56),inn:4,out:8});
 solid(-20,930,480,170);solid(640,930,1310,170);solid(1630,690,320,240);solid(-20,560,210,54);
 for(const[x,y,w]of[[330,740,230],[690,560,210],[1290,600,220],[420,380,190]]){for(const q of[x+24,x+w-24]){const top=60;for(let Y=top;Y<y-20;Y+=34)pane(ell(q,Y+15,5.5,14,8),{cols:['#d8982e'],lit:lost?.4:.8,out:3,smooth:1})}pane([x,y,x+w,y,x+w-22,y+34,x+w*.5,y+48,x+22,y+34],{cols:V.sea,lit:lost?.5:.82,cut:cut.strip(0,46),inn:3.4,out:6});pane(box(x-8,y-8,w+16,20),{cols:['#ffd564','#ffc23e','#ffe08a'],lit:lost?.72:1.05,cut:cut.brick(60,900),inn:3,out:6,sm:.4})}
 // shards of fallen glass
 pane(box(462,1040,176,60),{cols:['#1a1440'],lit:.4,out:5});for(let i=0;i<7;i++){const x=474+i*25,h=70+hsh(i,4)*50;pane([x-15,1085,x-4+hsh(i,1)*12,1085-h,x+15,1085],{cols:V.rose,lit:1.05,cut:X=>X<x?0:1,inn:2.4,out:4.4})}
 // lamps, a chest and coins
 for(const[x,y]of[[96,470],[1700,300]]){for(let Y=130;Y<y-52;Y+=30)pane(ell(x,Y,4.5,12,8),{cols:['#d8982e'],lit:.7,out:3,smooth:1});pane([x-16,y-50,x+16,y-50,x+34,y-10,x+16,y+34,x-16,y+34,x-34,y-10],{cols:V.amber,lit:1.45,cut:cut.strip(0,17),inn:3,out:5});pane([x-20,y-60,x+20,y-60,x+16,y-48,x-16,y-48],{cols:V.gold,lit:1,out:4})}
 at(1790,682,1);C([-58,0,-58,-46,58,-46,58,0],'#a8522e',{smooth:0,cut:cut.strip(0,39)});for(let i=0;i<8;i++)C(ell(-42+i*12,-52-(i%3)*7,10,10),'#ffd84a',{lit:1.4,out:2.8});C([-64,-74,-66,-108,-38,-128,38,-128,66,-108,64,-74],'#c8683a',{cut:cut.strip(0,42)});C(ell(0,-28,12,13),'#ffd84a',{lit:1.3,out:3.6});off();
 for(const[x,y]of[[390,700],[445,692],[500,700],[745,520],[800,512],[1350,556],[1405,548],[1460,556],[470,340],[525,340]])C(ell(x,y,13,14),'#ffd84a',{lit:1.45,out:3.4,cut:X=>X<x?0:1,inn:1.6,local:0});
 if(!window.EMPTY){ at(1470,922,.9,-1);beetle2();at(1040,922,.86,-1);beetle2();at(1210,420,.9,-1,.08);biter2('#e0486a','#a02a52');at(560,240,.74,1,.12);biter2('#8a5ad0','#5a3a9a');off();}
 // the swing
 {const hx=1010-260+57,hy=924-55,o=[],n=[];for(let i=0;i<=18;i++){const t=i/18,a=lerp(-2.2,.03,t),r=172,th=Math.pow(t,.7)*62;o.push(hx+Math.cos(a)*r,hy+Math.sin(a)*r);n.unshift([hx+Math.cos(a)*(r-th),hy+Math.sin(a)*(r-th)])}}
}
function placeHero(x,y,s){const hx=x+66*s,hy=y-64*s,o=[],n=[];for(let i=0;i<=20;i++){const t=i/20,a=lerp(-2.25,.03,t),r=200*s,th=Math.pow(t,.7)*76*s;o.push(hx+Math.cos(a)*r,hy+Math.sin(a)*r);n.unshift([hx+Math.cos(a)*(r-th),hy+Math.sin(a)*(r-th)])}pane([...o,...n.flat()],{cols:['#fff2b8','#ffd45a','#ffe48a'],lit:1.75,cut:(X,Y)=>Math.floor((Math.atan2(Y-hy,X-hx)+3)/.34),inn:2.4,out:4.5,sm:.5});at(x,y,s,1,.05);bellguard();off();
 const mxx=x+212*s,my=y-66*s,p=[];for(let i=0;i<16;i++){const t=i/16*6.283,r=i%2?17:48+hsh(i,2)*14;p.push(mxx+Math.cos(t)*r,my+Math.sin(t)*r)}pane(p,{cols:['#fff6d0'],lit:1.9,out:3.4})}
function hud(){const bar=(x,y,w,h,k,c)=>{pane([x,y,x+w,y,x+w+h/2,y+h/2,x+w,y+h,x,y+h],{cols:['#1c1440'],lit:.55,out:6});pane(box(x+4,y+4,w*k,h-8),{cols:c,lit:1.05,cut:X=>Math.floor((X-x)/46),inn:2.6,out:3,sm:.5})};bar(112,26,370,36,.76,V.rose);bar(112,72,240,24,.8,['#3aa8ea','#4ac0e8']);T={x:66,y:100,s:.56,f:1,r:0};C([-66,4,-50,-14,-42,-60,-28,-96,4,-108,36,-96,50,-60,57,-14,74,4],'#e39a35',{cut:(x,y)=>(y<-64?0:3)+(x<4?0:1)});C([-6,-58,56,-58,58,-31,-8,-29],'#1a1030',{lit:.5});C([4,-50,22,-48,22,-37,6,-38],'#ffe27a',{lit:1.7,out:2});C([34,-48,50,-50,49,-38,35,-37],'#ffe27a',{lit:1.7,out:2});off();C(ell(1716,46,14,15),'#ffd84a',{lit:1.4,out:3.6,local:0});
 const G=[[0,0,9,-6,16,3,2,22,18,22],[12,24,12,-4,0,14,20,14],[9,8,1,1,9,-5,17,1,9,8,0,16,9,24,18,16,9,8]];G.forEach((g,i)=>{for(const[c2,w,l]of[['#140e30',7.5,.3],['#fff6d8',3.6,1.35]])for(let k=0;k+3<g.length;k+=2){const q=[0,1,2,3].map(n=>g[k+n]*1.25+(n%2?34:1746+i*34));pane(limbP(q,[w,w]),{cols:[c2],lit:l,out:0,sm:1});for(const e of[0,2])pane(ell(q[e],q[e+1],w,w),{cols:[c2],lit:l,out:0,sm:1})}})}
const LIT=[(x,y)=>{const u=(y-560)/370;if(u<0||y>932)return null;const c=1080-u*60,w=300+u*150,d=Math.abs(x-c)/w;if(d>1)return null;const k=(1-d*d)*u*.42;return[k,k*.72,k*.5]},(x,y)=>{if(y<924)return null;const d=Math.abs(x-1040)/560;if(d>1)return null;const b=[[.2,.5,.6],[.7,.45,.1],[.6,.15,.25],[.2,.55,.3]][Math.floor(x/88)&3],k=(1-d)*Math.max(0,1-(y-924)/90)*1.1;return b.map(v=>v*k)}];
function glassroom(){chapel(false);placeHero(770,922,.88);hud();show(shade(),LIT)}
function glassdark(){chapel(true);placeHero(770,922,.88);hud();show(shade(),[])}

function lighting(n){const go=(d,L)=>{chapel(d);placeHero(770,922,.88);hud();show(shade(),L);const o=document.querySelector('canvas').getContext('2d').getImageData(0,0,WW,HH).data;return{o,id:ID,p:PANES}};const D=go(true,[]),B=go(false,LIT);
 const w=1280,h=720,c=document.querySelector('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),order=B.p.map((p,i)=>Math.hypot((p.x-985)*.9,p.y-820)*.0021+hsh(i,3)*.34),out=[];const S2=1.5;
 for(let f=0;f<n;f++){const t=f/24-.7,k=order.map(o=>{const u=(t-o)/.3;return u<=0?0:u>=1?1:u}),fl=order.map(o=>{const u=(t-o)/.55;return u>0&&u<1?Math.sin(u*3.1416)*.5:0}),im=x.createImageData(w,h);for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const sx=X*S2|0,sy=Y*S2|0,id=B.id[(sy*Q)*GW+sx*Q],i=(Y*w+X)*4;for(let z=0;z<3;z++){let a=0,b=0;for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){const j=(Math.min(HH-1,sy+v)*WW+Math.min(WW-1,sx+u))*4+z;a+=D.o[j];b+=B.o[j]}a/=4;b/=4;im.data[i+z]=a+(b-a)*k[id]+Math.max(0,b-a)*fl[id]}im.data[i+3]=255}x.putImageData(im,0,0);out.push(c.toDataURL('image/jpeg',.93))}return out}

function maps(){window.EMPTY=true;const cv=document.querySelector('canvas'),png=(w,h,f,t='image/png')=>{cv.width=w;cv.height=h;const x=cv.getContext('2d'),im=x.createImageData(w,h);f(im.data);x.putImageData(im,0,0);return cv.toDataURL(t,.93)};const o={};
 chapel(true);show(shade(),[]);o.dark=cv.toDataURL('image/jpeg',.93);chapel(false);const b=shade();show(b,[]);o.lit=cv.toDataURL('image/jpeg',.93);
 o.normal=png(WW,HH,d=>{for(let i=0;i<WW*HH;i++){for(let z=0;z<2;z++)d[i*4+z]=127.5+127.5*Math.max(-1,Math.min(1,b.nm[i*3+z]));d[i*4+2]=255*b.nm[i*3+2];d[i*4+3]=255}},'image/jpeg');
 o.pane=png(WW,HH,d=>{for(let y=0;y<HH;y++)for(let x=0;x<WW;x++){const i=y*WW+x,k=ID[(y*Q)*GW+x*Q],p=PANES[k];d[i*4]=p.x/WW*255;d[i*4+1]=p.y/HH*255;d[i*4+2]=hsh(k,7)*255;d[i*4+3]=255}});
 const spr=(n,w,h,f)=>{ID=new Int32Array(GW*GH);PANES=[{c:[0,0,0],lit:0,s:0,out:0,inn:0,sm:1,a:0,ox:0,oy:0,x:0,y:0,n:1}];shapeNo=0;at(w/2,h-24,1);f();off();const q=shade();o[n]=png(w,h,d=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=y*WW+x,i=(y*w+x)*4,a=q.al[j];const v=[0,1,2].map(z=>a?1-Math.exp(-q.out[j*3+z]/a*1.42):0),L=v[0]*.3+v[1]*.55+v[2]*.15;for(let z=0;z<3;z++)d[i+z]=255*Math.pow(Math.max(0,Math.min(1,L+(v[z]-L)*1.5)),.95);d[i+3]=255*a}})};
 spr('hero',560,300,bellguard);spr('beetle',360,240,beetle2);spr('biter',340,240,()=>{T={...T,y:T.y-80};biter2('#e0486a','#a02a52')});
 spr('slash',460,300,()=>{const p=[],n=[];for(let i=0;i<=20;i++){const t=i/20,a=lerp(-2.25,.03,t),th=Math.pow(t,.7)*76;p.push(66+Math.cos(a)*200,-64+Math.sin(a)*200);n.unshift([66+Math.cos(a)*(200-th),-64+Math.sin(a)*(200-th)])}pane([...p,...n.flat()],{cols:['#fff2b8','#ffd45a','#ffe48a'],lit:1.6,local:1,cut:(X,Y)=>Math.floor((Math.atan2(Y+64,X-66)+3)/.34),inn:2.4,out:4.5,sm:.5})});return o}
