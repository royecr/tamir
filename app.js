/* ============ AUDIO CORE ============ */
let soundOn=false,actx=null;
function ensureCtx(){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();}catch(e){}return actx;}
function toggleSound(){soundOn=!soundOn;document.getElementById('sound').textContent=soundOn?'🔊':'🔇';if(soundOn){ensureCtx();beep(660,.06);}}
function beep(f=600,d=.05,t='square',v=.05){if(!soundOn)return;ensureCtx();if(!actx)return;try{
  const o=actx.createOscillator(),g=actx.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(actx.destination);
  o.start();g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+d);o.stop(actx.currentTime+d);}catch(e){}}
window.beep=beep;
function tone(freq,dur,type,vol,dest){if(!actx||!freq)return;try{const o=actx.createOscillator(),g=actx.createGain();
  o.type=type;o.frequency.value=freq;o.connect(g);g.connect(dest||actx.destination);const t=actx.currentTime;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur);}catch(e){}}

/* ============ 8-BIT SOUNDTRACK ============ */
let musicOn=false,mTimer=null,mStep=0,mGain=null;
const MEL=[659,0,784,659, 880,0,784,0, 587,0,659,587, 784,880,784,659,
           523,0,659,523, 698,0,659,0, 587,659,698,784, 880,784,659,0];
const BASS=[220,0,220,0, 175,0,175,0, 196,0,196,0, 147,0,147,0,
            130,0,130,0, 175,0,175,0, 196,0,196,0, 196,0,98,0];
function startMusic(){if(musicOn)return;ensureCtx();if(!actx)return;musicOn=true;mGain=actx.createGain();mGain.gain.value=.6;mGain.connect(actx.destination);
  document.getElementById('music').classList.remove('off');mStep=0;musicTick();}
function stopMusic(){musicOn=false;if(mTimer)clearTimeout(mTimer);if(mGain){try{mGain.disconnect()}catch(e){}mGain=null;}
  document.getElementById('music').classList.add('off');}
function toggleMusic(){musicOn?stopMusic():startMusic();}
function musicTick(){if(!musicOn)return;const m=MEL[mStep%MEL.length],b=BASS[mStep%BASS.length];
  if(m)tone(m,.15,'square',.045,mGain);if(b)tone(b,.2,'triangle',.05,mGain);mStep++;mTimer=setTimeout(musicTick,170);}

/* ============ VAULT-BOY SVG ============ */
const vaultBoy=`<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M34 40 q-4 -26 26 -28 q30 2 26 28"/>
  <path d="M40 22 l6 8 M54 16 l3 9 M68 16 l-1 9 M82 24 l-6 7"/>
  <ellipse cx="60" cy="48" rx="26" ry="24"/>
  <circle cx="50" cy="46" r="3" fill="currentColor"/><circle cx="70" cy="46" r="3" fill="currentColor"/>
  <path d="M44 56 q16 16 32 0"/><path d="M48 58 h24"/>
  <path d="M60 72 v8"/><path d="M40 92 q20 -14 40 0 v34 h-40 z"/>
  <path d="M80 96 q18 -4 20 -22"/><path d="M96 70 q8 -2 6 8 q-2 6 -10 4"/>
  <path d="M40 96 q-12 6 -10 24"/>
  <path d="M48 126 v18 M72 126 v18"/><path d="M44 144 h10 M68 144 h10"/></svg>`;
function miniHead(c){return `<svg viewBox="0 0 60 60" fill="none" stroke="${c||'currentColor'}" stroke-width="3" stroke-linecap="round">
  <path d="M16 22 q-2 -14 14 -15 q16 1 14 15"/><ellipse cx="30" cy="28" rx="15" ry="14"/>
  <circle cx="24" cy="27" r="2" fill="${c||'currentColor'}"/><circle cx="36" cy="27" r="2" fill="${c||'currentColor'}"/>
  <path d="M22 34 q8 9 16 0"/></svg>`;}

