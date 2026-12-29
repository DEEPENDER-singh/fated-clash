/* Characters: skeleton poses, hair and cloth ropes, and all 2D drawing. x forward, y down, origin at the feet. */
/* phones get smaller pictures of the stages: nobody can see the difference on a small screen, but it is a lot less work */
const PHONE=matchMedia('(pointer:coarse)').matches||innerWidth<700,FAR_RES=PHONE?.75:1,DECK_RES=PHONE?1.3:2;
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,f)=>a+(b-a)*f,ease=k=>k*k*(3-2*k),INK='#17131f';
const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=c=>Math.round(clamp(k<0?c*(1+k):c+(255-c)*k,0,255));return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};

const CHARS={
 kaze:{name:'Ronin',tag:'Samurai, balanced',skin:'#e8b795',hair:'#20222f',hairHi:'#4a5276',main:'#2b3566',trim:'#17c79a',pants:'#434b7a',belt:'#a3263f',liq:'#17c79a',hi:'#d9fff1',eye:'#17c79a',bulk:1,leg:1,spd:1,pow:1,wt:1,atk:1,bars:[3,4,3]},
 pahaad:{name:'Crusher',tag:'Fighter, strongest',skin:'#c08358',hair:'#2a1c1c',hairHi:'#c2541e',main:'#2c2430',trim:'#ffb03a',pants:'#5a2030',belt:'#c2382e',liq:'#ff9d1e',hi:'#fff0bf',eye:'#b5561a',bulk:1.32,leg:.96,spd:.88,pow:1.15,wt:1.2,atk:1.07,bars:[5,2,5]},
 chingari:{name:'Holy Angel',tag:'Angel, agile',skin:'#f3cdae',hair:'#f3d98c',hairHi:'#fff8d8',main:'#fbf6ea',trim:'#f0c25a',pants:'#fbf6ea',belt:'#ffffff',liq:'#ffd75e',hi:'#fffdf0',eye:'#2f9fe0',bulk:.88,leg:1.03,spd:1.06,pow:.96,wt:.92,atk:.98,bars:[3,4,2]},
 dhund:{name:'Plasma',tag:'Ninja, fastest',skin:'#d9b193',hair:'#1a1d38',hairHi:'#4c5794',main:'#262c56',trim:'#3aa8ff',pants:'#1b2046',belt:'#39436f',liq:'#3aa8ff',hi:'#dff6ff',eye:'#7fe0ff',bulk:.94,leg:1,spd:1.18,pow:.9,wt:.88,atk:.92,bars:[2,5,2]}};
const GRIP={katana:[-12],hammer:[-20],spear:[-26]};
/* weapons on a long pole are carried like the hammer */const POLE=k=>k=='hammer'||k=='axe'||k=='crook'||k=='scythe';

/* pose: hip x y, lean, head, front foot x y a, back foot x y a, front hand x y, back hand x y, weapon angle, whole-body turn */
const K=['hx','hy','ln','hd','ax','ay','aa','bx','by','ba','fx','fy','gx','gy','wa','r'];
const ps=(o,b=IDLE)=>({...b,...o}),IDLE={hx:0,hy:-49,ln:.10,hd:-.04,ax:19,ay:0,aa:0,bx:-19,by:0,ba:0,fx:20,fy:27,gx:12,gy:30,wa:-.62,r:0};
const lerpP=(a,b,f)=>{const o={};for(const k of K)o[k]=a[k]+(b[k]-a[k])*f;return o};
const FALL=ps({hy:-54,ln:.02,ax:12,ay:-8,aa:.5,bx:-14,by:-2,ba:.8,fx:24,fy:4,gx:-20,gy:0,wa:-1.0}),RISE=ps({hy:-54,ln:.16,ax:16,ay:-28,aa:.2,bx:-12,by:-4,ba:.9,fx:14,fy:22,gx:-18,gy:16,wa:-2.3}),
 HURT=ps({hx:-4,hy:-46,ln:-.42,hd:-.3,ax:22,ay:-6,aa:-.4,bx:-10,by:0,ba:0,fx:20,fy:-8,gx:12,gy:-14,wa:-1.4}),DODGE=ps({hy:-38,ln:.5,hd:.1,ax:18,ay:-6,aa:.2,bx:-22,by:-2,ba:.6,fx:8,fy:22,gx:0,gy:22,wa:-2.7}),WIN=ps({ln:-.04,hd:-.12,ax:15,bx:-15,fx:18,fy:-34,gx:-13,gy:27,wa:-1.35}),WALL=ps({hy:-50,ln:-.1,ax:14,ay:-24,aa:-1.2,bx:10,by:-4,ba:-1.2,fx:-10,fy:20,gx:20,gy:-14,wa:2.2});
