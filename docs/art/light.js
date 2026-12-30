const COMMON=`in vec2 vTextureCoord;out vec4 finalColor;uniform sampler2D uTexture;uniform vec4 uInputSize;uniform vec4 uOutputFrame;
uniform sampler2D uDark;uniform sampler2D uLit;uniform sampler2D uNormal;uniform sampler2D uPane;uniform float uTime;uniform vec4 uHit[6];uniform vec4 uL[5];uniform vec4 uC[5];
vec2 uv(){return vTextureCoord*uInputSize.xy/uOutputFrame.zw;}
// how far a pane has come alight: x stays, y is the flash as it catches
vec2 alight(vec2 p){vec3 q=texture(uPane,p).rgb;vec2 a=vec2(0.);for(int i=0;i<6;i++){vec4 h=uHit[i];if(h.w<=0.)continue;float d=distance(q.xy*vec2(1920.,1080.),h.xy);float t=(uTime-h.z)*620.-d-q.b*190.;float in_=step(d,h.w);a.x=max(a.x,in_*smoothstep(0.,110.,t));a.y=max(a.y,in_*smoothstep(0.,60.,t)*(1.-smoothstep(60.,420.,t)));}return a;}`;
const GLASS=COMMON+`
void main(){vec2 p=uv();vec3 n4=texture(uNormal,p).rgb;vec3 n=normalize(vec3((n4.rg-.5)*2.4,1.));float glass=n4.b;vec2 px=p*vec2(1920.,1080.);
 vec2 bend=(n4.rg-.5)*glass*(3.+2.*sin(uTime*1.3+px.x*.01))/vec2(1920.,1080.);vec3 dk=texture(uDark,p).rgb,lt=texture(uLit,p+bend).rgb;vec2 a=alight(p);vec3 pr=texture(uPane,p).rgb;
 vec3 gain=max(lt-dk,0.);float breathe=1.+.10*sin(uTime*1.1+pr.b*30.)+.08*sin(px.x*.006+px.y*.004-uTime*.8);
 vec3 c=dk*.92+gain*a.x*breathe+gain*a.y*1.1+gain*.02;vec3 al=lt/(max(max(lt.r,lt.g),max(lt.b,.12)));
 for(int i=0;i<5;i++){vec3 to=vec3(uL[i].xy-px,uL[i].z);float d=length(to.xy)/uL[i].w;float f=max(0.,1.-d);f*=f;vec3 l=normalize(to);float df=max(0.,dot(n,l));vec3 h=normalize(l+vec3(0.,0.,1.));float sp=pow(max(0.,dot(n,h)),42.);
  c+=uC[i].rgb*uC[i].a*f*(al*al*df*.75*glass+sp*mix(1.15,.8,glass));}
 // the window lies on the gold and stone below it as spilled color
 if(px.y>924.){float k=(px.y-924.)/156.;vec3 s=vec3(0.);for(int i=0;i<9;i++){float o=float(i)-4.;vec2 q=vec2(p.x+o*.006+(n4.r-.5)*.05,(850.-(px.y-924.)*3.2-abs(o)*6.)/1080.);s+=max(texture(uLit,q).rgb-texture(uDark,q).rgb,0.)*alight(q).x;}c+=s/9.*(1.-k)*(1.-k)*(.35+al*1.1);}
 finalColor=vec4(c,1.);}`;
const RAYS=COMMON+`
float hash(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){vec2 p=uv();vec2 sun=vec2((1080.+sin(uTime*.25)*110.)/1920.,-.32);vec2 st=(p-sun)*.62/30.;vec2 q=p-st*hash(p*900.);vec3 s=vec3(0.);float w=1.;for(int i=0;i<30;i++){q-=st;w*=.968;if(q.y<.02)break;s+=max(texture(uLit,q).rgb-texture(uDark,q).rgb,0.)*alight(q).x*w;}
 s/=30.;float L=dot(s,vec3(.33));s=mix(vec3(L),s,1.7);float an=(p.x-sun.x)/(p.y-sun.y);float shaft=.62+.38*sin(an*46.+uTime*.35)*sin(an*19.-uTime*.22);finalColor=vec4(max(s,0.)*shaft*1.35*smoothstep(0.,.5,p.y),1.);}`;