/* ============ BOOT ============ */
const bootLines=["RobCo Industries (TM) Termlink Protocol","אתחול PIP-BOY 3000 ...","בדיקת זיכרון ......... תקין ✓",
"טוען פרופיל: טמיר ליבהבר","רמה: 11 → משדרג ל-12 (24.7) ✓","מערכת אוכל: שניצל + פסטה (בלי רוטב!) ✓",
"איתור כנופיה: לביא · עומר · איתי · לירן · יהונתן ✓","טוען מודול: עולם רובלוקס 🟦 ✓","","המערכת מוכנה. לחצו לאתחול."];
let bi=0,ci=0;const bt=document.getElementById('bootText');
function typeBoot(){
  if(bi>=bootLines.length){document.getElementById('cur').style.display='none';document.getElementById('startBtn').style.display='block';beep(880,.1);return;}
  const l=bootLines[bi];
  if(ci<l.length){bt.textContent+=l[ci++];if(l[ci-1]!==' ')beep(1200,.01,'square',.02);setTimeout(typeBoot,16);}
  else{bt.textContent+="\n";bi++;ci=0;setTimeout(typeBoot,l===""?120:240);}
}
window.addEventListener('load',()=>{
  try{colorI=+(localStorage.getItem('tmr_color')||0)}catch(e){colorI=0}
  applyColor(colorI);
  setTimeout(typeBoot,400);
  document.getElementById('vbHolder').innerHTML=vaultBoy;
  buildSpecial();buildContacts();buildData();initQuiz();termPrint(termWelcome);startCountdown();makeClouds();
});

/* ============ NAV + VAULT TRANSITION ============ */
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');window.scrollTo(0,0);}
function enter(){
  ensureCtx();soundOn=true;
  document.getElementById('sound').textContent='🔊';document.getElementById('sound').classList.add('show');
  document.getElementById('music').classList.add('show');startMusic();
  beep(440,.12);
  vaultTransition(()=>{show('device');tab('stat');});
}
function tab(t){
  if(window.Arcade)Arcade.back();
  document.querySelectorAll('.tabs .tab').forEach(b=>b.classList.toggle('active',b.dataset.t===t));
  document.querySelectorAll('.pip-body .panel').forEach(p=>p.classList.remove('active'));
  document.getElementById('p-'+t).classList.add('active');beep(520,.04);
  if(t==='stat')animSpecial();
  if(t==='term')setTimeout(()=>document.getElementById('termIn').focus(),200);
}
function openRoblox(){if(window.Arcade)Arcade.back();vaultTransition(()=>{show('roblox');});}
function closeRoblox(){if(window.Arcade)Arcade.back();vaultTransition(()=>{show('device');});}
function vaultTransition(fn){const v=document.getElementById('vault');v.classList.remove('opening');v.classList.add('show');
  vaultClank();setTimeout(fn,520);
  setTimeout(()=>{v.classList.add('opening');vaultRumble();},650);
  setTimeout(()=>{v.classList.remove('show','opening');},1780);}
function vaultClank(){beep(95,.16,'sawtooth',.08);setTimeout(()=>beep(70,.2,'sawtooth',.07),150);}
function vaultRumble(){if(!soundOn)return;ensureCtx();if(!actx)return;try{const o=actx.createOscillator(),g=actx.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(55,actx.currentTime);o.frequency.exponentialRampToValueAtTime(170,actx.currentTime+1);
  g.gain.setValueAtTime(.09,actx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+1.1);
  o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+1.1);}catch(e){}}

/* ============ COLOR THEME ============ */
const COLORS=['','t-amber','t-blue'],COLNAMES=['ירוק','ענבר','כחול'];let colorI=0;
function applyColor(i){document.body.classList.remove('t-amber','t-blue');if(COLORS[i])document.body.classList.add(COLORS[i]);}
function cycleColor(){colorI=(colorI+1)%COLORS.length;applyColor(colorI);try{localStorage.setItem('tmr_color',colorI)}catch(e){}beep(600,.05);toast('◑','צבע מסך: '+COLNAMES[colorI]);}