const runPose=(p,w)=>{const leg=q=>{q=((q%1)+1)%1;if(q<.42){const f=q/.42;return[mix(27,-29,f),0,f>.7?(f-.7)*2.2:0]}const f=(q-.42)/.58;return[mix(-29,27,ease(f)),-34*Math.sin(Math.PI*Math.pow(f,.8)),mix(1.1,-.25,f)]},a=leg(p),b=leg(p+.5),s=Math.sin(p*TAU);
 return{hx:2,hy:-46-3.5*Math.cos(p*TAU*2),ln:.42,hd:-.20,ax:a[0],ay:a[1],aa:a[2],bx:b[0],by:b[1],ba:b[2],...(noGrip(w)?{fx:-16*s+6,fy:22,gx:18*s+4,gy:22,wa:.4}:{fx:-17+4*s,fy:25,gx:18+9*s,gy:19,wa:POLE(w)?-2.5:2.92+.06*s}),r:0}};

/* attacks: timing in seconds, sw = weapon sweep, mv = push, a = launch angle in degrees (90 = up) */
const A=(o)=>o,MOVES={
 n1:A({pre:.07,act:.10,post:.15,p:[ps({ln:-.06,hx:-3,fx:-12,fy:-8,wa:-2.4}),ps({ln:.28,hx:7,ax:27,fx:31,fy:15,wa:.55})],dmg:6,kb:150,ks:1.0,a:28,mv:[110,0],next:'n2'}),
 n2:A({pre:.06,act:.10,post:.16,p:[ps({ln:.30,hx:5,ax:25,fx:12,fy:33,wa:1.15}),ps({ln:.02,hx:8,ax:28,fx:29,fy:-12,wa:-1.35})],dmg:6,kb:170,ks:1.1,a:50,mv:[120,0],next:'n3'}),
 n3:A({pre:.10,act:.13,post:.26,p:[ps({ln:-.16,hx:-6,fx:-15,fy:-20,wa:-3.0}),ps({ln:.44,hx:12,hy:-42,ax:34,bx:-27,fx:33,fy:18,wa:.75})],dmg:10,kb:320,ks:3.3,a:38,mv:[210,0]}),
 sl:A({pre:.10,act:.11,post:.22,p:[ps({ln:-.05,hx:-8,hy:-45,fx:-20,fy:15,wa:-.10}),ps({ln:.46,hx:17,hy:-39,ax:42,bx:-34,fx:40,fy:7,wa:.04})],dmg:9,kb:300,ks:2.7,a:30,mv:[430,0],thrust:1}),
 dl:A({pre:.09,act:.13,post:.20,p:[ps({ln:.34,hy:-31,ax:23,bx:-25,fx:-13,fy:30,wa:2.7}),ps({ln:.50,hy:-29,hx:6,ax:30,bx:-27,fx:33,fy:30,wa:.12})],dmg:8,kb:290,ks:1.7,a:80,mv:[120,0]}),
 nh:A({pre:.20,act:.17,post:.34,ch:1,p:[ps({ln:.42,hy:-33,ax:26,bx:-26,fx:-5,fy:35,wa:2.35}),ps({ln:-.22,hy:-56,ax:13,bx:-15,ay:-3,fx:12,fy:-35,wa:-1.95})],dmg:16,kb:400,ks:5.6,a:86,mv:[40,0],fx:'up'}),
 sh:A({pre:.24,act:.15,post:.38,ch:1,p:[ps({ln:-.26,hx:-10,ax:17,bx:-27,fx:-19,fy:-23,wa:-2.95}),ps({ln:.54,hx:18,hy:-38,ax:42,bx:-36,fx:36,fy:17,wa:.62})],dmg:18,kb:420,ks:5.8,a:33,mv:[330,0],fx:'wave'}),
 dh:A({pre:.18,act:.30,post:.32,ch:1,p:[ps({ln:.10,hy:-34,ax:25,bx:-25,fx:24,fy:18,wa:-.2}),ps({ln:.10,hy:-35,ax:27,bx:-27,fx:24,fy:18,wa:TAU*1.5-.2})],dmg:15,kb:380,ks:5.0,a:52,mv:[0,0],fx:'ring',both:1}),
 na:A({pre:.06,act:.20,post:.14,air:1,p:[ps({ln:.1,ay:-18,by:-14,fx:26,fy:12,wa:-.7},FALL),ps({ln:.1,ay:-18,by:-14,fx:26,fy:12,wa:-.7,r:TAU},FALL)],dmg:8,kb:230,ks:2.1,a:58,both:1}),
 sa:A({pre:.08,act:.12,post:.16,air:1,p:[ps({ln:-.10,fx:-13,fy:-18,wa:-2.7},RISE),ps({ln:.40,ax:20,ay:-10,bx:-26,by:-14,fx:32,fy:14,wa:.6},FALL)],dmg:10,kb:290,ks:3.1,a:36,mv:[130,-40]}),
 da:A({pre:.11,act:.24,post:.16,air:1,p:[ps({ln:.18,ax:12,ay:-28,bx:-10,by:-24,fx:15,fy:-15,wa:.6},RISE),ps({ln:.46,ax:-6,ay:-30,bx:-20,by:-26,fx:24,fy:36,wa:1.32},RISE)],dmg:10,kb:300,ks:2.9,a:-68,mv:[90,430],thrust:1}),
 rec:A({pre:.08,act:.22,post:.18,air:1,p:[ps({ln:.32,ay:-22,by:-16,fx:4,fy:33,wa:1.9},RISE),ps({ln:-.10,ay:-14,by:-2,fx:14,fy:-36,wa:-1.75},FALL)],dmg:9,kb:320,ks:2.6,a:80,mv:[90,-690]})};