async function start(){const P=PIXI,app=new P.Application();await app.init({width:1920,height:1080,background:'#0a0820',preference:'webgl',autoStart:false,preserveDrawingBuffer:true});const C=app.canvas;C.style.cssText='width:100vw;max-height:100vh;object-fit:contain;display:block;margin:auto;touch-action:none';document.body.appendChild(C);
 const T={};for(const k in MAPS){const i=new Image();i.src=MAPS[k];await i.decode();T[k]=P.Texture.from(i)}
 const u=new P.UniformGroup({uTime:{value:0,type:'f32'},uHit:{value:new Float32Array(24),type:'vec4<f32>',size:6},uL:{value:new Float32Array(20),type:'vec4<f32>',size:5},uC:{value:new Float32Array(20),type:'vec4<f32>',size:5}});
 const filt=(fragment,o={})=>new P.Filter({glProgram:P.GlProgram.from({vertex:P.defaultFilterVert,fragment,name:'g'+fragment.length,preferredVertexPrecision:'highp',preferredFragmentPrecision:'highp'}),resources:{u,uDark:T.dark.source,uLit:T.lit.source,uNormal:T.normal.source,uPane:T.pane.source},...o});
 const wall=new P.Sprite(T.dark);wall.filters=[filt(GLASS)];const rays=new P.Sprite(T.dark);rays.filters=[filt(RAYS,{resolution:.5,blendMode:'add'})];
 const mk=(t,y=1)=>{const s=new P.Sprite(T[t]);s.anchor.set(.5,(s.texture.height-24)/s.texture.height);return s};
 const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return P.Texture.from(c)})();
 const halo=(c,s)=>{const h=new P.Sprite(soft);h.anchor.set(.5);h.tint=c;h.blendMode='add';h.scale.set(s);return h};
 const hero=mk('hero'),slash=mk('slash'),be=[mk('beetle'),mk('beetle')],bi=mk('biter');slash.blendMode='add';const fly=halo(0xffe9a0,.7),core=halo(0xffffff,.16),hh=halo(0xffb84a,3.2),bits=new P.Container();hh.alpha=.22;
 app.stage.addChild(wall,...be,bi,hero,slash,rays,bits,hh,fly,core);
 const S={hits:[],bits:[],felled:[0,0,0],px:1500,py:300};let rs=5;const rnd=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/2**32};
 const strike=(x,y,r,t,n=26)=>{S.hits.push([x,y,t,r]);if(S.hits.length>6)S.hits.splice(1,1);for(let i=0;i<n;i++){const g=new P.Graphics().poly([0,-7-rnd()*9,5+rnd()*6,4,-5-rnd()*5,6]).fill([0xff5a7a,0x4ad0c0,0xffd45a,0x8a6af0,0x7ad8ff][i%5]);g.blendMode='add';bits.addChild(g);const a=-rnd()*3.14,v=250+rnd()*650;S.bits.push({g,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t,l:.7+rnd()*.7})}};
 const foes=[[720,922],[1440,922],[1180,420]];
 // t in seconds; `auto` plays a little scene, else the pointer carries the light
 const frame=(t,auto)=>{let hx=250,hy=922,sw=-1;if(auto){const go=(a,b,s,e)=>a+(b-a)*Math.max(0,Math.min(1,(t-s)/(e-s)));hx=t<1.0?go(200,430,0,1):t<1.75?go(430,560,1,1.5):t<3.2?go(560,1255,1.9,3.0):1255;hy=922-(t>.72&&t<1.32?Math.sin((t-.72)/.6*3.1416)*190:0);const run=(t<1.5||(t>1.9&&t<3));hy-=run?Math.abs(Math.sin(t*15))*12:0;S.px=1060+Math.cos(t*1.25+2.2)*640;S.py=430+Math.sin(t*1.9)*250;for(const[k,s]of[[0,1.6],[1,3.2],[2,4.5]]){if(t>=s&&!S.felled[k]){S.felled[k]=t;strike(foes[k][0],foes[k][1]-60,k===2?2600:430+k*60,t,k===2?60:34)}}for(const s of[1.52,3.12])if(t>s&&t<s+.3)sw=(t-s)/.3}
  const lean=auto&&hx!==1255&&t<3?.06:0;hero.position.set(hx,hy);hero.rotation=lean;hero.scale.set(.88*(sw>=0?1.05:1),.88*(sw>=0?.96:1));slash.position.set(hx-5,hy);slash.scale.set(.9);slash.visible=sw>=0;slash.alpha=1-Math.max(0,sw)*.9;
  be.forEach((b,i)=>{b.position.set(foes[i][0],foes[i][1]-Math.abs(Math.sin(t*5+i))*4);b.scale.set(-.88,.88)});bi.position.set(foes[2][0],foes[2][1]+Math.sin(t*3)*16+30);bi.scale.set(-.95,.95);[...be,bi].forEach((b,i)=>{const f=S.felled[i];b.visible=!f;});
  fly.position.set(S.px,S.py);core.position.set(S.px,S.py);fly.scale.set(1.5+.15*Math.sin(t*9));hh.position.set(hx,hy-80);
  for(const b of S.bits){const d=t-b.t;b.g.visible=d<b.l&&d>=0;b.g.position.set(b.x+b.vx*d,Math.min(918,b.y+b.vy*d+900*d*d));b.g.rotation=d*9;b.g.alpha=1-d/b.l}
  const U=u.uniforms;U.uTime=t;U.uHit.fill(0);S.hits.forEach((h,i)=>U.uHit.set(h,i*4));const fl=(i)=>.9+.1*Math.sin(t*(13+i*3)+i);const ls=[[S.px,S.py,70,520,1,.86,.5,1.9],[hx+20,hy-90,80,330,1,.62,.25,sw>=0?3.4:.95],[foes[0][0],800,60,300,1,.5,.15,S.felled[0]?0:1.1*fl(1)],[foes[1][0],800,60,300,1,.5,.15,S.felled[1]?0:1.1*fl(2)],[96,460,60,300,1,.55,.2,1.0*fl(3)]];ls.forEach((l,i)=>{U.uL.set(l.slice(0,4),i*4);U.uC.set(l.slice(4),i*4)});u.update();app.render()};
 window.frame=frame;if(window.STILL)return;let t0=performance.now(),touched=false,off=0;const pos=e=>{const r=C.getBoundingClientRect(),k=Math.min(r.width/1920,r.height/1080);S.px=(e.clientX-r.left-(r.width-1920*k)/2)/k;S.py=(e.clientY-r.top-(r.height-1080*k)/2)/k};
 C.addEventListener('pointermove',e=>{if(touched)pos(e)});C.addEventListener('pointerdown',e=>{const t=(performance.now()-t0)/1000;if(!touched){touched=true;S.hits.length=0;S.felled=[0,0,0]}pos(e);strike(S.px,S.py,520,t)});const loop=()=>{const t=(performance.now()-t0)/1000;if(!touched&&t>9){t0=performance.now();S.hits.length=0;S.felled=[0,0,0]}frame((performance.now()-t0)/1000,!touched);requestAnimationFrame(loop)};loop()}
