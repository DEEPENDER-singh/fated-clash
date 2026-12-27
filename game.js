/* Island brawl: stage, physics, knock-back, bot, camera, HUD, sound. World units are pixels, y points down, stage top is y = 0. */
const $=i=>document.getElementById(i),cv=$('c'),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
/* the canvas everything is painted on; the background swaps it for its own while it is being painted */
let c=cv.getContext('2d',{alpha:false});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAIN={x:-430,w:860,h:150},SOFT=[{x:-330,y:-168,w:190},{x:140,y:-168,w:190}],BLAST={l:-1010,r:1010,t:-820,b:620},G=1750;
let W=0,Hh=0,D=1,state='menu',F=[],parts=[],rings=[],beams=[],words=[],stop=0,slow=0,shake=0,time=0,cam={x:0,y:-120,z:.9},sel='kaze',sel2='pahaad',two=false,who=0,wins=[0,0],level=1,countT=0,mute=false,endT=0;

/* ---------- sound ---------- */
let AC=null,MO=null;
/* everything passes one limiter, so many loud sounds together do not crackle */
const master=()=>{if(!MO){MO=AC.createGain();MO.gain.value=.62;const l=AC.createDynamicsCompressor(),o=AC.createGain();l.threshold.value=-10;l.knee.value=6;l.ratio.value=16;l.attack.value=.002;l.release.value=.14;o.gain.value=.92;MO.connect(l).connect(o).connect(AC.destination)}return MO};
const audio=()=>{if(!AC)try{AC=new(window.AudioContext||webkitAudioContext)()}catch(e){}if(AC&&AC.state=='suspended')AC.resume().catch(()=>{});voiceLoad()};
function snd(k,v=1){if(!AC||mute)return;const t=AC.currentTime,noise=(d,a,b,g,q=1)=>{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),h=AC.createGain();s.buffer=noiseBuf();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d);h.gain.setValueAtTime(g,t);h.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(h).connect(master());s.start(t,Math.random()*(1.95-d),d)},
 tone=(f,to,d,g,ty='sine')=>{const o=AC.createOscillator(),h=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);h.gain.setValueAtTime(g,t);h.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(h).connect(master());o.start(t);o.stop(t+d)};
 if(k=='swing')noise(.16,900,3000,.13);if(k=='heavy')noise(.28,400,2200,.25);if(k=='hit'){noise(.12,1700,300,.35*v,.7);tone(190,60,.15,.3*v)}if(k=='big'){noise(.3,1400,120,.55,.6);tone(150,38,.35,.5)}if(k=='jump')tone(260,520,.10,.09);if(k=='land')noise(.07,300,120,.16);if(k=='dodge')noise(.15,2600,900,.10);if(k=='ko'){tone(420,50,.9,.45,'sawtooth');noise(.8,1200,70,.6,.5)}if(k=='splash'){noise(.5,900,180,.5*v,.6);tone(240,70,.35,.28*v);tone(520,1300,.12,.06)}if(k=='full')tone(500,1500,.16,.14,'triangle');if(k=='zap'){for(let i=0;i<3;i++)tone(rnd(900,2400),rnd(80,300),.05+.06*i,.13,'sawtooth');noise(.18,4200,1500,.22,.6)}if(k=='fire')noise(.45,260,900,.42,.5);if(k=='holy'){tone(880,1320,.5,.13);tone(1320,1760,.6,.09)}if(k=='poison'){tone(180,520,.12,.18);tone(320,140,.22,.14)}if(k=='boom'){noise(.9,900,50,.95*v,.4);tone(110,26,.7,.75*v)}if(k=='pick'){tone(520,1040,.12,.16,'triangle');tone(1040,1560,.2,.10)}if(k=='break'){noise(.22,5200,900,.42,.7);tone(700,120,.2,.18,'square')}if(k=='ult'){tone(62,30,.8,.75*v);noise(.7,2600,110,.5*v,.5);tone(1400,240,.3,.09,'sawtooth')}if(k=='twang'){tone(220,150,.16,.2,'triangle');noise(.14,2600,5200,.14)}if(k=='ice'){for(let i=0;i<4;i++)tone(rnd(1800,3600),rnd(2200,4200),.18+i*.05,.05);noise(.18,6200,2600,.18,.9)}if(k=='void'){tone(150,30,.3,.45*v);tone(520,90,.16,.10,'sawtooth');noise(.22,300,1900,.22)}if(k=='count')tone(440,440,.14,.18,'triangle');if(k=='go')tone(660,880,.35,.22,'triangle')}

