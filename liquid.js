/* Liquid effects. Everything is painted twice: first a slightly fatter dark shape, then the colours, so touching blobs share one outline. */
const drops=[],splats=[],ghosts=[],bursts=[],pools=[];
const qOf=f=>clamp(f.ch/.55);
const clearLiquid=()=>{for(const l of[drops,splats,ghosts,bursts,pools])l.length=0};
const drop=(x,y,vx,vy,r,C,d=rnd(.45,.9))=>{if(drops.length<170)drops.push({x,y,vx,vy,r,t:0,d,C})};
/* every fighter, every physics step */
function liquidStep(f,dt){const J=f.b.J,C=f.E;if(!J||f.dead>0)return;const atk=f.m,q=qOf(f);f.b.pw=mix(f.b.pw||0,atk?(atk.ch?.35+.65*q:.35):0,1-Math.exp(-(atk?22:7)*dt));
 if(!atk)return;
 if(f.phase=='hold'){if(!f.full&&q>=1){f.full=true;snd('full');shake=Math.max(shake,.4);fullFx(f);}}
}
/* a heavy attack lets go: geyser, tidal wave or whirl. The first two parts of a burst really hit what they touch */
function release(f){const q=qOf(f),C=f.E,m={...(f.m.real?MOVES[f.m.real]:f.m),el:f.wp,E:f.E,pow:f.power},x=f.x,y=f.y,F0=f.f,b={x,y,f:F0,q,C,t:0,o:f,m,p:1+f.ch*.75,set:f.hitset,ph:rnd(0,9)};f.full=false;shake=Math.max(shake,.3+.55*q);snd('splash',.6+q);if(q>.9)stop=Math.max(stop,.06);
 if(m.fx=='up'&&f.wp=='bow'){bursts.push({...b,k:'rain',x:x+F0*(120+50*q),w:95+60*q,h:300,d:1.15,win:[.26,.80],hit:[-(95+60*q),95+60*q,-300,0]})}
 else if(m.fx=='up'&&f.wp=='void'){const w=80+62*q;bursts.push({...b,k:'hole',x:x+F0*78,y:y-88,w,h:w,d:.95,win:[.44,.62],hit:[-w,w,-w,w+30]})}
 else if(m.fx=='up'){const w=28+26*q,h=135+135*q,X=x+F0*20;bursts.push({...b,k:'up',x:X,w,h,d:.62,hit:[-w*1.3,w*1.3,-h,0]});}
 if(m.fx=='ring'){const w=105+85*q,h=52+58*q;bursts.push({...b,k:'ring',w,h,d:.60,hit:[-w,w,-h,0]});}
 if(m.fx=='wave'){const s=.85+.75*q;shots.push({x:x+F0*50,y:y-2-54*s,by:y,vx:F0*(f.wp=='bow'?1050:560+90*q),t:0,d:f.wp=='bow'?.62:.32+.10*q,o:f,p:1+f.ch,s,q,set:f.hitset,E:f.E,el:f.wp,pow:f.power});}
 burstExtra(f,q);ultStart(f,q);pools.push({x,y,r:40+70*q,t:0,d:.8,C})}
function burstHits(){for(const b of bursts)if(b.k=='hole'){if(b.t<.44)for(const e of F){if(e==b.o||e.dead>0||e.stock<=0||e.inv>0)continue;const dx=b.x-e.x,dy=b.y+44-e.y,d=Math.hypot(dx,dy);if(d<330&&d>6){const v=(250+170*b.q)/120*Math.min(1,d/40);e.x+=dx/d*v;if(!e.ground)e.vy+=dy/d*26;if(Math.random()<.3)pullIn(b.x,b.y,rnd(90,190),b.C)}}else if(!b.pop){b.pop=true;snd('boom',.8);shock(b.x,b.y,230,1.3,.5);sparks(b.x,b.y,0,Math.PI,34,1500,b.C,4);kick(b.x,b.y,.9,.5,.8);shake=Math.max(shake,.8)}}
 for(const b of bursts)if(b.t>=(b.win?b.win[0]:0)&&b.t<(b.win?b.win[1]:.24))for(const e of F){if(e==b.o||e.dead>0||e.stock<=0||e.inv>0||b.set.has(e))continue;const h=b.hit;if(e.x+15>b.x+h[0]&&e.x-15<b.x+h[1]&&e.y-HT<b.y+h[3]&&e.y-10>b.y+h[2]){b.set.add(e);hurt(b.o,e,b.m,e.x,e.y-55,b.p)}}}