/* ============ TOASTS / ACHIEVEMENTS ============ */
const ach=new Set();
function toast(em,txt){const c=document.getElementById('toasts');if(!c)return;const d=document.createElement('div');d.className='toast';
  d.innerHTML=`<span class="tem">${em}</span>${txt}`;c.appendChild(d);beep(990,.06);
  setTimeout(()=>{d.classList.add('bye');setTimeout(()=>d.remove(),420)},3400);}
function unlock(id,em,txt){if(ach.has(id))return;ach.add(id);toast(em,'הישג: '+txt);beep(1320,.1);}
window.toast=toast;window.unlock=unlock;

/* ============ SPECIAL STATS ============ */
const special=[["🎮 Fallout 4",95],["🟦 רובלוקס",92],["🎺 טרומבון",88],["🐾 אהבת חיות",100],["🎬 יוטיוב",90],["🕹️ פלייסטיישן",93]];
function buildSpecial(){document.getElementById('special').innerHTML=special.map(s=>
 `<div class="sp"><div class="row"><span>${s[0]}</span><span class="v">${s[1]}</span></div><div class="spbar"><i data-w="${s[1]}"></i></div></div>`).join('');}
function animSpecial(){document.querySelectorAll('#special .spbar i').forEach((b,k)=>{b.style.width='0';setTimeout(()=>b.style.width=b.dataset.w+'%',120+k*90)});}

/* ============ CONTACTS ============ */
const friends=[
 {n:"לביא",c:"#3dff7e",st:"ONLINE",b:"שותף האש להרפתקאות גיימינג 🔥"},
 {n:"עומר",c:"#3dff7e",st:"ONLINE",b:"מביא אנרגיה לכל משחק 🚀"},
 {n:"איתי",c:"#3dff7e",st:"IN-GAME",b:"קינג של הקונסולה, שותף לרובלוקס 🎮"},
 {n:"לירן",c:"#3dff7e",st:"ONLINE",b:"מהיר, מצחיק ותמיד בעניינים ⚡"},
 {n:"יהונתן",c:"#3dff7e",st:"ONLINE",b:"אלוף וחבר אמיתי לכל מצב 🏆"},
 {n:"אפרת",c:"#9bffc4",st:"משפחה",b:"האחות הגדולה (כמעט 14) — הכי תומכת 💚"}
];
function buildContacts(){document.getElementById('contacts').innerHTML=friends.map((f)=>
 `<div class="contact" onclick="this.classList.toggle('open');beep(700,.05)">
   <div class="head">${miniHead(f.c)}</div>
   <div class="info"><b>${f.n}</b> <span class="st">[${f.st}]</span><div class="bio">${f.b}</div></div>
   <span class="ping">▮▮▮</span></div>`).join('');}

/* ============ DATA ============ */
const data=[["🍗","שניצל","האוכל מספר 1"],["🍝","פסטה","בלי רוטב, בבקשה!"],["🎺","טרומבון","מנגן בלב"],
["🐶","בעלי חיים","החלום הגדול"],["🕹️","פלייסטיישן","סוני תמיד"],["☢️","Fallout 4","הוולט קורא"]];
function buildData(){document.getElementById('invgrid').innerHTML=data.map(d=>
 `<div class="invcard"><div class="em">${d[0]}</div><b>${d[1]}</b><span>${d[2]}</span></div>`).join('');}

/* ============ COUNTDOWN ============ */
function nextBday(){const n=new Date(),y=n.getFullYear();let d=new Date(y,6,24);if(d<n)d=new Date(y+1,6,24);return d;}
function startCountdown(){function t(){const n=new Date(),x=nextBday()-n;
  if(x<=0){document.getElementById('cdMsg').textContent="🎉 מזל טוב טמיר! יום הולדת שמח!";return;}
  const d=Math.floor(x/864e5),h=Math.floor(x%864e5/36e5),m=Math.floor(x%36e5/6e4),s=Math.floor(x%6e4/1e3);
  cdD.textContent=d;cdH.textContent=h;cdM.textContent=m;cdS.textContent=s;
  document.getElementById('cdMsg').textContent=`עוד ${d} ימים, ${h} שעות לקווסט!`;}t();setInterval(t,1000);}

