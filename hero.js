/* The fighter on the round platform (home and character screens): stands facing the player, feet apart, weapon in one hand.
   Wings beat, the ninja's ring and the halo turn, hair and cloth swing in gusts of wind. The fight itself does not use this file. */
const HERO={kaze:{wp:'katana',x:-31,y:21,wa:-1.86},pahaad:{wp:'hammer',x:-37,y:7,wa:1.74,off:23},chingari:{wp:'spear',x:-31,y:19,wa:-1.70,off:-24},dhund:{wp:'knife',x:-30,y:14,wa:-1.95}};
/* a = colour, b = light colour, rows = words around the platform, sign = red stamp, say = how he plays */
const LOOK={
 kaze:{a:'#17c79a',b:'#8dffe4',rows:['運命激突','一刀両断','最強戦士'],sign:'侍',say:'Good at everything. The best one to start with.'},
 pahaad:{a:'#ff7a2a',b:'#ffd08a',rows:['運命激突','剛拳無双','最強戦士'],sign:'闘士',say:'Slow, but every hit hurts and he is hard to push.'},
 chingari:{a:'#f2b52c',b:'#fff0b0',rows:['運命激突','天使降臨','最強戦士'],sign:'天使',say:'Light and quick. Hit first, then get away.'},
 dhund:{a:'#7a5cff',b:'#a9d8ff',rows:['運命激突','疾風迅雷','最強戦士'],sign:'忍者',say:'The fastest of all. Weak hits, so land many.'}};

