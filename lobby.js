/* Home screen, character screen, panels, name. One unit (--u) is chosen so that every layout fits its screen:
   L = computer or big landscape, C = phone held sideways, P = phone held upright. */
const lob=$('lobby'),heroC=$('hero'),IDS=EVERY,MAPS=Object.keys(STAGE);
let lay='L',U=1,VW=1280,VH=720,scrn='home';
const pic=k=>`url(img/map-${k}.jpg)`;

/* ---------- remembered on this device ---------- */
const save=()=>{try{localStorage.setItem('fc-save',JSON.stringify({n:myName,a:sel,b:sel2,m:stageSel,l:level,s:prog}))}catch(e){}};
const cleanName=v=>[...String(v||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,'').replace(/\s+/g,' ').trim()].slice(0,12).join('');
try{const o=JSON.parse(localStorage.getItem('fc-save')||'{}');myName=cleanName(o.n);if(Number.isInteger(o.s))prog=clamp(o.s,-1,STORY.length);if(CHARS[o.a]&&owns(o.a))sel=o.a;if(CHARS[o.b]&&owns(o.b))sel2=o.b;if(sel==sel2)sel2=FOUR.find(k=>k!=sel);if(STAGE[o.m])stageSel=o.m;if([0,1,2].includes(o.l))level=o.l}catch(e){}
let learned=false;try{learned=!!localStorage.getItem('fc-prac')}catch(e){}

/* ---------- pictures of the fighters ---------- */
const BUST={},bust=(id,w,h)=>{if(!BUST[id])BUST[id]=layer(180,100,2,g=>{const b=new Body(id);b.loose=true;for(let i=0;i<70;i++)b.step(0,0,1,1/60,0);const J=b.J,q=CHARS[id].face,z=q?q*.98:1.36;g.translate(90-J.H[0]*z,58-(J.H[1]-8)*z);g.scale(z,z);b.draw(g)});
 const k=document.createElement('canvas'),s=BUST[id],q=h/s.height;k.width=w;k.height=h;k.getContext('2d').drawImage(s,(w-s.width*q)/2,0,s.width*q,h);return k};
const LOCKI='<path d="M79 41v-5a7 7 0 0 1 14 0v5h3v18H76V41zm4 0h6v-5a3 3 0 0 0-6 0z" fill="#ffcf4a" stroke="#120e1a" stroke-width="2"/>',LOCK=`<svg viewBox="0 0 172 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#413962"><circle cx="86" cy="36" r="19"/><path d="M46 94c2-26 16-34 40-34s38 8 40 34z"/></g>${LOCKI}</svg>`,PAD='<svg class="pad" viewBox="70 22 32 42" aria-hidden="true">'+LOCKI+'</svg>';
/* 5 x 3 tiles. On the character screen they are fighters, in the story they are the fights in their order.
   A fighter who is not won yet is a dark shape with a lock */