function liquidFx(dt){for(const l of[drops,splats,bursts,pools])for(let i=l.length-1;i>=0;i--){const p=l[i];p.t+=dt;if(p.t>p.d){l.splice(i,1);continue}if(l!=drops)continue;if(p.to){const k=1-Math.exp(-11*dt);p.x+=(p.to[0]-p.x)*k-(p.to[1]-p.y)*k*.5;p.y+=(p.to[1]-p.y)*k+(p.to[0]-p.x)*k*.5;continue}
  const oy=p.y;p.vy+=1350*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;let g=oy<=0&&p.y>=0&&Math.abs(p.x)<MAIN.w/2?0:null;for(const s of SOFT)if(oy<=s.y&&p.y>=s.y&&p.x>s.x&&p.x<s.x+s.w)g=s.y;if(g!=null){if(pools.length<40)pools.push({x:p.x,y:g,r:p.r*2.1,t:0,d:.55,C:p.C});l.splice(i,1)}}
 for(let i=ghosts.length-1;i>=0;i--)if(!ghosts[i].hist.some(h=>time-h.t<TRAIL))ghosts.splice(i,1)}
const TRAIL=.24;
let ink='',fg=null;const edgeOn=()=>{fg.fillStyle=fg.strokeStyle=ink;fg.lineWidth=5;fg.lineJoin='round'};
const disc=(x,y,r,col,ry=r)=>{if(r<=.4)return;fg.fillStyle=col;fg.beginPath();fg.ellipse(x,y,r,Math.max(.6,ry),0,0,TAU);if(ink){edgeOn();fg.stroke()}fg.fill()};
const poly=(p,col)=>{fg.fillStyle=col;fg.beginPath();smooth(fg,p);if(ink){edgeOn();fg.stroke()}fg.fill()};
const three=(C,fn)=>{if(ink){ink=hex(C.liq,-.74);fn(1,ink);return}fn(1,hex(C.liq,-.34));fn(.80,C.liq);fn(.36,C.hi)};
const run=(p,first)=>{first?fg.moveTo(p[0][0],p[0][1]):fg.lineTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++)fg.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);const e=p[p.length-1];fg.lineTo(e[0],e[1])};
const HALO={};const halo=(x,y,r,C,a)=>{if(ink)return;const k=HALO[C.liq]||(HALO[C.liq]=layer(64,64,1,g=>glow(g,32,32,32,C.glow||C.liq)));fg.save();fg.globalCompositeOperation='lighter';fg.globalAlpha=clamp(a);fg.drawImage(k,x-r,y-r,2*r,2*r);fg.restore()};
function tongue(x,y,w,h,lean,k,col){const tx=x+lean*h,ty=y-h*k;poly([[x-w*k,y+2],[x-w*.62*k+lean*h*.2,y-h*.4*k],[tx-w*.24*k,ty+w*.5],[tx,ty-w*.2],[tx+w*.24*k,ty+w*.5],[x+w*.62*k+lean*h*.2,y-h*.4*k],[x+w*k,y+2]],col)}
function drawBurst(b){const k=b.t/b.d,up=k<.28?ease(k/.28):1,fade=k>.5?(k-.5)/.5:0,C=b.C;
 if(b.k=='up'){const h=b.h*up*(1-fade*.55),w=b.w*(1-fade*.8);three(C,(s,col)=>{const L=[],R=[];for(let i=0;i<=9;i++){const f=i/9,ww=w*s*(1.15-.55*f+.35*f*f)*(1+.16*Math.sin(f*11-time*24+b.ph)),cx=b.x+Math.sin(f*6-time*13+b.ph)*w*.20*f;L.push([cx-ww,b.y-h*f*(.9+.1*s)]);R.push([cx+ww,b.y-h*f*(.9+.1*s)])}poly(L.concat(R.reverse()),col)});
  three(C,(z,col)=>{for(let i=0;i<7;i++){const s=(i-3)/3;tongue(b.x+s*w*.78,b.y-h*.80,w*.40*(1-fade*.6),h*(.30+.20*Math.abs(Math.sin(i*2.1+b.ph+time*7))),s*1.05,z,col)}});for(let i=0;i<4;i++){const s=i%2?1:-1,y=b.y-h*(.28+i*.14);three(C,(z,col)=>tongue(b.x+s*w*.8,y,w*.26*(1-fade),h*.20,s*1.1,z,col))}for(const s of[-1,1])three(C,(z,col)=>tongue(b.x+s*w*1.1,b.y,w*.42*(1-fade),h*.36,s*.5,z,col))}
 else{const w=b.w*mix(.45,1.08,Math.sqrt(k)),h=b.h*Math.sin(Math.PI*Math.min(1,k*.9+.12));three(C,(z,col)=>disc(b.x,b.y-2,w*(.94+.06*z),col,(9+8*b.q)*z*(1-fade)));for(let i=0;i<8;i++){const s=(i-3.5)/3.5,hh=h*(.62+.38*Math.abs(Math.sin(i*2.3+b.ph)));three(C,(z,col)=>tongue(b.x+s*w*.92,b.y,(11+9*b.q)*(1-fade*.7),hh,s*.55,z,col))}}}