/* ---------- fighters ---------- */
/* fighter size: SZ scales the body and the weapon in its hand, HT is the height that can be hit */
/* smaller on phones, so the stage looks bigger around them */const small=matchMedia('(pointer:coarse)').matches||innerWidth<700,SZ=small?.67:.80,HT=small?73:86;
class Fighter{
 constructor(id,x,f,bot){this.id=id;this.C=CHARS[id];this.b=new Body(id);this.b.sc=SZ;this.bot=bot;this.x=x;this.y=0;this.f=f;this.stock=3;this.lim=bot?.15:.35;this.name=this.C.name;this.in={x:0,y:0,h:false};this.press={};this.ai={t:0,r:0};this.reset();this.b.blink=0}
 arm(k){this.wp=this.b.wp=k;this.dur=ARMS[k].n;this.b.limb='f';this.E=k=='fist'?this.C:ARMS[k]}
 get atk(){return this.C.atk*ARMS[this.wp].sp}
 get power(){return this.C.pow*ARMS[this.wp].dm}
 reset(){Object.assign(this,{vx:0,vy:0,dmg:0,ground:false,jumps:2,recs:1,stun:0,dodge:0,dcd:0,inv:0,m:null,mt:0,run:0,ph:0,drop:0,wall:0,air:0,hist:[],dead:0,ch:0,last:null,lastT:0,rot:0,fast:false,trail:0,squash:0,st:{}});this.arm('fist')}
 move(k){const m=armMove(this,k);if(!m||this.m)return;const C=this.E;this.b.limb=m.lim||'f';this.k=k;this.m=m;this.mt=0;this.ph2=0;this.hitset=new Set;this.ch=0;this.hold=!!m.ch;this.b.flip=m.p[1].wa>=m.p[0].wa?1:-1;this.p0={...this.b.pose};this.p0.wa=near(this.p0.wa,m.p[0].wa);this.p0.r=0;this.swung=false;if(this.hist.length>2)ghosts.push({hist:this.hist,C,el:this.wp,q:0});this.hist=[];this.full=false;if(this.in.x&&!m.both)this.f=Math.sign(this.in.x);if(m.air&&k!='rec')this.vy=Math.min(this.vy,40);if(k=='rec')this.recs--}
 act(k){ // k: light, heavy, jump, dodge
  if(this.stun>0||this.dead||state!='play')return false;const i=this.in;
  /* a full bar: one tap is enough */if(k=='heavy'&&this.lim>=1&&!this.bot&&limitStart(this,true))return true;
  if(k=='pick'){const p=this.wp!='fist'&&!this.m&&nearPick(this);if(!p)return false;takePick(this,p);return true}
  if(k=='jump'){if(this.m||this.dodge>0)return false;if(this.ground&&i.y>0&&this.onSoft){this.drop=.22;this.ground=false;this.y+=3;return true}
   if(this.wall&&!this.ground){this.vx=-this.wall*430;this.vy=-640;this.f=-this.wall;this.wall=0;this.jumps=Math.max(this.jumps,1);puff(this.x,this.y-40,5);snd('jump');return true}
   if(this.ground||this.air<.08){this.vy=-690;this.ground=false;this.air=1;puff(this.x,this.y,6)}else if(this.jumps>0){this.jumps--;this.vy=-640;rings.push({x:this.x,y:this.y,r:8,t:0,d:.28,c:'#ffffff',fl:.35});}else return false;this.fast=false;if(i.x)this.vx=i.x*330*this.C.spd;snd('jump');return true}
  if(k=='dodge'){if(this.dcd>0||this.m)return false;this.dodge=.30;this.inv=.30;this.dcd=this.ground?.75:1.5;const x=i.x,y=this.ground?0:i.y||(x?0:0),s=x||y?620:0,l=Math.hypot(x,y)||1;this.vx=x/l*s;this.vy=this.ground?0:y/l*s*.9-(y?0:60);snd('dodge');return true}
  if(this.m){const n=this.m.next;if(k=='light'&&n&&this.phase=='post'){this.m=null;this.move(n);return true}return false}if(this.dodge>.08)return false;
  if(isBomb(this.wp)&&(k=='light'||this.ground))this.move(k=='light'?'thr':'thh');else if(this.ground)this.move(k=='light'?(i.y>0?'dl':i.x?'sl':'n1'):(i.y>0?'dh':i.x?'sh':'nh'));
  else if(k=='heavy'){if(i.y>0)this.move('da');else if(this.recs>0)this.move('rec');else return false}else this.move(i.y>0?'da':i.x?'sa':'na');return true}
 step(dt){if(this.dead>0){this.dead-=dt;if(this.dead<=0&&this.stock>0)this.respawn();return}if(this.stock<=0)return;
  const C=this.C,i=this.in,a=this.atk;this.inv=Math.max(0,this.inv-dt);this.dcd=Math.max(0,this.dcd-dt);this.drop=Math.max(0,this.drop-dt);this.lastT=Math.max(0,this.lastT-dt);this.squash*=Math.exp(-12*dt);
  if(this.plat>0){this.plat-=dt;this.x=0;this.vx=this.vy=0;this.y=-300;this.ground=true;if(i.x||i.y||this.m||this.plat<=0||this.press.jump){this.plat=0;this.ground=false}}
  // buffered buttons
  for(const k in this.press){this.press[k]-=dt;if(this.press[k]<=0)delete this.press[k];else if(this.act(k))delete this.press[k]}
  if(this.stun>0){this.stun-=dt;const s=Math.hypot(this.vx,this.vy);this.rot=s>620||this.rot?this.rot+dt*clamp(s/70,3,15)*-Math.sign(this.vx||1)*this.f:0;if(s>520&&Math.random()<.5)parts.push(smoke(this.x+rnd(-8,8),this.y-55+rnd(-14,14)));if(this.stun<=0){this.rot=0}}
  else if(this.dodge>0){this.dodge-=dt;this.vx*=Math.exp(-4*dt);if(!this.ground)this.vy*=Math.exp(-4*dt)}
  else if(this.m){const m=this.m,pre=m.pre*a,act=m.act*Math.sqrt(a),post=m.post*a;
   if(this.hold&&this.mt>=pre){this.phase='hold';if(i.h&&this.ch<.55){this.ch+=dt;this.vx*=Math.exp(-10*dt);this.mt=pre}else{this.hold=false}}
   if(!this.hold||this.mt<pre)this.mt+=dt;const t=this.mt;this.phase=t<pre?'pre':this.hold?'hold':t<pre+act?'act':'post';
   if(this.phase=='act'){if(!this.swung){this.swung=true;if(m.shoot){shootOne(this);this.dur--}else if(m.thr){throwBomb(this);this.dur--}else{if(!isBomb(this.wp))this.dur-=m.ch?2:1;snd(m.ch?'heavy':'swing');if(m.mv){this.vx=m.mv[0]*this.f+(this.ground?0:this.vx*.4);if(m.mv[1])this.vy=m.mv[1];if(this.k=='rec'){this.vx=i.x*210;this.ground=false}}if(m.ch)this.special()}}}
   else if(this.ground)this.vx*=Math.exp(-9*dt);
   if(!this.ground&&this.phase!='act')this.vx+=clamp(i.x*300*C.spd-this.vx,-900*dt,900*dt);
   if(t>=pre+act+post)this.m=null}
  else{const tv=i.x*(this.ground?372:335)*C.spd*(this.st.frost>0?.6:1),ac=this.ground?3600:1900;this.vx+=clamp(tv-this.vx,-ac*dt,ac*dt);if(i.x)this.f=Math.sign(i.x);this.fast=!this.ground&&i.y>0&&this.vy>-120}
  // gravity and drag
  if(!this.ground&&!(this.plat>0)&&!(this.dodge>.05)){const max=this.fast?980:this.stun>0?1500:640;this.vy=Math.min(this.vy+G*(this.stun>0?.82:this.fast?1.7:1)*dt,Math.max(max,this.vy*(1-dt)));if(this.stun>0){this.vx*=Math.exp(-.95*dt);if(this.vy<0)this.vy*=Math.exp(-.5*dt)}}
  const oy=this.y,ox=this.x;this.x+=this.vx*dt;this.y+=this.vy*dt;const was=this.ground;if(!(this.plat>0))this.ground=false;this.onSoft=false;this.wall=0;
  if(this.vy>=0&&!(this.plat>0)){const land=(y,s)=>{if(this.stun>0&&this.vy>520){this.y=y;this.vy*=-.55;this.vx*=.8;puff(this.x,y,10);snd('land');return}this.y=y;this.ground=true;this.onSoft=s;if(!was){if(this.vy>260){puff(this.x,y,5);snd('land');this.squash=.16}if(this.m&&this.m.air&&this.phase!='pre'){this.m=null}}this.vy=0;this.jumps=2;this.recs=1;this.air=0};
   if(oy<=1&&this.y>=0&&Math.abs(this.x)<MAIN.w/2+8)land(0,false);else if(!this.drop)for(const p of SOFT)if(oy<=p.y+1&&this.y>=p.y&&this.x>p.x-6&&this.x<p.x+p.w+6){land(p.y,true);break}}
  if(!this.ground)this.air+=dt;
  if(this.y>6&&this.y-100<MAIN.h&&Math.abs(this.x)<MAIN.w/2+16){const s=Math.sign(ox)||1;if(this.stun>0&&Math.abs(this.vx)>300)this.vx*=-.6;else{this.vx=0;if(i.x==-s&&this.stun<=0){this.wall=-s;this.vy=Math.min(this.vy,150);this.f=-s}}this.x=s*(MAIN.w/2+16)}
  if(this.x<BLAST.l||this.x>BLAST.r||this.y<BLAST.t||this.y>BLAST.b){this.fall();return}
  this.animate(dt);if(this.m&&this.phase=='act')this.strike()}
 special(){release(this)}
 animate(dt){const w=this.wp;let T,k=22,pl=0;this.ph+=dt*Math.abs(this.vx)/(205*SZ);this.b.loose=false;this.b.mood='';
  if(this.stun>0){T={...HURT,r:0};k=40;this.b.loose=true;this.b.mood='hurt'}else if(this.dodge>0){T=DODGE;k=40}
  else if(this.m){const m=this.m,a=this.atk,pre=m.pre*a,act=m.act*Math.sqrt(a),t=this.mt;this.b.mood='atk';k=0;if(this.phase=='pre')T=lerpP(this.p0,m.p[0],ease(clamp(t/pre)));else if(this.phase=='hold'){T={...m.p[0]};T.hx+=Math.sin(time*70)*1.6*this.ch*2}else if(this.phase=='act'){const f=clamp((t-pre)/act);T=lerpP(m.p[0],m.p[1],m.both?f:1-(1-f)**1.7)}else{T=lerpP(m.p[1],m.p[1],1);T.wa+=.10*Math.sin(clamp((t-pre-act)/.12)*Math.PI)}this.b.pose=T;if(m.pull)pl=this.phase=='pre'?clamp(t/pre):this.phase=='hold'?1:0}
  else if(this.wall){T=WALL;this.b.loose=true}
  else if(!this.ground){T=this.vy<60?RISE:FALL;this.b.loose=true;k=14}
  else if(Math.abs(this.vx)>60&&this.in.x){T=runPose(this.ph,w);this.b.loose=true;k=30}
  else if(state=='end'&&this.stock>0){T=WIN;this.b.loose=true;this.b.mood='win';k=9}
  else{const s=Math.sin(time*3.4+this.x*.01);T=ps({hy:-48+1.3*s,fy:27+1.2*s,wa:(w=='hammer'?-1.05:w=='spear'?-.42:w=='knife'?-.35:-.62)+.03*s,...(w=='fist'||w=='void'?{ln:.14,fx:17,fy:7+s,gx:26,gy:1+s}:w=='knife'?{fx:27,fy:10,gx:14,gy:16}:isBomb(w)?{fx:20,fy:4,gx:10,gy:22,wa:-.2}:w=='bow'?{fx:27,fy:12,wa:.38+.03*s}:{})});k=15}
  if(k){const o=this.b.pose;if(!this.m&&o.r)o.r=0;o.wa=near(o.wa,T.wa);if(!noGrip(w)&&Math.abs(o.wa-T.wa)>3.4)o.wa=T.wa;this.b.pose=lerpP(o,T,1-Math.exp(-k*dt));if(!this.m)this.b.flip=1}
  const r=this.rot;this.b.pose.r+=0;const keep=this.b.pose.r;if(this.stun>0)this.b.pose.r=r;this.b.blink=(time+this.x*.001)%3.1<.10?1:0;this.b.pull=mix(this.b.pull||0,pl,1-Math.exp(-(pl?26:60)*dt));this.b.air=!this.ground;this.b.step(this.x,this.y,this.f,dt,this.vx);
  if(this.m&&!this.m.thr&&!this.m.shoot&&!this.m.real&&this.phase=='act'){const J=this.b.J;this.hist.push({a:[...J.tip],b:[...J.mid],t:time});}this.hist=this.hist.filter(h=>time-h.t<TRAIL);liquidStep(this,dt);armStep(this,dt);fxStep(this,dt)}
 strike(){if(this.m.thr||this.m.shoot||this.m.real)return;const J=this.b.J,g=ARMS[this.wp].g,A=[J.base,J.tip];const o=this.prev||A;this.prev=A;for(const e of F){if(e==this||e.dead>0||e.stock<=0||e.inv>0||this.hitset.has(e))continue;let hit=null;const b=e.C.bulk;
   for(let s=0;s<=2&&!hit;s++)for(let i=0;i<=6;i++){const f=i/6,q=s/2,x=mix(mix(o[0][0],o[1][0],f),mix(A[0][0],A[1][0],f),q),y=mix(mix(o[0][1],o[1][1],f),mix(A[0][1],A[1][1],f),q),cy=clamp(y,e.y-HT,e.y-14);if(Math.hypot(x-e.x,y-cy)<(g+15*b)*.88){hit=[mix(x,e.x,.5),y];break}}
   if(hit){this.hitset.add(e);hurt(this,e,this.m,hit[0],hit[1],1+this.ch*.75)}}if(this.mt+.02>this.m.pre*this.atk+this.m.act*Math.sqrt(this.atk))this.prev=null}
 fall(){if(state!='play'){this.b.shift(-this.x,-300-this.y);this.x=0;this.y=-300;this.vx=this.vy=0;this.stun=0;return}const cx=clamp(this.x,BLAST.l+20,BLAST.r-20),cy=clamp(this.y,BLAST.t+20,BLAST.b-20),a=Math.atan2(-120-cy,-cx);this.stock--;{const o=F.find(e=>e!=this),P=PAL[o?ekey(o.wp,o.E):this.id];beams.push({x:cx,y:cy,a,t:0,P});glowAt(cx,cy,620,P[4],.7,1.3);shard(o?ekey(o.wp,o.E):this.id,cx,cy,a,.7,26,1700,1.7)}for(let i=0;i<34;i++){const s=rnd(200,1100),q=a+rnd(-.4,.4);parts.push({x:cx,y:cy,vx:Math.cos(q)*s,vy:Math.sin(q)*s,r:rnd(3,10),t:0,d:rnd(.4,1),c:pick([this.C.liq,this.C.hi,'#fff'])})}shake=1;stop=.12;snd('ko');say(this,'k',1);shock(clamp(cx,-700,700),clamp(cy,-500,320),420,1.6,.7);sparks(cx,cy,a,.5,50,2200,this.C,7);kick(clamp(cx,-500,500),clamp(cy,-400,200),1.2,.8,1);const o=F.find(e=>e!=this);koStart(o?o.E.glow||o.E.liq:'#ff4a3c',this.stock<=0);this.m=null;this.stun=0;this.dead=1.5;this.vx=this.vy=0;if(this.stock<=0){state='ko';endT=2.5;slow=.9}}
 respawn(){const s=this.stock;this.reset();this.stock=s;this.b.shift(0-this.x,-300-this.y);this.x=0;this.y=-300;this.plat=2.2;this.inv=2.6;this.f=F.find(e=>e!=this).x>0?1:-1}
 draw(){if(this.dead>0||this.stock<=0||!this.b.J||this.show===false)return;const C=this.C;
  if(this.plat>0){c.save();c.translate(this.x,this.y);c.fillStyle=INK;c.beginPath();c.ellipse(0,6,50,11,0,0,TAU);c.fill();c.fillStyle=C.liq;c.beginPath();c.ellipse(0,4,46,8,0,0,TAU);c.fill();c.fillStyle=C.hi;c.beginPath();c.ellipse(-8,2.6,26,3.4,0,0,TAU);c.fill();c.restore()}
  c.save();if(this.squash>.01){c.translate(this.x,this.y);c.scale(1+this.squash*.6,1-this.squash);c.translate(-this.x,-this.y)}if(this.dodge>0)c.globalAlpha=.55;else if(this.inv>0&&(time*14|0)%2)c.globalAlpha=.6;this.b.edge=S0.k=='jungle'||S0.k=='angel'?null:hex(this.C.liq,.45);this.b.draw(c,this.pictureMode(c));c.restore();}
 /* phones: the two fighters are painted in turns, one on every picture. An attack or a hit is always painted fresh */
 pictureMode(){const b=this.b,key=this.wp+b.mood+(b.tint?1:0),same=key==this.picKey&&b.pic&&b.picF==this.f;this.picKey=key;if(!lite())return 0;return same&&this.phase!='act'&&!(this.stun>0)&&b.flash<=.05&&(farN+(this==F[0]?0:1))%2==0?2:1}
}
const near=(a,b)=>{while(a-b>Math.PI)a-=TAU;while(b-a>Math.PI)a+=TAU;return a};
const shots=[];
function hurt(a,e,m,x,y,p){const C=m.E||a.E,P=m.pow||a.power,big=!!m.ch,dm=m.dmg*P*p*(.95+Math.random()*.1);e.dmg+=dm;limitGain(a,dm/(a.bot?105:58));limitGain(e,dm/(e.bot?150:90));const v=(m.kb+m.ks*e.dmg)*(big?p*.5+.5:1)*(.6+.4*P)/e.C.wt,an=m.a*Math.PI/180,d=m.both?(Math.sign(e.x-(m.sx??a.x))||a.f):a.f;e.vx=Math.cos(an)*v*d;e.vy=-Math.sin(an)*v;if(e.ground&&m.a<0)e.vy=-v*.7;e.ground=false;if(e.vy<0)e.y-=2;
 e.stun=clamp(v/1250,.20,1.05);e.rot=0;e.m=null;e.dodge=0;e.plat=0;e.f=-d;e.b.flash=1;e.last=a;curse(m.el||a.wp,e,a,x,y,big);const pw=clamp(v/1100,.25,1.3);stop=Math.max(stop,big?.09+.07*pw:.045+.03*pw);shake=Math.max(shake,.15+.6*pw);snd(v>760?'big':'hit',.4+pw*.35);sayHit(e,big,v);
 hitFx(m.el||a.wp,C,x,y,Math.atan2(e.vy,e.vx),pw,big);if(v>1250)slow=Math.max(slow,.22);powerHit(a,e,m.el||a.wp,C,x,y,dm,pw,big,v)}