const TILE=[...Array(15)].map(()=>{const e=document.createElement('button');e.innerHTML='<i></i><span class="bd"></span>';document.querySelector('.sr').insertBefore(e,$('pn'));return e});
const tileId=i=>scrn=='sto'?STORY[i]&&STORY[i].id:IDS[i],shut=i=>scrn=='sto'?i>Math.max(0,prog):!owns(tileId(i));
let queue=[];function tiles(){const key=scrn=='sto'?'sto':'sel';TILE.forEach((e,i)=>{const id=tileId(i),lk=!id||shut(i),was=(id||'')+key+lk;e.hidden=!id&&key=='sto';if(e.was==was)return;e.was=was;const f=e.firstChild;e.className='slab tl'+(lk?' lk':'');f.innerHTML=id?(lk?PAD:''):LOCK;if(id)queue.push([f,id,was,e]);e.setAttribute('aria-label',id?(key=='sto'?'Fight '+(i+1)+': ':'')+CHARS[id].name+(lk?', locked':''):'Locked fighter');e.onclick=id?()=>{if(shut(i)){blip();toast(key=='sto'?'Win the fight before this one first':howTo(id))}else key=='sto'?chapter(i):choose(id)}:()=>toast('New fighters are coming soon')});draw1()}
/* the pictures are painted one after another, so the screen opens at once */
let drawT=0;function draw1(){clearTimeout(drawT);if(!queue.length)return;const t=performance.now();while(queue.length&&performance.now()-t<14){const[f,id,was,e]=queue.shift();if(e.was==was)f.prepend(bust(id,300,200))}drawT=setTimeout(draw1,16)}
/* four faces on the button: the own fighter is always one of them */
function faces(){const k=[sel,...FOUR.filter(k=>k!=sel)].slice(0,4).sort((a,b)=>IDS.indexOf(a)-IDS.indexOf(b)),e=$('chs').querySelector('.fcs');if(e.was==k.join())return;e.was=k.join();e.replaceChildren(...k.map(id=>{const u=document.createElement('u');u.dataset.k=id;u.append(bust(id,232,200));return u}))}
$('sto').querySelector('i').prepend(bust(HEROID,300,200));

/* ---------- layout ---------- */
const put=(e,o)=>{const s=(typeof e=='string'?$(e):e).style;for(const[k,n]of[['l','left'],['r','right'],['t','top'],['b','bottom'],['w','width'],['h','height']])s[n]=o[k]==null?'':`calc(var(--u)*${o[k]})`;s.setProperty('--s',o.s||'')};
const HOME={
 L:{who:{l:24,t:34,w:322,h:78},set:{r:56,t:44,w:72,h:62},shop:{r:56,t:160,w:76,h:68},map:{l:58,b:200,w:290,h:220},go:{l:48,b:52,w:164,h:96,s:62},prc:{l:222,b:52,w:148,h:96,s:33},chs:{r:54,b:186,w:276,h:122},sto:{r:38,b:338,w:276,h:84,s:52},room:{r:70,b:54,w:206,h:84},lgo:[96,24]},
 C:{who:{l:16,t:16,w:270,h:66},set:{r:42,t:26,w:66,h:56},shop:{r:132,t:26,w:66,h:56},map:{l:38,b:140,w:236,h:158,s:34},go:{l:30,b:26,w:138,h:88,s:54},prc:{l:178,b:26,w:124,h:88,s:29},chs:{r:42,b:136,w:240,h:108},sto:{r:30,b:268,w:240,h:74,s:46},room:{r:56,b:32,w:178,h:72},lgo:[70,20]},
 P:{who:{l:12,t:16,w:256,h:62},set:{r:104,t:22,w:52,h:48},shop:{r:32,t:22,w:52,h:48},map:{l:28,b:212,w:186,h:86,s:27},sto:{l:28,b:134,w:186,h:56,s:34},chs:{r:28,b:212,w:172,h:86},room:{r:42,b:140,w:150,h:50},go:{l:28,b:28,w:220,h:86,s:60},prc:{r:26,b:28,w:132,h:86,s:30},lgo:[76,100]}};