class Rope{ // a verlet strand for hair, scarf and cloth
 constructor(n,seg,w0,w1,o={}){Object.assign(this,{n,seg,w0,w1,ox:0,oy:0,g:900,stiff:.0,dir:[0,1],wind:1,ph:Math.random()*9,...o});this.p=null}
 step(x,y,dt,t,wx,dx,dy){if(!this.p){this.p=[];for(let i=0;i<this.n;i++)this.p.push([x+dx*i*this.seg,y+dy*i*this.seg,x+dx*i*this.seg,y+dy*i*this.seg])}
  const p=this.p,d2=dt*dt;p[0][0]=x;p[0][1]=y;
  for(let i=1;i<this.n;i++){const a=p[i],vx=clamp((a[0]-a[2])*.965,-16,16),vy=clamp((a[1]-a[3])*.965,-16,16),f=i/this.n;a[2]=a[0];a[3]=a[1];a[0]+=vx+(wx*this.wind+90*Math.sin(t*3-i*.6+this.ph)*f)*d2;a[1]+=vy+(this.g+110*Math.cos(t*2.4-i*.7+this.ph)*f)*d2}
  for(let k=0;k<4;k++)for(let i=1;i<this.n;i++){const a=p[i-1],b=p[i];if(this.stiff){const s=this.stiff*(1-i/this.n)*(k==0?1:0);b[0]+=(a[0]+dx*this.seg-b[0])*s;b[1]+=(a[1]+dy*this.seg-b[1])*s}
   const ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey)||1e-6,m=(l-this.seg)/l;if(i==1){b[0]-=ex*m;b[1]-=ey*m}else{a[0]+=ex*m*.5;a[1]+=ey*m*.5;b[0]-=ex*m*.5;b[1]-=ey*m*.5}}p[0][0]=x;p[0][1]=y}
 shift(x,y){if(this.p)for(const a of this.p){a[0]+=x;a[2]+=x;a[1]+=y;a[3]+=y}}
 path(c,grow=0,k=1,off=0){const p=this.p,L=[],R=[];for(let i=0;i<this.n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(this.n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,f=i/(this.n-1),w=(mix(this.w0,this.w1,f*f)*.5)*k+grow,nx=-dy/l,ny=dx/l;L.push([p[i][0]+nx*(w+off),p[i][1]+ny*(w+off)]);R.push([p[i][0]-nx*(w-off),p[i][1]-ny*(w-off)])}smooth(c,L.concat(R.reverse()))}}
function smooth(c,p){const n=p.length;c.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}c.closePath()}
const ik=(ax,ay,bx,by,l1,l2,s)=>{let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01;const m=l1+l2-.3;if(d>m){bx=ax+dx/d*m;by=ay+dy/d*m;dx=bx-ax;dy=by-ay;d=m}const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));return[[ax+dx/d*a-dy/d*h*s,ay+dy/d*a+dx/d*h*s],[bx,by]]};