/* ---------- the stance; "hero" on a body switches it on, every other body is left alone ---------- */
{const P=Body.prototype,O={solve:P.solve,boot:P.boot,wing:P.wing,leg2:P.leg2,plate2:P.plate2,weapon:P.weapon,spread:P.spread};
P.solve=function(x,y,f){if(!this.hero)return O.solve.call(this,x,y,f);this.X=x;this.Y=y;
 const c=this.c,b=c.bulk,lg=c.leg,q=HERO[this.id],t=this.t,up=this.air?1:0,br=Math.sin(t*2.1),sw=Math.sin(t*1.05),T=(a,d)=>[x+a,y+d];
 this.lift=mix(this.lift||0,up,.12);const li=this.lift,hx=1.3*sw,hy=-67*lg+.9*br,sx=hx*1.5,sy=hy-34*(b>1.2?1.06:1)-(c.tor||0)-.7*br,L=31.2*lg,
  sho=c.sho||13,arm=c.arm||1,U=20.5*arm,D=19.5*arm,fa=[sx-sho*b,sy+4],ga=[sx+(sho+.5)*b,sy+4],
  /* the planted weapons stay still while the body breathes */F0=[fa[0]+q.x-(q.off?hx*1.5:0),sy+q.y+(q.off?.9*br:-1.2*br)-6*li],G0=q.g?[ga[0]+q.g[0],sy+q.g[1]+1.6*Math.sin(t*2.1-.6)]:[ga[0]+29*arm+2*li,sy+20*arm+1.6*Math.sin(t*2.1-.6)-20*li],
  e1=ik(fa[0],fa[1],F0[0],F0[1],U,D,-1),e2=ik(ga[0],ga[1],G0[0],G0[1],U,D,q.g?q.g[2]:1),st=22+(b-1)*10+(c.st||0)-5*li,fh=[hx-6*b-(c.hipw||0),hy],gh=[hx+6*b+(c.hipw||0),hy],k1=ik(fh[0],fh[1],-st,-7+5*li,L,L,1),k2=ik(gh[0],gh[1],st,-7-9*li,L,L,-1);
 const J=this.J={hip:T(hx,hy),S:T(sx,sy),H:T(sx+1.5+.6*sw,sy-25-(b>1.2?1:0)-(c.neck||0)),fa:T(...fa),fe:T(...e1[0]),fw:T(...e1[1]),ga:T(...ga),ge:T(...e2[0]),gw:T(...e2[1]),fh:T(...fh),fk:T(...k1[0]),ff:T(...k1[1]),gh:T(...gh),gk:T(...k2[0]),gf:T(...k2[1]),nk:T(sx-4,sy-5),hb:T(hx-11*b,hy-3),hm:T(hx-2,hy-2),hfr:T(hx+10*b,hy-3),f:1,ta:.02*sw,ha:-.03+.035*Math.sin(t*.7),wa:q.wa+(q.off?0:.03*Math.sin(t*2.1)),fa1:.25*li,fa2:.35*li};
 this.tips(J);return J};
/* both feet point outwards and both legs stand in the light */
P.boot=function(c,q,a,far){if(!this.hero)return O.boot.call(this,c,q,a,far);if(q[0]>this.J.hip[0])return O.boot.call(this,c,q,a,false);c.save();c.translate(q[0],0);c.scale(-1,1);c.translate(-q[0],0);O.boot.call(this,c,q,a,false);c.restore()};
P.leg2=function(c,h,k,a,far){O.leg2.call(this,c,h,k,a,this.hero?false:far)};
P.plate2=function(c,s,e,far){O.plate2.call(this,c,s,e,this.hero?false:far)};
/* a long weapon is held near its end, so the other end rests on the floor */
P.weapon=function(c){const o=this.hero&&HERO[this.id].off;if(!o)return O.weapon.call(this,c);const J=this.J,p=J.fw;J.fw=[p[0]+Math.cos(J.wa)*o,p[1]+Math.sin(J.wa)*o];O.weapon.call(this,c);J.fw=p};
/* one wing on each side; the beat has its own clock, so it speeds up in a jump without a jerk */
P.wing=function(c,far){if(!this.hero)return O.wing.call(this,c,far);const J=this.J,t=this.t;this.t=this.beat/mix(2.2,11,clamp(this.wo*1.3-.4));if(far)J.f=-1;O.wing.call(this,c,false);J.f=1;this.t=t};
/* the light line runs round the whole figure, wings too; soft glows are left out of it (their strength is cubed first) */
const LO=P.outline,ec=document.createElement('canvas'),e=ec.getContext('2d');ec.width=SW*1.5+2;ec.height=SH*1.5+2;
P.outline=function(c,s,at){if(!this.hero)return LO.call(this,c,s,at);const w=SW*s,h=SH*s,w1=Math.ceil(w/2),h1=Math.ceil(h/2),o=1.6,z=this.sc||1,a=c.globalAlpha,D=()=>e.drawImage(big,0,0,w,h,0,0,w1,h1);e.globalCompositeOperation='source-over';e.clearRect(0,0,w1+2,h1+2);D();e.globalCompositeOperation='destination-in';D();D();e.globalCompositeOperation='source-in';e.fillStyle=this.edge;e.fillRect(0,0,w1,h1);c.globalAlpha=a*.9;for(const[i,j]of[[o,0],[-o,0],[0,-o],[0,o*.6]])c.drawImage(ec,0,0,w1,h1,this.X-SX*z+i,this.Y-SY*z+j,SW*z,SH*z);c.globalAlpha=a};
P.spread=function(dt,vx){if(!this.hero)return O.spread.call(this,dt,vx);this.wo=mix(this.wo??.56,this.air?.95:.56+.05*Math.sin(this.t*.6),1-Math.exp(-5*dt));this.beat=(this.beat||0)+dt*(this.air?13:3.3+1.1*Math.sin(this.t*.45))}}