/* where the platform stands: x, y of its floor and its size */
const SPOT={home:{L:()=>[VW/2+36,VH-108,1],C:()=>[VW/2+4,VH-74,.80],P:()=>[VW/2,VH-352,.74]},sel:{L:()=>[Math.max(292,VW*.228),VH-222,1.12],C:()=>[Math.max(196,VW*.215),VH-112,.92],P:()=>[VW/2+0,372,.76]},sto:{L:()=>[Math.max(292,VW*.228),VH-186,.93],C:()=>[Math.max(196,VW*.215),VH-92,.80],P:()=>[VW/2,376,.65]}};
function lobbyLay(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;lay=h>w?'P':h<560?'C':'L';const[a,b]={L:[1280,720],C:[960,540],P:[430,860]}[lay];U=Math.min(w/a,h/b);VW=w/U;VH=h/U;lob.style.setProperty('--u',U+'px');for(const k of['L','C','P'])lob.classList.toggle(k,k==lay);
 const H=HOME[lay];for(const k in H)if(k!='lgo')put(k,H[k]);lob.classList.toggle('few',lay!='L');const L=$('lgo').style;L.fontSize=`calc(var(--u)*${H.lgo[0]})`;L.top=`calc(var(--u)*${H.lgo[1]})`;L.setProperty('-webkit-text-stroke-width',`calc(var(--u)*${H.lgo[0]/6})`);L.left=lay=='P'?'0':`calc(var(--u)*${lay=='L'?72:8})`;
 /* character screen: the right part has its own unit */
 const sr=document.querySelector('.sr'),P=lay=='P',su=P?U:Math.min(h*.985/704,w*(lay=='C'?.600:.545)/690),S=sr.style;S.setProperty('--u',su+'px');S.position='absolute';S.transform=P?'':'skewY(-5deg)';
 if(P){S.left='0';S.right='';S.top='';S.bottom='0';S.width='100%';S.height=486*su+'px'}else{S.right=w*.012+'px';S.left='';S.top='';S.bottom=0+'px';S.width=690*su+'px';S.height=704*su+'px'}
 const T=P?[29+(VW-430)/2,14,66,70,78,86,8]:[104,102,94,92,113,114,24];
 TILE.forEach((e,i)=>{const r=i/5|0,q=i%5;put(e,{l:T[0]+q*T[4]-r*T[6]+(P?r*0:0),t:T[1]+r*T[5],w:T[2],h:T[3]})});
 if(P){put('slT',{t:-1000});put('pn',{l:12+(VW-430)/2,t:290,w:400,h:182});put('pnN',{l:48,t:12});put('pnT',{l:46,t:55});put('pnB',{l:36,t:82,w:158});put('pnS',{l:214,t:22,w:160});put('sgo',{l:276+(VW-430)/2,t:416,w:120,h:50,s:38});$('pnN').style.fontSize='calc(var(--u)*38)'}
 else{put('slT',{l:124,t:30});put('pn',{l:22,t:462,w:640,h:200});put('pnN',{l:74,t:14});put('pnT',{l:72,t:68});put('pnB',{l:58,t:98,w:300});put('pnS',lay=='C'?{l:384,t:7,w:236}:{l:392,t:26,w:216});put('sgo',{l:452,t:612,w:180,h:60,s:46});$('pnN').style.fontSize='calc(var(--u)*50)'}
 put('bck',P?{l:26,t:22,w:56,h:50}:{l:lay=='C'?34:44,t:lay=='C'?26:40,w:64,h:54});put('pwho',P?{l:120,t:22}:{l:lay=='C'?132:150,t:lay=='C'?30:46});put('you',P?{l:110,t:18}:{l:lay=='C'?124:140,t:lay=='C'?24:38});
 const sp=SPOT.sel[lay]();put('sgn',P?{l:VW-76,t:96}:{l:sp[0]+(lay=='C'?116:166),t:lay=='C'?110:120});
 /* the moving picture covers the whole screen; big screens get at most about two million points */
 const q=Math.min(lite()?1.7:2,devicePixelRatio||1,Math.sqrt((coarse?1.0e6:2.4e6)/(w*h)))*hq;heroC.width=Math.round(w*q);heroC.height=Math.round(h*q);heroC.style.cssText=`left:0;top:0;width:${w}px;height:${h}px`;hs=q*U;snap=true;tapPlace()}
let hs=1,hq=1,snap=true,at=[640,612,1],hslow=0,hft=16;
const spotNow=()=>{/* bosses are taller, so they stand a little smaller */const big=scrn!='sto'&&BOSS[cur()],q=SPOT[scrn=='sel'&&big?'sto':scrn][lay]();if(big&&scrn=='home')q[2]*=.86;return q};
function tapPlace(){const[x,y,s]=spotNow();put('tap',{l:x-95*s,t:y-300*s,w:190*s,h:330*s})}