class Body{
 constructor(id){this.id=id;const c=this.c=CHARS[id];this.pose={...IDLE};this.t=Math.random()*5;this.flip=1;this.mood='';this.flash=0;const R=(n,s,w0,w1,o)=>new Rope(n,s,w0,w1,o);this.back=[];this.front=[];this.tail=[];
  this.wear()}
 /* joints in world space */
 solve(x,y,f){this.X=x;this.Y=y;const p=this.pose,c=this.c,b=c.bulk,lg=c.leg,T=(lx,ly)=>{if(p.r){const[a,d]=rot(lx,ly+58,p.r);lx=a;ly=d-58}return[x+f*lx,y+ly]},J=this.J={},hy=p.hy*lg,sh=rot(0,-34*(b>1.2?1.06:1),p.ln),S=[p.hx+sh[0],hy+sh[1]],hd=rot(3,-25-(b>1.2?1:0),p.ln*.7+p.hd),Hc=[S[0]+hd[0],S[1]+hd[1]];
  const L1=26*lg,L2=26*lg,U=20.5,D=19.5,fa=[S[0]-6*b,S[1]+4],ga=[S[0]+8*b,S[1]+3],fh=[p.hx-4*b,hy],gh=[p.hx+5*b,hy];
  let F=[S[0]+p.fx,S[1]+p.fy],Gd=[S[0]+p.gx,S[1]+p.gy];const e1=ik(fa[0],fa[1],F[0],F[1],U,D,1);F=e1[1];const g=this.wp=='bow'?[-(13+30*(this.pull||0))]:GRIP[this.wp];
  if(g&&!this.loose)Gd=[F[0]+Math.cos(p.wa)*g[0],F[1]+Math.sin(p.wa)*g[0]];const e2=ik(ga[0],ga[1],Gd[0],Gd[1],U,D,1);Gd=e2[1];
  const k1=ik(fh[0],fh[1],p.ax,p.ay-7,L1,L2,-1),k2=ik(gh[0],gh[1],p.bx,p.by-7,L1,L2,-1);
  Object.assign(J,{hip:T(p.hx,hy),S:T(S[0],S[1]),H:T(Hc[0],Hc[1]),fa:T(...fa),fe:T(...e1[0]),fw:T(...F),ga:T(...ga),ge:T(...e2[0]),gw:T(...Gd),fh:T(...fh),fk:T(...k1[0]),ff:T(...k1[1]),gh:T(...gh),gk:T(...k2[0]),gf:T(...k2[1]),nk:T(S[0]-5,S[1]-5),hb:T(p.hx-11*b,hy-3),hm:T(p.hx-2,hy-2),hfr:T(p.hx+10*b,hy-3),f,ta:p.ln+p.r,ha:p.ln*.55+p.hd+p.r,wa:p.wa+p.r,fa1:p.aa+p.r,fa2:p.ba+p.r});
  this.tips(J);return J}
 step(x,y,f,dt,vx){this.t+=dt;this.flash=Math.max(0,this.flash-dt*6);const J=this.solve(x,y,f),wx=-420*f*.35-vx*1.2;
  for(const r of this.all){let q,a=J.ha;if(r.on){q=this.tie(J,r);a=q[2]}else{const o=rot(r.ox*HS,(r.oy-14)*HS+14,J.ha);q=[J.H[0]+f*o[0],J.H[1]+o[1]]}const d=rot(r.sd[0],r.sd[1],a);r.step(q[0],q[1],dt,this.t,wx,d[0]*f,d[1])}this.spread(dt,vx);this.weave();this.drape(J);this.floor();
  /* raw = full-size joints for painting; J = where they really are once the fighter is drawn at its own size */
  this.raw=J;const z=this.sc||1;if(z!=1){const o={...J};for(const k in o)if(Array.isArray(o[k]))o[k]=[x+(o[k][0]-x)*z,y+(o[k][1]-y)*z];this.J=o}}
 shift(x,y){for(const r of this.all)r.shift(x,y)}
 strands(c,l,col,hi,ow=2.4){if(!l.length)return;c.fillStyle=INK;for(const r of l){c.beginPath();r.path(c,ow);c.fill()}c.fillStyle=col;for(const r of l){c.beginPath();r.path(c);c.fill()}
  c.fillStyle=hi;for(const r of l){if(r.w0<5)continue;c.beginPath();r.path(c,-.2,.20,-r.w0*.14);c.fill()}
  for(const r of l)if(r.braid){c.strokeStyle=shade(col,-.45);c.lineWidth=2;c.beginPath();for(let i=1;i<r.n-1;i++){const a=r.p[i],b=r.p[i+1],w=mix(r.w0,r.w1,(i/r.n)**2)*.42,dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;c.moveTo(a[0]-dy/n*w,a[1]+dx/n*w);c.quadraticCurveTo(b[0],b[1],a[0]+dy/n*w,a[1]-dx/n*w)}c.stroke()}}}
const hexC={};function hex(h,k){const key=h+k;if(hexC[key])return hexC[key];const n=parseInt(h.slice(1),16),f=c=>Math.round(clamp(k<0?c*(1+k):c+(255-c)*k,0,255)).toString(16).padStart(2,'0');return hexC[key]='#'+f(n>>16)+f(n>>8&255)+f(n&255)}