/* ============ CONFETTI ============ */
const ccv=document.getElementById('confettiCv'),cx=ccv.getContext('2d');let conf=[],ct=null;
function sizeC(){ccv.width=innerWidth;ccv.height=innerHeight}addEventListener('resize',sizeC);sizeC();
function party(){beep(523,.1);setTimeout(()=>beep(659,.1),120);setTimeout(()=>beep(784,.15),240);
  ccv.style.display='block';conf=[];const cols=['#3dff7e','#ffd21e','#e8412b','#1d8bff','#9b3df2','#ff8a1e'];
  for(let i=0;i<170;i++)conf.push({x:Math.random()*ccv.width,y:-20-Math.random()*ccv.height,s:6+Math.random()*9,
   c:cols[i%cols.length],vy:2+Math.random()*4,vx:-2+Math.random()*4,r:Math.random()*6,vr:-.2+Math.random()*.4});
  if(ct)cancelAnimationFrame(ct);drawC();setTimeout(()=>{cancelAnimationFrame(ct);ccv.style.display='none'},5200);}
function drawC(){cx.clearRect(0,0,ccv.width,ccv.height);conf.forEach(p=>{p.y+=p.vy;p.x+=p.vx;p.r+=p.vr;
  cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;cx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);cx.restore()});
  conf=conf.filter(p=>p.y<ccv.height+30);if(conf.length)ct=requestAnimationFrame(drawC);else ccv.style.display='none';}
window.party=party;

/* ============ QUIZ ============ */
const quiz=[
 {q:"מה האוכל האהוב על טמיר?",o:["סושי","שניצל 🍗","פיצה","המבורגר"],a:1},
 {q:"איך טמיר אוהב את הפסטה?",o:["עם המון רוטב","בלי רוטב!","עם קטשופ","ברוטב שמנת"],a:1},
 {q:"באיזה כלי טמיר מנגן?",o:["גיטרה","חצוצרה","טרומבון 🎺","תופים"],a:2},
 {q:"איזו קונסולה טמיר אוהב?",o:["אקסבוקס","פלייסטיישן 🕹️","נינטנדו","רק מחשב"],a:1},
 {q:"מה שם האחות הגדולה?",o:["נועה","אפרת 💚","שירה","מאיה"],a:1},
 {q:"איזה משחק טמיר הכי אוהב?",o:["מיינקראפט","פיפא","Fallout 4 ☢️","פורטנייט"],a:2},
 {q:"מה טמיר ממש רוצה?",o:["רחפן","בעל חיים 🐾","אופניים","טלפון"],a:1}
];
let qi=0,qs=0;
function initQuiz(){qi=0;qs=0;renderQ();}
function renderQ(){const box=document.getElementById('qBox'),pr=document.getElementById('qProg');
  if(qi>=quiz.length){pr.textContent="";let m=qs>=6?"🏆 אלוף! אתה מכיר את טמיר מצוין!":qs>=4?"😎 יפה! חבר אמיתי!":"🙂 בוא נכיר אותו יותר!";
    box.innerHTML=`<div class="qq">סיימת! 🎉</div><p class="pip-text" style="font-size:18px">ניקוד: <b>${qs}/${quiz.length}</b></p>
     <p class="pip-text" style="margin:8px 0 14px">${m}</p><button class="pip-btn" onclick="initQuiz()">🔁 שחק שוב</button>`;
    if(qs>=6){party();unlock('quizmaster','🧠','מומחה טמיר!');}return;}
  const it=quiz[qi];pr.textContent=`שאלה ${qi+1}/${quiz.length}`;
  box.innerHTML=`<div class="qq">${it.q}</div>`+it.o.map((o,k)=>`<button class="opt" onclick="answer(${k})">${o}</button>`).join('');}