/* ---------- every picture ---------- */
function drawLobby(dt){dt=Math.min(.04,dt);if(!HV.b||heroC.width<4)return;
 /* slow device: a slightly softer picture instead of a jerky one */hft+=(dt*1000-hft)*.05;if(hft>21&&hq>.55){if(++hslow>50){hslow=0;hq*=.82;hft=16;lobbyLay()}}else hslow=0;
 heroStep(dt);const to=spotNow(),k=snap||calm?1:1-Math.exp(-11*dt);snap=false;at=at.map((v,i)=>v+(to[i]-v)*k);const[x,y,s]=at,g=heroC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,heroC.width,heroC.height);g.setTransform(hs*s,0,0,hs*s,hs*x,hs*y);
 heroPaint(g,{z:2.3,rx:176,ry:42,rows:clamp(Math.ceil(((VH-y)/s-52)/49),1,3),top:Math.min(430,y/s),low:(VH-y)/s})}
HV.onLand=hard=>{if(state=='menu'&&!lob.hidden)snd('land')};

/* ---------- what is shown ---------- */
const cur=()=>scrn=='sto'?STORY[chap].id:scrn=='sel'&&two&&who?sel2:sel;
function lobbyMap(){const r=stageSel=='random',s=$('lbg').style;s.backgroundImage=pic(S0.k||'jungle');const p=$('map').querySelector('.pic');p.style.backgroundImage=r?'none':pic(stageSel);p.innerHTML=r?MAPS.map(k=>`<u style="background-image:${pic(k)}"></u>`).join(''):'';$('map').querySelector('.ban').textContent=r?'Random map':STAGE[stageSel].name;$('map').querySelector('small').textContent=two?'2 Players':'1 Player, '+['Easy','Normal','Hard'][level]}
function lobbyShow(drop=true){const id=cur(),L=LOOK[id],C=CHARS[id],s=lob.style;s.setProperty('--ca',L.a);s.setProperty('--cb',L.b);heroSet(id,drop);
 const w=$('who').querySelector('canvas').getContext('2d');w.clearRect(0,0,192,192);w.drawImage(faceOf(sel),0,0,192,192);const n=$('who').querySelector('b');n.textContent=myName||'Enter your name';n.classList.toggle('no',!myName);
 faces();[...$('chs').querySelectorAll('.fcs>u')].forEach(e=>e.classList.toggle('on',e.dataset.k==sel));$('new').hidden=learned;const st=scrn=='sto',duo=two&&!st;$('stn').textContent=prog<0?'New':prog>=STORY.length?'Finished':`Fight ${prog+1} of ${STORY.length}`;
 if(scrn!='home')tiles();TILE.forEach((e,i)=>{const k=tileId(i);if(!k)return;e.classList.toggle('on',k==id);e.setAttribute('aria-pressed',k==id);e.lastChild.innerHTML=st?(i<prog?'<s class="ok">&#10003;</s>':i==Math.max(0,prog)?`<s>${i+1}</s>`:''):two?(k==sel?'<s>P1</s>':'')+(k==sel2?'<s>P2</s>':''):''});
 $('pnN').textContent=C.name;$('pnT').textContent=C.tag;$('pnS').textContent=L.say;if(POWER[id]){const e=document.createElement('em');e.textContent='Special: '+POWER[id].n;$('pnS').append(e)}$('pnB').innerHTML=['Power','Speed','Weight'].map((n,i)=>`<span>${n}</span><u>${[...Array(5)].map((_,j)=>`<b class="${j<C.bars[i]?'y':''}"></b>`).join('')}</u>`).join('');$('sgn').textContent=L.sign;
 $('pwho').hidden=!duo;$('you').hidden=!st;if(st&&!lobbyShow.y){lobbyShow.y=1;$('you').querySelector('canvas').getContext('2d').drawImage(faceOf(HEROID),0,0,192,192)}[...$('pwho').children].forEach((e,i)=>e.setAttribute('aria-pressed',i==who));$('slT').textContent=st?(prog>=STORY.length?'Story finished!':`Story: fight ${chap+1} of ${STORY.length}`):duo?`Player ${who+1}, choose`:'Choose your fighter';$('sgo').querySelector('span').textContent=st?'Fight':duo&&!who?'Next':'Start';
 [...$('md').children].forEach((e,i)=>e.setAttribute('aria-pressed',i==+two));[...$('lv').children].forEach((e,i)=>e.setAttribute('aria-pressed',i==level));$('lvB').hidden=two;[...$('mps').children].forEach(e=>e.setAttribute('aria-pressed',e.dataset.s==stageSel));lobbyMap();
 const K=(k,t)=>`<div><b>${k}</b> ${t}</div>`;$('help').innerHTML=(two?'<div class="ky">'+K('Player 1','')+K('A / D','move')+K('W','jump')+K('S','down')+K('F','light hit')+K('G','heavy hit')+K('H','dodge')+K('R','swap weapon')+'</div><div class="ky" style="margin-top:10px">'+K('Player 2','')+K('Arrow keys','move, jump')+K('J','light hit')+K('K','heavy hit')+K('L','dodge')+K('I','swap weapon')
 :'<div class="ky">'+(coarse?K('Stick','move, push up to jump')+K('Light','quick hit')+K('Heavy','strong hit, hold to charge')+(prog>=0?K('Boss power','with bare hands, hold Heavy until it is full'):'')+K('Dodge','avoid a hit')+K('Swap','take the other weapon')
 :K('A / D','move')+K('W or Space','jump, twice in the air')+K('S','down')+K('J','light hit')+K('K','heavy hit, hold to charge')+(prog>=0?K('Boss power','with bare hands, hold K until it is full'):'')+K('L, I or Shift','dodge')+K('E','swap weapon')+K('Esc','pause')))+'</div>'}
