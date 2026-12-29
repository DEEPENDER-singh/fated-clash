/* Story: Kuro Oni against thirteen fighters, from Ronin to Ajasur. l = how clever the enemy is, hard = how strong his hits are,
   a = what the enemy says before the fight, b = what Kuro Oni answers. */
const STORY=[
 {id:'kaze',map:'jungle',l:0.3,hard:0.7,a:'Nobody walks through my forest, demon.',b:'Then show me how you stop me.'},
 {id:'pahaad',map:'jungle',l:0.36,hard:0.66,a:'I crush rocks before breakfast!',b:'Rocks do not hit back.'},
 {id:'chingari',map:'angel',l:0.41,hard:0.7,a:'Heaven has closed its gates to you.',b:'I only need the road below it.'},
 {id:'dhund',map:'grave',l:0.46,hard:0.74,a:'You blink, I win.',b:'I stopped blinking years ago.'},
 {id:'bull',map:'jungle',l:0.47,hard:0.58,a:'My horns want to know your name.',b:'They will remember it.'},
 {id:'nazar',map:'grave',l:0.56,hard:0.74,a:'All my eyes have seen you lose.',b:'Then close them. This will hurt.'},
 {id:'baaz',map:'angel',l:0.59,hard:0.72,a:'Pick a card. It will be your last one!',b:'I did not come here to play.'},
 {id:'him',map:'angel',l:0.65,hard:0.78,a:'Kneel, and the cold will be kind to you.',b:'I have walked through worse winters.'},
 {id:'gul',map:'jungle',l:0.68,hard:0.7,a:'Every rose here was once a hero.',b:'Nobody ever called me a hero.'},
 {id:'yan',map:'satan',l:0.74,hard:0.68,a:'INTRUDER FOUND. FURNACE AT FULL HEAT.',b:'Good. I was getting cold.'},
 {id:'jaal',map:'grave',l:0.78,hard:0.7,a:'You have been in my web since this morning.',b:'And you still waited to come down?'},
 {id:'kaal',map:'satan',l:0.84,hard:0.75,a:'Your time is over, Kuro Oni.',b:'Then I will take some of yours.'},
 {id:'aja',map:'satan',l:0.91,hard:0.78,a:'You left my army for this, general?',b:'I came back for the crown, Ajasur.'}];
const HEROID='oni',ENDING='Kuro Oni breaks the Crown of Fate in two. From today nobody knows who will win before the fight begins.';
/* prog = how many story fights are won; -1 = the story was never opened */
let prog=-1,chap=0;
/* everybody who can be played: the four fighters from the start, Kuro Oni with the story, every other boss once he is beaten */
const FOUR=Object.keys(CHARS),EVERY=[...FOUR,HEROID,...STORY.map(s=>s.id).filter(k=>!FOUR.includes(k))],owns=k=>FOUR.includes(k)||(k==HEROID?prog>=0:STORY.findIndex(s=>s.id==k)<prog),mineAll=()=>EVERY.filter(owns);
const howTo=k=>k==HEROID?'Open Story to get Kuro Oni':`Beat ${CHARS[k].name} in Story to unlock this fighter`;

/* ---------- the two lines before a fight ---------- */
let capT=0,capN=0;
function capShow(id){const e=$('cap');if(!id){e.hidden=true;return}const S=STORY[story],me=id==HEROID;e.hidden=false;e.classList.toggle('me',me);e.style.setProperty('--ca',LOOK[id].a);const g=e.querySelector('canvas').getContext('2d');g.clearRect(0,0,192,192);g.drawImage(faceOf(id),0,0,192,192);e.querySelector('b').textContent=me?(myName||CHARS[id].name):CHARS[id].name;e.querySelector('span').textContent=me?S.b:S.a;e.style.animation='none';e.offsetWidth;e.style.animation=''}
function storyTick(dt){if(state!='intro'&&state!='count'){if(capN<9&&(capT-=dt)<-.5){capN=9;capShow()}return}
 capT=0;storyTick.t+=dt;if(capN==0&&storyTick.t>.30){capN=1;capShow(STORY[story].id)}if(capN==1&&(storyTick.t>3.0||state=='count'&&countT<2.2)){capN=2;capShow(HEROID)}}
function storyBegin(){storyTick.t=0;capT=0;capN=0;capShow()}

/* ---------- after a fight ---------- */
function storyEnd(won){const S=STORY[story],C=CHARS[S.id],first=won&&prog<=story,last=story==STORY.length-1,boss=!FOUR.includes(S.id),e=$('eu');capShow();if(first){prog=story+1;save()}
 $('et').textContent=won?(last?'The crown is yours!':C.name+' is beaten!'):C.name+' wins';e.hidden=!(first&&boss);if(!e.hidden){const g=e.querySelector('canvas').getContext('2d');g.clearRect(0,0,192,192);g.drawImage(faceOf(S.id),0,0,192,192);e.style.setProperty('--ca',LOOK[S.id].a);e.querySelector('span').textContent=C.name+' is unlocked. You can now play this fighter in every match.'}
 $('ep').textContent=won?(last?ENDING:`Next: ${CHARS[STORY[story+1].id].name}, ${CHARS[STORY[story+1].id].tag.toLowerCase()}.`):boss?`Tip: ${POWER[S.id].tip}`:'Tip: when your damage turns red, dodge the heavy attacks.';
 $('again').textContent=won?(last?'Play it again':'Next fight'):'Try again';$('chg').textContent='Story';endNext=won&&!last?story+1:story}
let endNext=0;
/* how to stay out of every power */
{const T={bull:'when Gorhan lowers his horns, jump over him.',oni:'when he bends low, jump. His cut stays near the ground.',nazar:'jump while Nazar opens his eyes. His beam cannot turn.',baaz:'when Baazigar disappears, dodge. He comes back behind you.',him:'jump as soon as Himraj hits the floor. The ice stays on the ground.',gul:'a red ring under your feet means vines. Run out of it.',yan:'dodge or jump when his fist is close to you.',jaal:'jump over the web. He only comes down on fighters he has caught.',kaal:'get out of the big clock before its hands meet at twelve.',aja:'keep running. Every fireball shows a red ring where it will land.'};for(const k in T)POWER[k].tip=T[k]}