/* ---------- smooth look: bigger heads, head gear, shoulder armour, and one soft light over the whole body ---------- */
const HS=1.28;
const grad=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const near0=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const SW=460,SH=412,SX=230,SY=332,big=document.createElement('canvas');big.width=SW*3;big.height=SH*3;const bg=big.getContext('2d'),edgeC=document.createElement('canvas');edgeC.width=424;edgeC.height=284;const eg=edgeC.getContext('2d');
/* Painting a body takes hundreds of strokes. mode 0: paint it (menu, big scenes). 1: paint it and keep the finished picture.
   2: show the picture kept from the last time at the place where the body is now. */
Body.prototype.draw=function(c,mode=0){if(!this.J)return;const m=c.getTransform(),z=this.sc||1,s=clamp(Math.hypot(m.a,m.b)*z,.5,3),w=Math.ceil(SW*s),h=Math.ceil(SH*s);
 if(mode==2&&this.pic){this.showPic(c,z);return}
 const keep=this.J;bg.setTransform(1,0,0,1,0,0);bg.globalCompositeOperation='source-over';bg.clearRect(0,0,w+2,h+2);bg.setTransform(s,0,0,s,(SX-this.X)*s,(SY-this.Y)*s);this.J=this.raw;smallBody=s<1;this.paint(bg);smallBody=false;this.J=keep;
 bg.globalCompositeOperation='source-atop';const y=this.Y;bg.fillStyle=grad(bg,this.X-30,y-150,this.X+20,y,'rgba(255,240,190,.13)','rgba(255,240,200,.02)','rgba(46,24,92,.08)','rgba(36,18,80,.30)');bg.fillRect(this.X-SX,y-SY,SW,SH);if(this.rim){const r=this.rim,X=this.X,s=r[2]<0?-1:1;bg.fillStyle=grad(bg,X+s*44,y-70,X-s*34,y-44,'rgba('+r[0]+','+r[1]+')','rgba('+r[0]+','+r[1]*.35+')','rgba('+r[0]+',0)');bg.fillRect(X-SX,y-SY,SW,SH)}if(this.tint){bg.fillStyle='rgba('+this.tint[0]+','+clamp(this.tint[1])+')';bg.fillRect(this.X-SX,y-SY,SW,SH)}if(this.flash>.05){bg.fillStyle='rgba(255,255,255,'+Math.min(1,this.flash)*.92+')';bg.fillRect(this.X-SX,y-SY,SW,SH)}bg.globalCompositeOperation='source-over';
 if(mode==1){const p=this.pic||(this.pic=document.createElement('canvas'));if(p.width<w||p.height<h){p.width=w;p.height=h}const g=p.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,w,h);this.outline(g,s,(i,j)=>[(SX-140)*s+i*s/z,(SY-168)*s+j*s/z,280*s,186*s]);g.drawImage(big,0,0,w,h,0,0,w,h);this.picS=s;this.picF=this.J.f;this.showPic(c,z);return}
 this.outline(c,s,(i,j)=>[this.X-140*z+i,this.Y-168*z+j,280*z,186*z]);c.drawImage(big,0,0,w,h,this.X-SX*z,this.Y-SY*z,w/s*z,h/s*z)};
Body.prototype.showPic=function(c,z){const s=this.picS,w=Math.ceil(SW*s),h=Math.ceil(SH*s);c.drawImage(this.pic,0,0,w,h,this.X-SX*z,this.Y-SY*z,w/s*z,h/s*z)};
/* a thin light line around the fighter, so a dark one can be seen on a dark stage; half size and only the part around the body */
Body.prototype.outline=function(c,s,at){if(!this.edge||flat)return;const x0=(SX-140)*s,y0=(SY-168)*s,w0=280*s,h0=186*s,k=.5,W1=Math.ceil(w0*k),H1=Math.ceil(h0*k),o=1.7,a=c.globalAlpha;eg.setTransform(1,0,0,1,0,0);eg.globalCompositeOperation='source-over';eg.clearRect(0,0,W1+2,H1+2);eg.drawImage(big,x0,y0,w0,h0,0,0,W1,H1);eg.globalCompositeOperation='source-in';eg.fillStyle=this.edge;eg.fillRect(0,0,W1,H1);c.globalAlpha=a*.85;for(const[i,j]of[[o,0],[-o,0],[0,-o]])c.drawImage(edgeC,0,0,W1,H1,...at(i,j));c.globalAlpha=a};
const RGB=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};