const puff=(x,y,n)=>{for(let i=0;i<n;i++)parts.push({x:x+rnd(-14,14),y:y-2,vx:rnd(-110,110),vy:rnd(-70,-10),r:rnd(4,10),t:0,d:rnd(.25,.45),c:'#fff',al:.75})},smoke=(x,y)=>({x,y,vx:0,vy:-20,r:rnd(8,16),t:0,d:.45,c:'#f3f6fa',al:.7});
/* ---------- bot ---------- */
function brain(b,dt){const e=F.find(x=>x!=b),A=b.ai,L=[.35,.65,1][level],i=b.in;if(b.lim>=1&&b.m&&b.m.ch&&b.phase=='hold'){A.h=.2;i.h=true;return}if(b.dead>0||e.dead>0){i.x=i.y=0;i.h=false;if(e.dead>0&&Math.abs(b.x)>120&&b.ground)i.x=-Math.sign(b.x);if(Math.abs(b.x)<400)return}
 A.t-=dt;A.h=(A.h||0)-dt;i.h=A.h>0;const dx=e.x-b.x,ad=Math.abs(dx),dy=e.y-b.y,edge=MAIN.w/2;
 if(Math.abs(b.x)>edge-4&&!b.ground||b.y>20){ // off the island: get home first
  i.x=-Math.sign(b.x);i.y=0;A.j=(A.j||0)-dt;if(b.wall&&A.j<=0){b.press.jump=.05;A.j=.28}else if(b.vy>40&&A.j<=0&&b.stun<=0){if(b.jumps>0&&(b.y>-90||Math.abs(b.x)>edge+140)){b.press.jump=.05;A.j=.34}else if(b.recs>0&&b.y>-10&&b.jumps<=0){b.press.heavy=.05;A.j=.5}}return}
 if(e.m&&(e.phase=='pre'||e.phase=='hold')&&ad<150&&Math.abs(dy)<130&&!A.saw){A.saw=1;if(Math.random()<.18+.42*L){A.dg=.05+.12*(1-L)}}if(!e.m)A.saw=0;if(A.dg>0){A.dg-=dt;if(A.dg<=0){i.x=Math.random()<.5?-Math.sign(dx):Math.sign(dx);b.press.dodge=.05}}
 if(b.m&&b.m.next&&b.phase=='post'&&b.hitset.size&&Math.random()<L*.5)b.press.light=.05;
 if(A.t>0)return;const R=ARMS[b.wp].reach*SZ+42,s=Math.sign(dx)||1;
 const q0=clouds.find(q=>q.o!=b&&Math.abs(q.x-b.x)<q.r+20&&Math.abs(q.y-b.y)<90);if(q0&&Math.random()<L){i.x=Math.abs(b.x)>edge-90?-Math.sign(b.x):Math.sign(b.x-q0.x)||1;A.t=.12;return}
 if(b.wp=='fist'&&(ad>80||Math.random()<.5)){const p=picks.filter(p=>p.y>-330&&Math.abs(p.x-b.x)<560).sort((m,n)=>Math.abs(m.x-b.x)-Math.abs(n.x-b.x))[0];if(p){const X=p.x-b.x;i.y=0;i.x=Math.abs(X)>14?Math.sign(X):0;if(p.y<b.y-60&&Math.abs(X)<150)b.press.jump=.05;if(p.y>b.y+60&&b.onSoft){i.y=1;b.press.jump=.05}A.t=.07+.12*(1-L);return}}
 if(isBomb(b.wp)){i.y=0;A.t=.16+.3*(1-L);if(ad>95&&ad<440&&Math.abs(dy)<190){i.x=0;b.f=s;b.press.light=.08;A.t=.55}else i.x=ad<=95&&Math.abs(b.x)<edge-80?-s:s;return}
if(isShot(b.wp)&&Math.abs(dy)<80&&ad<620){i.y=0;A.t=.12+.25*(1-L);if(ad<95&&Math.random()<.6&&Math.abs(b.x)<edge-90){i.x=-s;A.t=.22;return}b.f=s;i.x=0;const q=Math.random();if(q<.16+.2*L){i.x=ad>190||Math.random()<.4?s:0;if(!i.x&&Math.random()<.5)i.y=1;b.press.heavy=.08;A.h=rnd(.1,.55);A.t=.5}else if(q<.80)b.press.light=.08;else i.x=ad>330?s:-s*(Math.abs(b.x)<edge-120);return}
 A.t=rnd(.05,.16)+(1-L)*rnd(.05,.32);i.y=0;
 if(Math.abs(e.x)>edge+30&&e.y>-60&&!e.ground){i.x=Math.abs(b.x)<edge-70||Math.sign(b.x)!=Math.sign(e.x)?Math.sign(e.x):0;if(ad<140&&Math.random()<L*.6){i.x=s;b.press.light=.05}return}
 if(dy<-70){i.x=ad>26?s:0;if(ad<150&&b.ground&&Math.random()<.35&&ad<70)b.press.heavy=.05,i.x=0;else if(Math.random()<.65)b.press.jump=.05;else if(ad<90&&!b.ground)b.press[Math.random()<.4?'heavy':'light']=.05;return}
 if(dy>70){if(b.onSoft){i.y=1;b.press.jump=.05;A.t=.2}else{i.x=ad>20?s:0;if(ad<60&&!b.ground){i.y=1;b.press.light=.05}}return}
 if(ad>R+60){i.x=s;if(Math.random()<.07)b.press.jump=.05;return}
 if(ad>R-8){i.x=s;const q=Math.random();if(q<.30+.3*L)b.press.light=.08;else if(q<.45+.25*L&&(e.dmg>70||Math.random()<.3)){b.press.heavy=.08;A.h=rnd(.05,.4)}return}
 const q=Math.random();if(q<.16*(1.4-L)){i.x=-s;A.t=.2;return}b.f=s;
 if(e.dmg>85&&q<.62){i.x=Math.random()<.65?s:0;if(!i.x&&Math.random()<.4)i.y=1;b.press.heavy=.08;A.h=rnd(0,.35)}else if(q<.80){i.x=0;i.y=Math.random()<.35?1:0;b.press.light=.08}else if(q<.90)b.press.jump=.05;else{i.x=0;b.press.heavy=.08;A.h=rnd(0,.3)}}

