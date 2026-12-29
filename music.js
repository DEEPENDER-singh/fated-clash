/* Quiet background music. Each stage has its own short tune, made once by the phone itself (no music files), then looped.
   It stays far below the fight sounds: LOUD is the one number to change. */
const LOUD=.08;
/* bpm, chords as notes (60 = middle C), a slow melody, one letter per half beat: . is a rest, a-j are notes of the scale; low = the beats (0-8) of a soft, heart-like drum */
const TUNES={
 /* the home screen: slow war drums under a flute */
 home:{bpm:84,ch:[[38,57,62,65],[34,58,62,65],[36,55,60,64],[33,57,61,64]],sc:[69,72,74,77,79,81],mel:'c...d.c.a.......'+'c...d.e.d.......'+'f...e.d.c...d...'+'c...a...........',low:[0,1.5,2,4,5.5,6,7],tone:'flute'},
 jungle:{bpm:76,ch:[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],sc:[69,72,74,76,79,81],mel:'a..c..d...e..d..'+'c..a......c.d...'+'e..d..c...a..c..'+'d.......c...a...',low:[0,3,4,7],tone:'flute'},
 grave:{bpm:62,ch:[[38,57,62,65],[46,58,62,65],[43,55,58,62],[45,57,61,64]],sc:[74,76,77,81,82,86],mel:'a...c...d...c...'+'e...d.......c...'+'e...c...a...b...'+'b.......a.......',low:[0,4],tone:'bell'},
 angel:{bpm:66,ch:[[41,57,60,64],[43,55,59,62],[40,55,59,64],[45,57,60,64]],sc:[72,74,76,79,81,84],mel:'a.c.d...f...d...'+'b.d.e...d.......'+'a.c.d...e.d.c...'+'c.......b.a.....',low:[],tone:'bell'},
 satan:{bpm:56,ch:[[36,55,60,63],[44,56,60,63],[35,56,59,65],[36,55,60,63]],sc:[72,74,75,79,80,83],mel:'a.....c.b.......'+'e.......d.......'+'f.....e.d.......'+'c.......a.......',low:[0,.45,4,4.45],tone:'bell'}};
const hz=n=>440*Math.pow(2,(n-69)/12);
/* writes the loop twice and keeps the second half, so the end runs into the start without a gap */
function tuneMake(k){const T=TUNES[k],SR=22050,b=60/T.bpm,L=b*8*T.ch.length,X=new(window.OfflineAudioContext||webkitOfflineAudioContext)(1,Math.ceil(2*L*SR),SR),out=X.createGain(),echo=X.createDelay(2),fb=X.createGain(),wet=X.createGain(),lp=X.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;echo.delayTime.value=b*.75;fb.gain.value=.38;wet.gain.value=.34;echo.connect(fb).connect(echo);echo.connect(wet).connect(out);out.connect(lp).connect(X.destination);
 const v=(f,t,d,g,ty,at,cut,dt=0)=>{const o=X.createOscillator(),h=X.createGain(),q=X.createBiquadFilter();o.type=ty;o.frequency.value=f;o.detune.value=dt;q.type='lowpass';q.frequency.value=cut;h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(g,t+at);h.gain.setTargetAtTime(0,t+at+(d-at)*.5,(d-at)*.22);o.connect(q).connect(h);h.connect(out);o.start(t);o.stop(Math.min(2*L,t+d*1.5));return h};
 for(let r=0;r<2;r++){T.ch.forEach((ch,i)=>{const t=r*L+i*b*8;ch.forEach((n,j)=>{for(const dt of[-6,6])v(hz(n),t,b*8.6,j?.075:.13,j?'triangle':'sine',b*1.6,j?760:300,dt)});for(const l of T.low){const s=X.createOscillator(),h=X.createGain(),u=t+l*b;s.frequency.setValueAtTime(130,u);s.frequency.exponentialRampToValueAtTime(58,u+.18);h.gain.setValueAtTime(0,u);h.gain.linearRampToValueAtTime(.26,u+.012);h.gain.setTargetAtTime(0,u+.03,.10);s.connect(h).connect(out);s.start(u);s.stop(Math.min(2*L,u+.8))}});
  [...T.mel].forEach((m,i)=>{if(m=='.')return;const n=T.sc[m.charCodeAt(0)-97],t=r*L+i*b/2,f=hz(n);if(T.tone=='flute')v(f,t,b*2.2,.10,'triangle',.09,1500).connect(echo);else if(T.tone=='bell'){v(f,t,b*4,.10,'sine',.008,3000).connect(echo);v(f*2.76,t,b*1.2,.018,'sine',.004,4000)}else v(f,t,b*3,.10,'triangle',.05,900).connect(echo)})}
 return X.startRendering().then(B=>{const n=Math.floor(L*SR),S=B.getChannelData(0),O=AC.createBuffer(1,n,SR),D0=O.getChannelData(0);let e=0;for(let i=0;i<n;i++){D0[i]=S[n+i];e+=D0[i]*D0[i]}/* every tune ends up equally loud */const g=.2/Math.sqrt(e/n);for(let i=0;i<n;i++)D0[i]=Math.tanh(D0[i]*g);return O})}
const TB={};let MU=null,mOff=false;
const muLevel=()=>mute||mOff?0:LOUD*(state=='menu'?.7:1);
function musicSet(f=.5){if(MU){const t=AC.currentTime;MU.h.gain.cancelScheduledValues(t);MU.h.gain.setTargetAtTime(muLevel(),t,f)}}
/* start the tune of a stage; the old one fades away */
function music(k){if(!AC||!TUNES[k]||MU&&MU.k==k){musicSet();return}const my=music.n=(music.n||0)+1,go=B=>{if(my!=music.n)return;const t=AC.currentTime,s=AC.createBufferSource(),h=AC.createGain(),o=MU;s.buffer=B;s.loop=true;h.gain.setValueAtTime(0,t);s.connect(h).connect(master());s.start(t+.05);MU={k,s,h};musicSet(1.6);if(o){o.h.gain.cancelScheduledValues(t);o.h.gain.setTargetAtTime(0,t,.4);o.s.stop(t+2.5)}};if(TB[k])go(TB[k]);else try{tuneMake(k).then(B=>go(TB[k]=B)).catch(()=>{})}catch(e){}}