function swirl(f,front){const q=qOf(f),C=f.E,J=f.b.J;if(f.phase!='hold'||!f.m)return;const R=34+26*q;if(!front){three(C,(z,col)=>disc(f.x,f.y-1,(34+52*q+4*Math.sin(time*16))*z,col,(6+7*q)*z));for(let i=0;i<6;i++){const s=(i-2.5)/2.5;three(C,(z,col)=>tongue(f.x+s*(30+44*q),f.y,5+5*q,(14+44*q)*(.6+.4*Math.sin(time*15+i*2)),s*.25,z,col))}}
 for(const[g,col]of[[1,hex(C.liq,-.32)],[.72,C.liq],[.3,C.hi]])for(let r=0;r<2;r++)for(let i=0;i<=80;i++){const h=i/80,a=time*12+h*6.5+r*Math.PI;if((Math.sin(a)>0)!=front)continue;disc(f.x+Math.cos(a)*R*(.8+.4*h),f.y-8-h*(70+62*q)+Math.sin(a)*7,(2+8*q*Math.sin(h*Math.PI)+2)*g,col)}
 if(front){const r=5+15*q;three(C,(z,col)=>{const p=[];for(let i=0;i<14;i++){const a=i/14*TAU,o=r*z*(1+.22*Math.sin(a*3+time*19)+.12*Math.sin(a*5-time*13));p.push([J.tip[0]+Math.cos(a)*o,J.tip[1]+Math.sin(a)*o])}poly(p,col)});if(q>=1&&(time*16|0)%2)disc(J.tip[0],J.tip[1],r*.8,'#ffffff')}}
function drawSplat(s){const k=s.t/s.d,r=s.r*(.5+.7*Math.sqrt(k))*(1-k*.3),n=s.sp;three(s.C,(z,col)=>{const p=[],tips=[];for(let i=0;i<n;i++){const v=Math.abs(Math.sin(i*2.7+s.a*3)),a=s.a+(i+.35*Math.sin(i*5.1+s.a))/n*TAU,L=r*z*(.72+.75*v),w=.16;for(const[d,l]of[[-w,.80],[0,1],[w,.80]])p.push([s.x+Math.cos(a+d)*L*l,s.y+Math.sin(a+d)*L*l]);const b=a+Math.PI/n;p.push([s.x+Math.cos(b)*r*z*.42,s.y+Math.sin(b)*r*z*.42]);tips.push([a,L,v])}poly(p,col)});if(k<.55)disc(s.x,s.y,r*.26,'#ffffff')}
function liquidPass(front){const live=F.filter(f=>!(f.dead>0)&&f.stock>0&&f.b.J),one=(C,fn)=>{if(ink)ink=hex(C.liq,-.74);fn()};
 if(!front){for(const p of pools){const k=p.t/p.d,r=p.r*(.6+.5*Math.sqrt(k));three(p.C,(z,col)=>disc(p.x,p.y,r*z,col,Math.max(2,r*.14)*(1-k)*z))}for(const f of live)if(f.wp=='fist')swirl(f,false);for(const b of bursts){if(ULT[b.k]&&ULT[b.k][b.m.el])continue;halo(b.x,b.y-b.h*.45,b.w+b.h,b.C,.7*(1-b.t/b.d));drawBurst(b)}}
 else{for(const f of live)if(f.wp=='fist')one(f.E,()=>swirl(f,true));for(const s of splats){halo(s.x,s.y,s.r*2.4,s.C,.8*(1-s.t/s.d));one(s.C,()=>drawSplat(s))}for(const p of drops)one(p.C,()=>{const r=p.r*(p.to?1:1-p.t/p.d*.5),v=Math.hypot(p.vx,p.vy);if(v>160){const u=p.vx/v,w=p.vy/v,t=r*2.6;fg.fillStyle=ink||p.C.liq;fg.beginPath();fg.moveTo(p.x-w*r,p.y+u*r);fg.lineTo(p.x-u*t,p.y-w*t);fg.lineTo(p.x+w*r,p.y-u*r);fg.closePath();if(ink){edgeOn();fg.stroke()}fg.fill()}disc(p.x,p.y,r,p.C.liq);disc(p.x-r*.3,p.y-r*.35,ink?0:r*.3,p.C.hi,r*.2)})}}
function layerLiquid(front){if(!F.length)return;fg=c;fg.save();ink='#000';liquidPass(front);ink='';liquidPass(front);fg.restore()}