/* ---------- drawing ---------- */
function world(){const keep={...cam};if(V.punch>.005){if(!coarse)cam.z*=1+.085*V.punch;if(!coarse)cam.x=mix(cam.x,V.x,.10*V.punch);if(!coarse)cam.y=mix(cam.y,V.y,.10*V.punch)}paintWorld();Object.assign(cam,keep)}
function paintWorld(){if(LIM){limitDraw();return}if(imp&&!held()){const z=cam.z;c.setTransform(D*z,0,0,D*z,D*(W/2-cam.x*z),D*(Hh/2-cam.y*z));impactDraw(z);koDraw();return}const z=cam.z,sx=shake&&!calm?rnd(-1,1)*shake*13:0,sy=shake&&!calm?rnd(-1,1)*shake*13:0;background();
 c.setTransform(D*z,0,0,D*z,D*(W/2-cam.x*z+sx),D*(Hh/2-cam.y*z+sy));c.drawImage(S0.deck,-550,-300,1100,780);for(const p of SOFT)c.drawImage(S0.plank,p.x-20,p.y-212,230,260);if(S0.d.deckAnim)S0.d.deckAnim(calm?1:time);marksDraw(c);
 for(const f of F)if(!(f.dead>0)&&f.stock>0&&f.show!==false){let gy=null;if(f.y<=2&&Math.abs(f.x)<430)gy=0;for(const p of SOFT)if(f.y<=p.y+2&&f.x>p.x&&f.x<p.x+p.w)gy=p.y;if(gy!=null){const k=clamp(1-(gy-f.y)/420,.25,1);c.fillStyle='rgba(23,19,31,.30)';c.beginPath();c.ellipse(f.x,gy+3,27*k,5.4*k,0,0,TAU);c.fill()}}
 dimScreen();lightsDraw();hotBack();limitGlow();armsBack();layerLiquid(false);fxLayer(c,0);bloom();const o=[...F].sort((a,b)=>(a.m?1:0)-(b.m?1:0));for(const f of o)f.draw();layerLiquid(true);fxLayer(c,1);if(S0.d.front)S0.d.front(calm?1:time);armsFront();numsDraw();
 for(const r of rings){const k=r.t/r.d;c.globalAlpha=1-k;c.strokeStyle=r.c;c.lineWidth=(r.w||6)*(1-k)+.5;c.beginPath();c.ellipse(r.x,r.y,r.r+90*Math.sqrt(k)*(r.w?r.w/9:.5),(r.r+90*Math.sqrt(k)*(r.w?r.w/9:.5))*r.fl,0,0,TAU);c.stroke()}c.globalAlpha=1;
 for(const p of parts){const k=p.t/p.d;if(p.star){c.save();c.translate(p.x,p.y);c.rotate(p.a);for(const[q,col]of[[1.18,INK],[1,p.k],[.62,'#fff']]){c.fillStyle=col;c.beginPath();for(let i=0;i<16;i++){const r=p.r*q*(i%2?.36:i%4?.72:1)*(1.1-k*.5);c.lineTo(Math.cos(i/16*TAU)*r,Math.sin(i/16*TAU)*r)}c.fill()}c.restore();continue}c.globalAlpha=(p.al||1)*(p.al?1-k:1);c.fillStyle=p.c;c.beginPath();const s=p.vx||p.vy?Math.min(1.9,1+Math.hypot(p.vx,p.vy)/700):1;c.ellipse(p.x,p.y,p.r*(1-k*.8)*(p.al?1:s),p.r*(1-k*.8)/(p.al?1:s),Math.atan2(p.vy||0,p.vx||1),0,TAU);c.fill()}c.globalAlpha=1;
 for(const b of beams)koBeam(b);
 if(two&&state!='menu')F.forEach((f,i)=>{if(f.dead>0||f.stock<=0||f.show===false)return;c.save();c.translate(f.x,f.y-156);const q=clamp(.9/z,.8,2);c.scale(q,q);c.font='400 24px Bangers,Impact,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=7;c.strokeStyle=INK;c.strokeText('P'+(i+1),0,0);c.fillStyle=i?'#ffcf4a':'#fff';c.fillText('P'+(i+1),0,0);c.restore()});
 bend();speedLines();
 // edge pointers for fighters outside the view
 c.setTransform(D,0,0,D,0,0);for(const f of F)if(!(f.dead>0)&&f.stock>0){const x=W/2+(f.x-cam.x)*z,y=Hh/2+(f.y-55-cam.y)*z;if(x<-8||x>W+8||y<-8||y>Hh+8){const X=clamp(x,38,W-38),Y=clamp(y,96,Hh-60);c.fillStyle=INK;c.beginPath();c.arc(X,Y,29,0,TAU);c.fill();c.fillStyle=f.C.liq;c.beginPath();c.arc(X,Y,25,0,TAU);c.fill();c.drawImage(FACE[f.id],X-24,Y-24,48,48)}}
 for(const w of words){const k=w.t/w.d,s=k<.12?mix(2.2,1,k/.12):1;c.save();let z=Math.min(w.z,W*.2,Hh*.2);c.font='400 '+z+'px Bangers,Impact,sans-serif';z*=Math.min(1,W*.86/c.measureText(w.s).width);c.translate(W/2,Math.max(Hh*.30,82+z*.95));/* below the HUD, never wider than the screen */c.scale(s,s);c.globalAlpha=k>.75?(1-k)*4:1;c.font='400 '+z+'px Bangers,Impact,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=16;c.strokeStyle=INK;c.strokeText(w.s,0,0);c.fillStyle=w.c||'#fff';c.fillText(w.s,0,0);c.restore()}comboDraw();cutDraw();koDraw();limitFade()}

/* ---------- HUD ---------- */
const FACE={};for(const id in CHARS){FACE[id]=layer(96,96,2,(g)=>{const b=new Body(id);b.loose=true;for(let i=0;i<70;i++)b.step(0,0,1,1/60,0);const J=b.J;g.translate(48-J.H[0]*1.42,48-(J.H[1]-8)*1.42);g.scale(1.42,1.42);g.beginPath();g.arc(J.H[0],J.H[1]-8,33,0,TAU);g.clip();b.draw(g)})}
const heat=d=>{const s=[[0,'#ffffff'],[35,'#ffe27a'],[75,'#ff9a3c'],[115,'#ef3e36'],[165,'#ff2f6d']];for(let i=1;i<s.length;i++)if(d<s[i][0]){const f=(d-s[i-1][0])/(s[i][0]-s[i-1][0]),h=(a,k)=>parseInt(a.slice(1+k*2,3+k*2),16);return'rgb('+[0,1,2].map(k=>Math.round(mix(h(s[i-1][1],k),h(s[i][1],k),f))).join()+')'}return s[4][1]};
/* The page is only touched when a value has really changed: rewriting it for every picture was a main reason for the lag. */
const HUD=[0,1].map(i=>{const e=$('h'+i),q=k=>e.querySelector(k);return{e,name:q('.n'),dmg:q('.d'),lives:q('.s'),bar:q('.lm'),arm:q('.wb'),was:{}}}),HUDB={};
const onChange=(was,k,v,fn)=>{if(was[k]!==v){was[k]=v;fn(v)}};
const ARM_ZOOM={katana:.62,hammer:.62,spear:.42,knife:.95,bow:.58,void:.86},ARM_MID={katana:32,hammer:30,spear:28,knife:18,bow:0,void:13};
function armIcon(w,k){w.hidden=k=='fist';if(k=='fist')return;w.width=w.height=72;const g=w.getContext('2d'),z=ARM_ZOOM[k]||1.1;g.translate(36,36);g.rotate(-.7);g.scale(z,z);g.translate(-(ARM_MID[k]??12),0);armArt(g,k,1,0,[.64,-.77])}
function hud(){
 onChange(HUDB,'shown',koA||LIM?0:1,v=>$('hud').style.opacity=v);
 F.forEach((f,i)=>{const h=HUD[i],w=h.was,full=f.lim>=1;
  onChange(w,'name',f.name,v=>h.name.textContent=v);
  onChange(w,'dmg',Math.round(f.dmg),v=>{h.dmg.textContent=v;h.e.style.setProperty('--heat',heat(v))});
  onChange(w,'lives',f.stock,v=>h.lives.innerHTML=[0,1,2].map(k=>`<i class="${k<v?'':'x'}"></i>`).join(''));
  onChange(w,'bar',Math.round(clamp(f.lim||0)*50),v=>h.bar.style.setProperty('--l',v/50));
  onChange(w,'full',full,v=>h.bar.classList.toggle('full',v));
  onChange(w,'key',coarse||f.bot?'':'Press '+(two&&!i?'G':'K')+'!',v=>h.bar.dataset.k=v);
  onChange(w,'arm',f.wp,v=>armIcon(h.arm,v))});
 if(!mine)return;
 onChange(HUDB,'swap',mine.wp=='fist'||!nearPick(mine),v=>$('pk').hidden=v);
 if(!coarse)return;
 onChange(HUDB,'limit',mine.lim>=1,v=>{$('hv').textContent=v?'Limit!':'Heavy';$('hv').classList.toggle('lim',v)});
 onChange(HUDB,'charge',mine.phase=='hold'&&mine.m?Math.round(clamp(mine.ch/.55)*24):0,v=>$('hv').style.setProperty('--q',v/24))}

/* ---------- loop ---------- */
const KEY=[{},{}],keys=KEY[0];let mine=null;
function input(){if(!mine)return;if(two){const k=KEY[1],i=F[1].in;i.x=(k.r?1:0)-(k.l?1:0);i.y=k.d?1:0;i.h=!!k.heavy}const i=mine.in;let x=(keys.r?1:0)-(keys.l?1:0),y=keys.d?1:0;if(stick.on){x=Math.abs(stick.x)>.32?Math.sign(stick.x):0;y=stick.y>.55?1:0}i.x=x;i.y=y;i.h=!!keys.heavy}
function sim(dt){time+=dt;for(const f of F){if(f.bot&&state=='play')brain(f,dt);if(state!='play'){f.in.x=0;f.in.y=0;f.in.h=false}if(f.glide){f.vy=Math.min(f.vy,330);if(f.ground)f.glide=false}f.step(dt);chargeSound(f)}
 const[a,b]=F;if(a&&b&&!a.dead&&!b.dead&&a.ground&&b.ground&&Math.abs(a.y-b.y)<20&&!a.dodge&&!b.dodge){const d=b.x-a.x;if(Math.abs(d)<36){const p=(36-Math.abs(d))*5*dt*(Math.sign(d)||1);a.x-=p;b.x+=p}}
 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t+=dt;s.x+=s.vx*dt;for(const e of F)if(e!=s.o&&!s.hit&&!(e.dead>0)&&e.stock>0&&e.inv<=0&&!s.set.has(e)&&Math.abs(e.x-s.x)<44*s.s&&e.y>s.y-54*s.s&&e.y-HT<s.y+54*s.s){s.hit=1;s.set.add(e);hurt(s.o,e,{...MOVES.sh,dmg:12,kb:330,ks:4.6,el:s.el,E:s.E,pow:s.pow},e.x,e.y-55,s.p)}if(s.t>s.d)shots.splice(i,1)}burstHits();armSim(dt)}
function fx(dt){liquidFx(dt);armFx(dt);fxTick(dt);for(const l of[parts,rings,beams,words])for(let i=l.length-1;i>=0;i--){const p=l[i];p.t+=dt;if(p.vx!=null){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=p.g*dt;else if(!p.to){p.vx*=.94;p.vy*=.94}}if(p.to){p.x+=(p.to.x-p.x)*dt*7;p.y+=(p.to.y-60-p.y)*dt*7}if(p.t>(p.d||.7))l.splice(i,1)}if(parts.length>420)parts.splice(0,parts.length-420);shake=Math.max(0,shake-dt*2.6);}
/* phone: a still camera like on a computer. The whole stage is in view; it only backs off a little when a fighter is far out, and arrows show the rest */
function stillCam(dt){const land=W>Hh,hp=land?46:70,A=F.filter(f=>!(f.dead>0)&&f.stock>0),mx=0,hw=land?880:620;let l=mx-hw,r=mx+hw,t=-390,b=64;const z0=Math.min(W/(r-l),(Hh-hp)/(b-t),1.5);for(const f of A){l=Math.min(l,f.x+20);r=Math.max(r,f.x-20);t=Math.min(t,f.y-20);b=Math.max(b,f.y-50)}
 const z=Math.max(z0*.8,Math.min(z0,W/(r-l),(Hh-hp)/(b-t))),k=state=='intro'?1:1-Math.exp(-2.6*dt),lim=(v,m)=>clamp(v,-m,m);cam.z+=(z-cam.z)*k;cam.x+=(lim((l+r)/2,mx?300:190)-cam.x)*k;cam.y+=(clamp((t+b)/2,-260,-40)-hp/2/cam.z-cam.y)*k}
function camera(dt){if(coarse)return stillCam(dt);const wide=coarse&&W>Hh,nar=W<700,mg=nar?110:190;let l=nar?-260:-620,r=nar?260:620,t=nar?-260:-400,b=56;for(const f of F)if(!(f.dead>0)&&f.stock>0){const x=clamp(f.x,-760,760),y=clamp(f.y,-560,330);l=Math.min(l,x-mg);r=Math.max(r,x+mg);t=Math.min(t,y-(wide?150:190));b=Math.max(b,y+50)}for(const q of bursts)if(q.k=='up')t=Math.min(t,q.y-q.h*1.45);const hp=wide?46:70,z=clamp(Math.min(W/(r-l),(Hh-hp)/(b-t+(wide?34:60))),.28,1.5),k=1-Math.exp(-4.2*dt);cam.z+=(z-cam.z)*(coarse&&z>cam.z?1-Math.exp(-1.3*dt):k);cam.x+=((l+r)/2-cam.x)*k;cam.y+=((t+b)/2+(hp*.22)/cam.z-cam.y)*k}
let acc=0;function tick(dt){satanTick(dt);angelTick(dt);if(LIM){limitTick(dt);return}if(held()){cut.t+=dt;return}let d=dt;koTick(dt);if(state=='intro')introTick(dt);if(state=='count'){const o=Math.ceil(countT);countT-=dt;const n=Math.ceil(countT);if(n!=o&&n>0){words.push({s:''+n,t:0,d:.7,z:110,c:'#fff'});snd('count')}if(countT<=0){state='play';words.push({s:'Fight!',t:0,d:.8,z:110,c:'#ffe27a'});snd('go');clip('an_fight',1.1)}}
 if(state=='ko'){endT-=dt;if(endT<=0)finish()}
 fx(dt);if(stop>0){stop-=dt;d=0}else if(slow>0){slow-=dt;d*=.3}input();acc+=d;let n=0;while(acc>=1/120&&n++<8&&!LIM){sim(1/120);acc-=1/120}if(n>8)acc=0;camera(dt)}
let menuB={};
let menuN=0;function drawMenu(dt){time+=dt;menuN++;let nth=0;for(const k in menuB){/* phones: the chosen card moves smoothly, the others take turns */if(coarse&&(menuN+nth++)%(k==sel?2:4)&&menuN>8)continue;const m=menuB[k],b=m.b,g=m.c.getContext('2d'),w=m.c.clientWidth,h=m.c.clientHeight,q=Math.min(2,devicePixelRatio||1);if(m.c.width!=Math.round(w*q)){m.c.width=Math.round(w*q);m.c.height=Math.round(h*q)}const on=k==sel||two&&k==sel2,s=Math.sin(time*3.2),w0=on?KINDS[(time/1.3|0)%KINDS.length]:'fist';b.wp=w0;b.loose=on;b.pw=0;b.mood=on?'win':'';const T=on?ps({...WIN,wa:WIN.wa+.05*s}):ps({hy:-48+1.3*s,ln:.14,fx:17,fy:7+s,gx:26,gy:1+s});b.pose=lerpP(b.pose,T,.14);b.blink=(time+m.o)%3<.1?1:0;b.step(0,0,1,1/60,40);g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);const z=h/(on?216:196);g.translate(w*.46,h-10);g.scale(z,z);b.draw(g)}}
let stageSel='random';cv.addEventListener('pointerdown',()=>{if(state=='intro'&&introT>.3)introEnd()});
$('sg').innerHTML='<button data-s="random" aria-pressed="true">Random stage</button>'+Object.entries(STAGE).map(([k,v])=>`<button data-s="${k}" aria-pressed="false">${v.name}</button>`).join('');[...$('sg').children].forEach(b=>b.onclick=()=>{stageSel=b.dataset.s;if(stageSel!='random')setStage(stageSel);if(stageSel=='satan'||stageSel=='angel'){audio();cheer('pick')}[...$('sg').children].forEach(x=>x.setAttribute('aria-pressed',x==b))});
/* a random stage is chosen and painted while the menu is open, so Fight starts at once */
let played='';const stageKeys=Object.keys(STAGE),nextStage=()=>{if(stageSel=='random'&&(!S0.k||S0.k==played))setStage(pick(stageKeys.filter(k=>k!=played)))};nextStage();
let last=0,paused=false;function loop(t){/* a 120 Hz screen asks for twice the pictures; every second one is enough, and the phone stays cool */if(t-last<9.5&&(coarse||ft>10)){requestAnimationFrame(loop);return}
 const dt=Math.min(.04,(t-last)/1000||0);last=t;if(paused){requestAnimationFrame(loop);return}/* slow device: draw at a lower resolution */ft+=(dt*1000-ft)*.05;if(state=='play'&&ft>20.8&&++slowN>40&&res>.5){res*=.8;slowN=0;ft=16;size()}else if(ft<=20.8)slowN=0;tick(dt);world();if(state=='menu')drawMenu(Math.min(.03,dt));else hud();requestAnimationFrame(loop)}

/* ---------- match flow ---------- */
function start(){audio();fullNow();box.classList.remove('ended');const foe=two?sel2:pick(Object.keys(CHARS).filter(k=>k!=sel));for(const K of KEY)for(const k in K)K[k]=0;F=[new Fighter(sel,-220,1,false),new Fighter(foe,220,-1,!two)];if(two)F.forEach((f,i)=>f.name='P'+(i+1)+' '+f.name);mine=F[0];LIM=null;box.classList.remove('lb');limT=-9;for(const f of F)f.ground=true;shots.length=0;clearLiquid();clearArms();clearFx();clearPower();parts=[];words=[];koA=null;if(stageSel=='random')nextStage();else setStage(stageSel);played=S0.k;introStart();music(S0.k);warmUp();cheer('intro');$('menu').hidden=true;$('end').hidden=true;$('hud').hidden=false;$('touch').hidden=!coarse;screenIs(true);F.forEach((f,i)=>{const k=$('h'+i).querySelector('canvas');k.width=k.height=192;k.getContext('2d').drawImage(FACE[f.id],0,0,192,192);$('h'+i).style.setProperty('--liq',f.C.liq)})}
function finish(){state='end';box.classList.add('ended');letGoAll();koA=null;const w=F.find(f=>f.stock>0),me=w==mine;words.length=0;clip(two||me?'an_win':'an_lose',1.1);if(two)wins[me?0:1]++;$('et').textContent=two?'Player '+(me?1:2)+' wins!':me?'You win!':w.name+' wins';$('ep').textContent=two?'Score: P1 '+wins[0]+' - '+wins[1]+' P2':me?'You knocked '+F[1].name+' off 3 times. Lives left: '+w.stock+'.':'Tip: when your damage turns red, dodge the heavy attacks.';$('end').hidden=false;$('again').focus({preventScroll:true})}
function menu(){state='menu';setTimeout(()=>{if(state=='menu')nextStage()},120);LIM=null;box.classList.remove('lb');musicSet();box.classList.remove('ended');koA=null;for(const f of F){f.phase='';chargeSound(f)}wins=[0,0];F=[];for(const l of[picks,bombs,clouds,emb,zaps,holy,tips,darts])l.length=0;clearLiquid();clearFx();shots.length=0;mine=null;clearPower();$('end').hidden=true;$('hud').hidden=true;$('touch').hidden=true;$('menu').hidden=false;screenIs(false)}
$('cards').innerHTML=Object.entries(CHARS).map(([k,v])=>`<button class="card" id="card-${k}" data-k="${k}" aria-pressed="${k==sel}" style="--liq:${v.liq}"><canvas></canvas><span class="bdg"></span><b>${v.name}</b><span>${v.tag}</span><em>${['Power','Speed','Weight'].map((n,i)=>`<i>${n}<u style="--v:${v.bars[i]}"></u></i>`).join('')}</em></button>`).join('');
document.querySelectorAll('.card').forEach((e,i)=>{menuB[e.dataset.k]={b:new Body(e.dataset.k),c:e.querySelector('canvas'),o:i*.7};e.onclick=()=>{const k=e.dataset.k;if(!two)sel=k;else if(who==0){if(k==sel2)sel2=sel;sel=k;who=1}else{if(k==sel)sel=sel2;sel2=k}showMenu()}});
document.querySelectorAll('#lv button').forEach((e,i)=>e.onclick=()=>{level=i;document.querySelectorAll('#lv button').forEach(x=>x.setAttribute('aria-pressed',x==e))});
$('go').onclick=start;$('again').onclick=start;$('chg').onclick=menu;/* on -> fight sounds without music -> off; remembered on this device */
const sndMode=n=>{mute=n==2;mOff=n==1;$('mu').textContent=['Sound: on','Sound: no music','Sound: off'][n];musicSet(.1);if(mute)for(const s of[SAT,ANG])if(s.v)hush(s.v)};let sMode=0;try{sMode=+localStorage.getItem('fc-sound')%3||0}catch(e){}$('mu').onclick=()=>{sMode=(sMode+1)%3;sndMode(sMode);try{localStorage.setItem('fc-sound',sMode)}catch(e){}};
function showMenu(){document.querySelectorAll('.card').forEach(e=>{const k=e.dataset.k,a=k==sel,b=two&&k==sel2;e.setAttribute('aria-pressed',a||b);e.querySelector('.bdg').innerHTML=two?(a?'<s>P1</s>':'')+(b?'<s>P2</s>':''):''});
 [...$('md').children].forEach((e,i)=>e.setAttribute('aria-pressed',i==+two));[...$('pp').children].forEach((e,i)=>e.setAttribute('aria-pressed',i==who));$('pp').hidden=!two;$('lv').hidden=two;
 $('help').innerHTML=two?'<b>Player 1:</b> A/D move, W jump, S down, F light, G heavy, H dodge, R swap weapon.<br><b>Player 2:</b> arrow keys move and jump, J light, K heavy, L dodge, I swap weapon.<br>Hold heavy to charge. With a full yellow bar, heavy is a Limit Break. Weapons fall from the sky: walk into one to grab it.'
 :coarse?'Walk into a falling weapon to grab it. Push the stick up to jump, and again in the air to go higher. Hold Heavy to charge. When your yellow bar is full, tap Limit! for a full-screen attack. Stick down + attack does a low move. 2 Players needs a computer keyboard.'
 :'Weapons fall from the sky: walk into one to grab it. It breaks when its bar runs out. A/D move, W jump, S down, J light, K heavy (hold to charge), L dodge, E swap weapon. When your yellow bar is full, press K for a full-screen Limit Break. Knock your opponent off the stage.'}
[...$('md').children].forEach((e,i)=>e.onclick=()=>{two=!!i;who=0;if(sel==sel2)sel2=Object.keys(CHARS).find(k=>k!=sel);showMenu()});[...$('pp').children].forEach((e,i)=>e.onclick=()=>{who=i;showMenu()});

/* ---------- controls ---------- */
/* physical key -> [player, action]; l r d are held, the rest are taps */
const mapOf=(p,o)=>Object.fromEntries(Object.entries(o).map(([k,a])=>[k,[p,a]]));
const ARW={ArrowLeft:'l',ArrowRight:'r',ArrowDown:'d',ArrowUp:'jump'},WASD={KeyA:'l',KeyD:'r',KeyS:'d',KeyW:'jump'};
const SOLO=mapOf(0,{...ARW,...WASD,Space:'jump',KeyJ:'light',KeyK:'heavy',KeyL:'dodge',ShiftLeft:'dodge',ShiftRight:'dodge',KeyE:'pick'});
const DUO={...mapOf(0,{...WASD,KeyF:'light',KeyG:'heavy',KeyH:'dodge',KeyR:'pick'}),...mapOf(1,{...ARW,KeyJ:'light',KeyK:'heavy',KeyL:'dodge',KeyI:'pick'})};
const press=(k,p=0)=>{if(mine)F[p].press[k]=.13};
addEventListener('keydown',e=>{if(state=='intro'&&!e.repeat&&introT>.3&&(e.key==' '||e.key=='Enter')){e.preventDefault();introEnd();return}if(paused||state=='menu'||state=='end'||e.ctrlKey||e.metaKey||e.altKey)return;const q=(two?DUO:SOLO)[e.code];if(!q)return;e.preventDefault();const[p,a]=q;if(a.length==1)KEY[p][a]=1;else if(!e.repeat){press(a,p);if(a=='heavy')KEY[p].heavy=1}});
addEventListener('keyup',e=>{const q=(two?DUO:SOLO)[e.code];if(q)KEY[q[0]][q[1]]=0});addEventListener('blur',()=>{for(const K of KEY)for(const k in K)K[k]=0});
/* ---------- phone: layout, stick, buttons, pause ---------- */
const coarse=matchMedia('(pointer:coarse)').matches||innerWidth<700,box=document.querySelector('main'),stick={on:false,x:0,y:0},pad=$('pad'),sk=$('stick'),kn=sk.firstElementChild;
/* side = the whole game is turned a quarter so a phone locked upright can be held sideways */
let side=false,skx=0,sky=0;try{side=coarse&&localStorage.getItem('tt-side')=='1'}catch(e){}
const upright=()=>innerWidth<innerHeight;
function layout(){const r=side&&upright(),st=box.style;box.classList.toggle('side',r);
 /* sizes in plain pixels: some phone browsers get vh, dvh and vw wrong inside a frame */
 if(r){st.width=innerHeight+'px';st.height=innerWidth+'px';st.webkitTransform=st.transform='translate('+innerWidth+'px,0) rotate(90deg)'}else st.width=st.height=st.transform=st.webkitTransform='';const w=box.clientWidth,h=box.clientHeight;box.classList.toggle('narrow',w<640);box.classList.toggle('short',h<560);box.classList.toggle('port',coarse&&h>w);box.classList.toggle('ph',coarse);box.classList.toggle('wide',coarse&&w>h);box.classList.toggle('tiny',coarse&&w>h&&h<340);$('vw').hidden=$('pvw').hidden=$('rt').hidden=!coarse||!upright();[...$('vw').children].forEach((e,i)=>e.setAttribute('aria-pressed',i==+side));$('pvw').textContent=side?'Upright view':'Sideways view'}
function setSide(v){side=v;try{localStorage.setItem('tt-side',v?'1':'0')}catch(e){}layout()}
[...$('vw').children].forEach((e,i)=>e.onclick=()=>setSide(!!i));$('pvw').onclick=$('rt').onclick=()=>setSide(!side);
const screenIs=play=>{box.classList.toggle('play',play);$('ps').hidden=!play;if(!play)pause(false)};
/* touch point in the game's own, possibly turned, space */
const spot=e=>{if(box.classList.contains('side'))return[e.clientY,innerWidth-e.clientX];const r=box.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const mid0=()=>[pad.parentElement.offsetLeft+pad.offsetLeft+sk.offsetLeft+sk.offsetWidth/2,pad.parentElement.offsetTop+pad.offsetTop+sk.offsetTop+sk.offsetHeight/2];
const mv=e=>{const[X,Y]=spot(e),[a,b]=mid0(),R=sk.offsetWidth*.36;let x=(X-a-skx)/R,y=(Y-b-sky)/R;const l=Math.hypot(x,y);const m=Math.max(1,l);stick.x=x/m;stick.y=y/m;
 /* stick pushed up = jump, once per push; bring it back down a little to jump again */
 if(stick.y<-.62){if(!stick.up){stick.up=true;press('jump')}}else if(stick.y>-.38)stick.up=false;
 kn.style.transform=`translate(${stick.x*R}px,${stick.y*R}px)`};
pad.onpointerdown=e=>{e.preventDefault();try{pad.setPointerCapture(e.pointerId)}catch(_){}const[X,Y]=spot(e),[a,b]=mid0(),h=sk.offsetWidth/2;skx=sky=0;/* the stick stays in one place; only the knob moves */stick.on=true;stick.id=e.pointerId;stick.up=true;mv(e)};
pad.onpointermove=e=>{if(stick.on&&e.pointerId==stick.id)mv(e)};pad.onpointerup=pad.onpointercancel=e=>{if(e.pointerId!=stick.id)return;stick.on=false;stick.x=stick.y=skx=sky=0;kn.style.transform=sk.style.transform=''};
document.querySelectorAll('#touch [data-a]').forEach(b=>{const k=b.dataset.a;b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');press(k);if(k=='heavy')keys.heavy=1};b.onpointerup=b.onpointercancel=()=>{b.classList.remove('on');if(k=='heavy')keys.heavy=0}});box.oncontextmenu=e=>{if(coarse)e.preventDefault()};
/* iPhone Safari ignores user-scalable=no: a fast double tap or two fingers would zoom the whole page. Stop that here. */
if(coarse){const no={passive:false},stop=e=>{if(e.cancelable)e.preventDefault()},tap=e=>e.target.closest&&e.target.closest('#tools,#pz,#end,#menu');
 for(const k of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(k,stop,no);
 for(const k of['touchstart','touchend'])document.addEventListener(k,e=>{if(box.classList.contains('play')&&!tap(e))stop(e)},no);
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||(box.classList.contains('play')&&!tap(e)))stop(e)},no)}
/* the touch controls go away with the match, so nothing may stay pressed */
function letGoAll(){stick.on=false;stick.up=false;stick.x=stick.y=skx=sky=0;kn.style.transform=sk.style.transform='';for(const K of KEY)for(const k in K)K[k]=0;document.querySelectorAll('#touch .on').forEach(b=>b.classList.remove('on'))}
/* first match on a phone held sideways: full screen, as the browser bar takes a quarter of the height. Asked once only */
let fullAsked=false;function fullNow(){const e=document.documentElement;if(!coarse||fullAsked||!document.fullscreenEnabled||document.fullscreenElement||(upright()&&!side))return;fullAsked=true;try{e.requestFullscreen({navigationUI:'hide'}).then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}}
function pause(v){if(v&&!(state=='play'||state=='count'||state=='intro'))return;paused=v;hushAll();$('pz').hidden=!v;if(v){for(const K of KEY)for(const k in K)K[k]=0;const s=state;state='';F.forEach(chargeSound);state=s;$('rs').focus({preventScroll:true})}}
$('ps').onclick=()=>pause(true);$('rs').onclick=()=>pause(false);$('pq').onclick=()=>{pause(false);menu()};
addEventListener('keydown',e=>{if((e.key=='Escape'||e.key=='p'||e.key=='P')&&!e.repeat&&state!='menu')pause(!paused)});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);hushAll()});
/* no sound at all while the game is paused or out of sight; a tap brings it back if the phone refused */
function hushAll(){if(!AC)return;const q=paused||document.hidden;(q?AC.suspend():AC.resume()).catch(()=>{})}addEventListener('pointerdown',()=>{if(AC&&AC.state!='running'&&!paused)AC.resume().catch(()=>{})},true);
if(coarse&&document.fullscreenEnabled){$('fs').hidden=false;$('fs').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}})).catch(()=>{$('fs').hidden=true})}}
new ResizeObserver(layout).observe(document.documentElement);for(const k of['resize','orientationchange'])addEventListener(k,()=>{layout();setTimeout(layout,250)});try{screen.orientation.addEventListener('change',layout)}catch(e){}layout();
let res=1,slowN=0,ft=16;const size=()=>{W=cv.clientWidth;Hh=cv.clientHeight;if(!W||!Hh)return;/* never more than about 3 million pixels, however big and sharp the screen is */D=Math.min(coarse?1.7:2,devicePixelRatio||1,Math.sqrt((coarse?1.1e6:3.2e6)/(W*Hh)))*res;cv.width=W*D;cv.height=Hh*D};const ro=new ResizeObserver(size);ro.observe(cv);size();
if(!window.st)requestAnimationFrame(loop);
if(coarse)$('md').hidden=true;sndMode(sMode);showMenu();