function answer(k){const it=quiz[qi],os=document.querySelectorAll('#qBox .opt');
  os.forEach((b,j)=>{b.disabled=true;if(j===it.a)b.classList.add('right');if(j===k&&k!==it.a)b.classList.add('wrong')});
  if(k===it.a){qs++;beep(880,.1)}else beep(160,.18,'sawtooth',.06);qi++;setTimeout(renderQ,850);}

/* ============ TERMINAL ============ */
const termWelcome=`RobCo TERMLINK · VAULT-TMR\nהקלידו <span class="u">עזרה</span> לרשימת פקודות.\n`;
const cmds={"עזרה":`פקודות:\n  <span class="u">טמיר</span> <span class="u">חברים</span> <span class="u">אוכל</span> <span class="u">אפרת</span> <span class="u">חיה</span> <span class="u">משחקים</span> <span class="u">טרומבון</span> <span class="u">רובלוקס</span> <span class="u">צבע</span> <span class="u">נקה</span>`,
 "טמיר":"👦 טמיר ליבהבר, כיתה ו', עוד מעט בן 12. גיימר, נגן טרומבון ואוהב חיות!",
 "חברים":"🧑‍🤝‍🧑 לביא · עומר · איתי · לירן · יהונתן (ועוד!)",
 "אוכל":"🍗 שניצל = מלך. 🍝 פסטה = כן, אבל <span class='w'>בלי רוטב</span>!",
 "אפרת":"💚 אפרת — האחות הגדולה, כמעט 14. הכי תומכת!",
 "חיה":"🐾 לטמיר אין עדיין חיה, אבל הוא ממש רוצה אחת. (רמז ליום הולדת 🎁)",
 "משחקים":"🎮 לחצו על טאב 'משחקים' (פולאאוט) או 'עולם רובלוקס' למעלה!",
 "טרומבון":"🎺 פום-פום-פוםם! טמיר מנגן בטרומבון.",
 "רובלוקס":"🟦 פתחו את טאב 'עולם רובלוקס' למעלה ותשחקו!",
 "צבע":"◑ לחצו על כפתור 'צבע' למעלה להחלפת צבע המסך (ירוק/ענבר/כחול).",
 "ביצה":"🥚 איסטר-אג! נסו את קוד הקונאמי: ↑↑↓↓←→←→ B A 😉"};
function termPrint(t){const o=document.getElementById('termOut');o.innerHTML+=t+"\n";o.scrollTop=o.scrollHeight;}
document.getElementById('termIn').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const v=e.target.value.trim();if(!v)return;
  e.target.value='';termPrint(`<span class="u">TMR:\\&gt;</span> ${v}`);beep(700,.04);const k=v.toLowerCase();
  if(v==='נקה'||k==='clear'){document.getElementById('termOut').innerHTML='';return;}
  termPrint(cmds[v]||cmds[k]||`❌ פקודה לא מוכרת: "${v}". הקלידו <span class="u">עזרה</span>.`);});

/* ============ ROBLOX: clouds ============ */
function makeClouds(){const c=document.getElementById('clouds');for(let i=0;i<6;i++){const d=document.createElement('div');
  d.className='cloud';const w=70+Math.random()*120;d.style.width=w+'px';d.style.height=(w*0.4)+'px';
  d.style.top=(5+Math.random()*40)+'%';d.style.left=(Math.random()*90)+'%';
  d.style.animation=`cfloat ${18+Math.random()*16}s linear ${-Math.random()*20}s infinite`;c.appendChild(d);} }
const cloudKf=document.createElement('style');cloudKf.textContent="@keyframes cfloat{from{transform:translateX(120px)}to{transform:translateX(-130vw)}}";document.head.appendChild(cloudKf);

/* ============ KONAMI EASTER EGG ============ */
const konami=[38,38,40,40,37,39,37,39,66,65];let kbuf=[];
addEventListener('keydown',e=>{kbuf.push(e.keyCode);if(kbuf.length>konami.length)kbuf.shift();
  if(kbuf.join()===konami.join()){kbuf=[];party();toast('🍗','מצב סודי: טמיר אלוף העולם!');}});