function choose(id){const old=cur();if(!two)sel=id;else if(!who){if(id==sel2)sel2=sel;sel=id}else{if(id==sel)sel=sel2;sel2=id}audio();if(id!=old&&synthOn()&&performance.now()-(choose.t||-9e9)>650){choose.t=performance.now();HELLO[id]()}else snd('pick');lobbyShow();save()}
/* the story: choose one of the fights that are open */
function chapter(i){if(i==chap)return snd('pick');chap=i;audio();if(synthOn()&&performance.now()-(choose.t||-9e9)>650){choose.t=performance.now();HELLO[STORY[i].id]()}else snd('pick');lobbyShow()}
function storyGo(){twoWas=two;two=false;story=chap;start()}
function lobbyGo(s){scrn=s;$('home').hidden=s!='home';$('sel').hidden=s=='home';if(s!='home')who=0;tapPlace();lobbyShow();if(!coarse)$(s!='home'?'sgo':'go').focus({preventScroll:true})}
/* back from a match */
function lobbyOpen(){HV.id='';snap=true;for(const k of['oM','oS','oN','oT'])$(k).hidden=true;lobbyLay();lobbyGo('home')}

/* ---------- buttons ---------- */
let tsT=0;function toast(t){const e=$('tst');e.textContent=t;e.style.opacity=1;clearTimeout(tsT);tsT=setTimeout(()=>e.style.opacity=0,1900)}
const blip=()=>{audio();snd('jump')};
const openP=(k,f)=>{blip();$(k).hidden=false;f=f||$(k).querySelector('[aria-pressed=true]')||$(k).querySelector('.x');f.focus({preventScroll:true})},closeP=()=>{for(const[k,b]of[['oM','map'],['oS','set'],['oN','who'],['oT','sto']])if(!$(k).hidden){$(k).hidden=true;if(!coarse)$(b).focus({preventScroll:true})}};
for(const k of['oM','oS','oN','oT']){$(k).onclick=e=>{if(e.target==$(k))closeP()};$(k).querySelector('.x').onclick=closeP}$('oM').querySelector('.ok').onclick=closeP;
$('go').onclick=()=>{if(two){blip();lobbyGo('sel')}else start()};$('prc').onclick=()=>start(true);
$('chs').onclick=()=>{blip();lobbyGo('sel')};$('bck').onclick=()=>{blip();if(scrn=='sel'&&two&&who){who=0;lobbyShow()}else lobbyGo('home')};
$('sto').onclick=()=>{if(prog<0){openP('oT',$('oT').querySelector('.big'))}else{blip();chap=Math.min(prog,STORY.length-1);lobbyGo('sto')}};
$('oT').querySelector('.big').onclick=()=>{prog=Math.max(0,prog);save();closeP();chap=0;blip();lobbyGo('sto')};{const g=$('oT').querySelector('canvas').getContext('2d');g.drawImage(bust(HEROID,360,200),0,0)}
$('sgo').onclick=()=>{if(scrn=='sto')storyGo();else if(two&&!who){blip();who=1;lobbyShow()}else start()};[...$('pwho').children].forEach((e,i)=>e.onclick=()=>{who=i;lobbyShow()});
$('map').onclick=()=>openP('oM');$('set').onclick=()=>openP('oS');$('shop').onclick=()=>{blip();toast('The shop is coming soon')};$('room').onclick=()=>{blip();toast('Private rooms to play with friends are coming soon')};
$('tap').onclick=()=>{audio();if(heroHop())snd('jump')};
$('mps').innerHTML=`<button data-s="random"><span class="rn">${MAPS.map(k=>`<u style="background-image:${pic(k)}"></u>`).join('')}</span><span>Random</span></button>`+MAPS.map(k=>`<button data-s="${k}" style="background-image:${pic(k)}"><span></span></button>`).join('');MAPS.forEach((k,i)=>$('mps').children[i+1].lastChild.textContent=STAGE[k].name);
/* the stage itself is painted a moment later, so the button answers at once */
[...$('mps').children].forEach(e=>e.onclick=()=>{blip();stageSel=e.dataset.s;save();lobbyShow(false);clearTimeout(lobbyMap.t);lobbyMap.t=setTimeout(()=>{if(state!='menu')return;if(stageSel=='random')nextStage();else setStage(stageSel);lobbyMap()},60)});
[...$('md').children].forEach((e,i)=>e.onclick=()=>{blip();two=!!i;who=0;if(sel==sel2)sel2=FOUR.find(k=>k!=sel);lobbyShow(false)});
[...$('lv').children].forEach((e,i)=>e.onclick=()=>{blip();level=i;save();lobbyShow(false)});
$('who').onclick=()=>{$('nmi').value=myName;openP('oN',$('nmi'));$('nmi').select()};
$('oN').querySelector('form').onsubmit=e=>{e.preventDefault();myName=cleanName($('nmi').value);save();$('nmi').blur();closeP();lobbyShow(false)};
addEventListener('keydown',e=>{if(state!='menu'||e.ctrlKey||e.metaKey||e.altKey)return;const ov=['oM','oS','oN','oT'].some(k=>!$(k).hidden);if(e.key=='Escape'){if(ov)closeP();else if(scrn!='home')$('bck').onclick();return}if(ov||scrn=='home')return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();if(scrn=='sto')chapter(clamp(chap+d,0,Math.min(Math.max(0,prog),STORY.length-1)));else{const A=mineAll();choose(A[(A.indexOf(cur())+d+A.length)%A.length])}}});
/* the home tune starts with the first touch, as browsers ask for one */
lob.addEventListener('pointerdown',()=>{audio();music('home')},{once:true});
if(stageSel!='random')setStage(stageSel);
document.fonts&&document.fonts.load('38px "Reggae One"','運命').then(()=>{for(const k in GLY)delete GLY[k]}).catch(()=>{});
lobbyLay();lobbyShow();if(!window.st)requestAnimationFrame(loop);