/* ---------- platform pictures, painted once for every colour ---------- */
const GLY={};let glyN=0;
const glyph=(ch,col)=>{const k=ch+col;return GLY[k]||(GLY[k]=layer(60,60,2,g=>{g.font='38px "Reggae One",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.shadowColor=col;g.shadowBlur=18;g.fillText(ch,30,32);g.shadowBlur=8;g.fillText(ch,30,32)}))};
const PLT={};
/* the drum itself, then the gold rim with the bright floor; both with the middle of the floor at 260,80 */
function platArt(id,rx,ry){const k=id+rx;if(PLT[k])return PLT[k];const{a,b}=LOOK[id],cx=260,cy=80,E=(g,x,y,f,s,w)=>{g.beginPath();g.ellipse(cx,cy,x,y,0,0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
 const drum=layer(520,420,2,g=>{g.beginPath();g.moveTo(cx-rx,cy);g.lineTo(cx-rx,430);g.lineTo(cx+rx,430);g.lineTo(cx+rx,cy);g.closePath();const q=g.createLinearGradient(cx-rx,0,cx+rx,0);[[0,'#0d0a14'],[.28,'#4b4269'],[.5,'#332c4b'],[1,'#0b0811']].forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fill();g.strokeStyle=INK;g.lineWidth=6;g.stroke()}),
 rim=layer(520,420,2,g=>{const q=g.createLinearGradient(cx-rx,0,cx+rx,0);[[0,'#8a5a12'],[.35,'#ffe9a3'],[.6,'#ffcf4a'],[1,'#7a4d0e']].forEach(s=>q.addColorStop(...s));const X=rx+9,Y=ry+4;g.beginPath();g.moveTo(cx-X,cy);g.lineTo(cx-X,cy+17);g.ellipse(cx,cy+17,X,Y,0,Math.PI,0,true);g.lineTo(cx+X,cy);g.closePath();g.fillStyle=q;g.fill();g.strokeStyle=INK;g.lineWidth=5;g.stroke();E(g,X,Y,q,INK,5);E(g,rx-8,ry-5,'#1a1528',INK,4);const r=g.createRadialGradient(cx,cy,2,cx,cy,rx-22);[[0,'#ffffff'],[.2,b],[.6,a],[1,'#1a1528']].forEach(s=>r.addColorStop(...s));g.save();g.translate(cx,cy);g.scale(1,(ry-10)/(rx-22));g.translate(-cx,-cy);g.shadowColor=a;g.shadowBlur=26;g.beginPath();g.arc(cx,cy,rx-22,0,TAU);g.fillStyle=r;g.fill();g.restore()});
 return PLT[k]={drum,rim}}

/* a round glow that really ends before the edge of its picture */
const HGLOW={},glowArt=col=>HGLOW[col]||(HGLOW[col]=layer(256,256,1,g=>{const q=g.createRadialGradient(128,128,0,128,128,126);[[0,'c0'],[.25,'90'],[.5,'48'],[.75,'16'],[1,'00']].forEach(([k,v])=>q.addColorStop(k,col+v));g.fillStyle=q;g.fillRect(0,0,256,256)}));
/* the beam: bright at the floor, soft at both sides */
const BEAM={},beamArt=col=>BEAM[col]||(BEAM[col]=layer(260,260,1,g=>{const q=g.createLinearGradient(0,250,0,0);q.addColorStop(0,col+'90');q.addColorStop(.5,col+'44');q.addColorStop(1,col+'00');g.fillStyle=q;g.beginPath();g.moveTo(36,238);g.lineTo(8,0);g.lineTo(252,0);g.lineTo(224,238);g.ellipse(130,238,94,20,0,0,Math.PI);g.fill();g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,0,260,0);[[0,'#0000'],[.24,'#000c'],[.5,'#000'],[.76,'#000c'],[1,'#0000']].forEach(s=>m.addColorStop(...s));g.fillStyle=m;g.fillRect(0,0,260,260)}));

/* ---------- the moving picture ---------- */
const HV={id:'',b:null,y:0,vy:0,acc:0,t:0,ring:9,flash:0,spin:0,far:0};
/* put a fighter on the platform: he drops in from above */
function heroSet(id,drop=true){if(HV.id==id&&HV.b)return;HV.id=id;const b=HV.b=new Body(id);b.hero=b.loose=true;b.wp=HERO[id].wp;b.edge=LOOK[id].b;b.wo=.56;b.beat=0;b.t=rnd(0,9);HV.y=drop&&!calm?-330:0;HV.vy=drop&&!calm?500:0;b.air=HV.y<-2;for(let i=0;i<70;i++)b.step(0,HV.y,1,1/60,-100)}
/* a small hop, when he is tapped */
function heroHop(){if(HV.y<-2)return false;HV.vy=-330;HV.y=-3;return true}
function heroStep(dt){const h=HV,b=h.b;h.t+=dt;h.ring+=dt;h.flash=Math.max(0,h.flash-dt*2.4);h.spin+=dt*(calm?0:.30+1.8*h.flash);h.acc=Math.min(h.acc+dt,.06);while(h.acc>=1/60){h.acc-=1/60;
  if(h.y<0||h.vy<0){h.vy+=1500/60;h.y+=h.vy/60;if(h.y>=0){const hard=h.vy>420;h.y=0;h.vy=0;h.ring=0;h.flash=hard?1:.55;h.sq=hard?.13:.07;if(h.onLand)h.onLand(hard)}}
  h.sq=(h.sq||0)*.86;b.air=h.y<-2;const t=h.t,wind=calm?-100:-122+95*Math.sin(t*.83)+48*Math.sin(t*1.93+1)+(h.y<0?0:0);b.blink=(t+1.1)%3.3<.11?1:0;b.step(0,h.y,1,1/60,wind)}}
/* g is moved so that 0,0 is the middle of the floor and 1 is one design unit; o: z body size, rx ry platform, rows, far = the lowest visible line */
function heroPaint(g,o){const h=HV,b=h.b,{a,b:lt,rows}=LOOK[h.id],{z,rx,ry}=o,P=platArt(h.id,rx,ry),t=h.t,hh=Math.min(o.top||420,430);
 g.save();g.globalAlpha=.62+.10*Math.sin(t*1.7)+.25*h.flash;g.drawImage(glowArt(a),-rx*2.1,-150-rx*2,rx*4.2,rx*4);g.globalAlpha=1;
 if(o.low>338)g.drawImage(P.drum,0,790,1040,40,-260,330,520,o.low-326);g.drawImage(P.drum,-260,-80,520,420);
 /* the words run round the drum, every line its own way */
 for(let i=0;i<o.rows;i++){const y=66+i*49,n=16,dir=i%2?-1:1,off=(h.spin*dir)/TAU*n,col=i%2?lt:a;for(let k=0;k<n;k++){const u=((k+off)%n+n)%n,q=u/n*TAU-Math.PI,co=Math.cos(q);if(co<.10)continue;const G=glyph(rows[i][(k%4)],col),w=60*co*(i?.86:1),H=60*(i?.86:1);g.globalAlpha=Math.min(1,.25+.85*co+.4*h.flash);g.drawImage(G,Math.sin(q)*(rx-3)-w/2,y+ry*.86*co-H/2-ry*.3,w,H)}}
 g.globalAlpha=1;g.drawImage(P.rim,-260,-80,520,420);
 if(h.flash>0){g.globalAlpha=h.flash*.8;g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,rx-24,ry-11,0,0,TAU);g.fill()}
 /* light that rises from the floor */
 g.globalAlpha=.85+.15*Math.sin(t*2.6);const w=rx-22;g.drawImage(beamArt(lt),-w-60,-hh,2*w+120,hh+ry-8);
 g.fillStyle=lt;const N=lite()?14:26;for(let i=0;i<N;i++){const s=.09+.05*((i*7)%5),u=(t*s+i*.381)%1,x=(((i*67)%100)/50-1)*(w-6)+Math.sin(t*1.3+i)*7;g.globalAlpha=Math.sin(u*Math.PI)*.85;g.beginPath();g.arc(x,-u*hh,1.3+(i%3)*.9,0,TAU);g.fill()}
 /* shadow, ring of the landing, fighter */
 const k=clamp(1+h.y/300);g.globalAlpha=.34*k;g.fillStyle='#120e1a';g.beginPath();g.ellipse(0,4,46*z*(.5+.5*k)*.62,ry*.24,0,0,TAU);g.fill();
 if(h.ring<.55){const u=h.ring/.55,r=mix(.3,1.35,1-(1-u)**3);g.globalAlpha=1-u;g.strokeStyle='#ffffff';g.lineWidth=9*(1-u)+1;g.beginPath();g.ellipse(0,0,(rx-20)*r,(ry-9)*r,0,0,TAU);g.stroke()}
 g.globalAlpha=1;g.translate(0,5);g.scale(z*(1+(h.sq||0)*.5),z*(1-(h.sq||0)));b.draw(g);
 /* sparks of light that run round the halo */
 if(h.id=='chingari'&&b.J){const[X,Y]=b.J.H,cy=Y+14+(-53+1.6*Math.sin(b.t*2.4))*HS;for(let i=0;i<3;i++){const v=t*1.9+i*TAU/3,front=Math.sin(v)>-.2,x=X+1.3+Math.cos(v)*20*HS,y=cy+Math.sin(v)*5.6*HS;if(!front&&Math.abs(Math.cos(v))<.5)continue;shine(g,x,y,front?9:6,'#ffffff',front?.95:.55);if(front)star4(g,x,y,4.6+1.5*Math.sin(t*7+i),'#ffffff')}}
 g.restore()}
