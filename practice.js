/* Practice: seven short lessons against a dummy that never hits back. Falling costs no life here. */
const KB=t=>`<kbd>${t}</kbd>`;
/* n = how many times, k = the phone button to light up, on(e) counts what happened: e.t is the kind */
const LESSON=[
 {h:'Move',n:2,k:'stick',pc:`Walk left with ${KB('A')} and right with ${KB('D')}. The arrow keys work too.`,ph:'Push the round stick to the left, then to the right.'},
 {h:'Double jump',n:2,k:'jump',pc:`Press ${KB('W')} or ${KB('Space')} to jump. Press it again in the air to go higher.`,ph:'Tap <b>Jump</b>. Tap it again in the air to go higher.'},
 {h:'Light hits',n:3,k:'light',pc:`Go close to the dummy and press ${KB('J')}. Press it three times quickly for a combo.`,ph:'Go close to the dummy and tap <b>Light</b>. Three quick taps make a combo.'},
 {h:'Take the weapon',n:1,k:'stick',pc:'A katana has dropped from the sky. Walk into it to pick it up.',ph:'A katana has dropped from the sky. Walk into it to pick it up.'},
 {h:'Charged heavy hit',n:1,k:'heavy',pc:`Hold ${KB('K')} next to the dummy, wait a moment, then let go.`,ph:'Hold <b>Heavy</b> next to the dummy until the ring is full, then let go.'},
 {h:'Dodge',n:2,k:'dodge',pc:`Press ${KB('L')} or ${KB('I')} to dodge. Hold ${KB('A')} or ${KB('D')} as well to slide away. Nothing can hit you for that short moment.`,ph:'Tap <b>Dodge</b>. Nothing can hit you for that short moment.'},
 {h:'Knock him off',n:1,k:'heavy',pc:`His damage is red now, so he flies far. Hold ${KB('K')}, let go and send him off the stage!`,ph:'His damage is red now, so he flies far. Hold <b>Heavy</b>, let go and send him off the stage!'}];
let pl=0,pn=0,pwait=0,pdone=false,pside={};
function pracHint(k){document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));if(!k||!coarse)return;const e=k=='stick'?$('stick'):document.querySelector(`#btn [data-a=${k}]`);if(e)e.classList.add('hint')}
function pracStart(){for(const f of F){f.show=true;f.ground=true}pdone=false;state='play';F[0].x=-150;F[1].x=130;F.forEach(f=>f.b.shift(f.x-f.b.X||0,0));picks.length=0;nextDrop=1e9;lesson(0)}
function lesson(i){pl=i;pn=0;pwait=0;pside={};const L=LESSON[i],me=F[0],d=F[1];$('prac').classList.remove('ok');$('prh').textContent=L.h;$('prn').textContent=`${i+1} of ${LESSON.length}`;$('prx').innerHTML=coarse?L.ph:L.pc;pracDots();pracHint(L.k);
 if(i==3){picks.length=0;me.arm('fist');dropKatana()}if(i>3&&me.wp=='fist')me.arm('katana');if(i==6)d.dmg=230;else if(i<6)d.dmg=0}
function dropKatana(){const x=clamp(F[0].x+(F[0].x>0?-190:190),-330,330);picks.push({k:'katana',x,y:-430,t:0,land:false,s:3})}
function pracDots(){const n=LESSON[pl].n;$('prt').innerHTML=[...Array(n)].map((_,i)=>`<i class="${i<pn?'y':''}">${i<pn?'&#10003;':''}</i>`).join('')+'<button>Skip</button>';$('prt').lastChild.onclick=()=>next()}
function did(k=1){if(!prac||pwait>0||pdone)return;pn=Math.min(LESSON[pl].n,pn+k);pracDots();if(pn<LESSON[pl].n){snd('pick');return}pwait=pl==6?1.7:1.05;$('prac').classList.add('ok');pracHint('');snd('full');snd('holy');words.push({s:pick(['Great!','Nice!','Perfect!']),t:0,d:.8,z:90,c:'#4be0a8'})}
function next(){if(pl<LESSON.length-1)lesson(pl+1);else pracOver()}
function pracOver(){pdone=true;pwait=0;pracHint('');$('prac').hidden=true;$('prd').hidden=false;letGoAll();learned=true;try{localStorage.setItem('fc-prac','1')}catch(e){}$('prdt').textContent=myName?`Well done, ${myName}!`:'Well done!';/* not at once: a key still held from the last hit must not press the button */if(!coarse)setTimeout(()=>{if(!$('prd').hidden)$('prgo').focus({preventScroll:true})},700)}
/* the dummy walks back to his place and stands there */
function pracBrain(b){const i=b.in,me=F[0];i.x=i.y=0;i.h=false;if(b.dead>0||b.stun>0)return;/* he changes sides only when he was thrown far away and you stand on his place */b.hm=b.hm||130;if(Math.abs(b.x-b.hm)>170&&Math.abs(me.x-b.hm)<70)b.hm=-b.hm;const d=(pl==6&&!pdone?clamp(b.x,-300,300):b.hm)-b.x;if(b.y>30){b.press.jump=.05;if(!b.jumps)b.press.heavy=.05;i.x=-Math.sign(b.x)}else if(Math.abs(d)>70||b.go&&Math.abs(d)>12){b.go=true;i.x=Math.sign(d)*(Math.abs(d)>120?1:.45)}else{b.go=false;if(b.ground&&Math.abs(me.x-b.x)>20)b.f=Math.sign(me.x-b.x)}}
function pracFall(f){if(f==F[1]&&pl==6)did()}
function pracTick(dt){if(state!='play'||!F.length)return;const me=F[0],d=F[1];if(!(d.dead>0)&&d.inv>0&&d.plat>0)d.inv=Math.min(d.inv,.2);
 if(pwait>0){if((pwait-=dt)<=0){pwait=0;next()}return}if(pdone){if(me.wp=='fist'&&!picks.length)dropKatana();return}
 if(pl==0&&me.ground&&Math.abs(me.vx)>150){const s=me.vx<0?'l':'r';if(!pside[s]){pside[s]=1;did()}}
 if(pl==3&&!picks.length&&me.wp=='fist')dropKatana();if(pl>3&&me.wp=='fist'&&!me.m){me.arm('katana');snd('pick')}
 if(pl==6&&!(d.dead>0)&&d.dmg<230)d.dmg=230;if(pl<6&&d.dmg>60&&d.stun<=0)d.dmg=0}
/* what the player does is counted here; nothing changes in a normal match */
{const act=Fighter.prototype.act;Fighter.prototype.act=function(k){const air=!this.ground&&this.air>=.08,ok=act.call(this,k);if(prac&&ok&&this==F[0]){if(pl==1&&k=='jump'){if(!pside.a){pside.a=1;did()}else if(air)did()}if(pl==5&&k=='dodge')did()}return ok}}
{const h=hurt;hurt=function(a,e,m,x,y,p){const r=h.apply(this,arguments);if(prac&&a==F[0]&&e==F[1]){if(pl==2&&!m.ch)did();if(pl==4&&m.ch&&(p>1.28||a.ch>.2))did()}return r}}
{const t=takePick;takePick=function(f,p){const r=t.apply(this,arguments);if(prac&&f==F[0]&&pl==3)did();return r}}
$('prgo').onclick=()=>{two=twoWas;prac=false;pracHint('');start()};$('prfr').onclick=()=>{$('prd').hidden=true};$('prhm').onclick=()=>menu();
