/* ============ SOUND ============ */
let soundOn=false,actx=null;
function toggleSound(){soundOn=!soundOn;document.getElementById('sound').textContent=soundOn?'🔊':'🔇';if(soundOn)beep(660,.06)}
function beep(f=600,d=.05,t='square',v=.05){if(!soundOn)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();
  const o=actx.createOscillator(),g=actx.createGain();o.type=t;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(actx.destination);
  o.start();g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+d);o.stop(actx.currentTime+d);}catch(e){}}

/* ============ VAULT-BOY SVG (original line mascot) ============ */
const vaultBoy=`<svg viewBox="0 0 120 150" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <!-- hair -->
  <path d="M34 40 q-4 -26 26 -28 q30 2 26 28"/>
  <path d="M40 22 l6 8 M54 16 l3 9 M68 16 l-1 9 M82 24 l-6 7"/>
  <!-- head -->
  <ellipse cx="60" cy="48" rx="26" ry="24"/>
  <!-- eyes -->
  <circle cx="50" cy="46" r="3" fill="currentColor"/><circle cx="70" cy="46" r="3" fill="currentColor"/>
  <!-- big smile -->
  <path d="M44 56 q16 16 32 0"/>
  <path d="M48 58 h24"/>
  <!-- body -->
  <path d="M60 72 v8"/>
  <path d="M40 92 q20 -14 40 0 v34 h-40 z"/>
  <!-- right arm thumbs up -->
  <path d="M80 96 q18 -4 20 -22"/>
  <path d="M96 70 q8 -2 6 8 q-2 6 -10 4"/>
  <!-- left arm -->
  <path d="M40 96 q-12 6 -10 24"/>
  <!-- legs -->
  <path d="M48 126 v18 M72 126 v18"/>
  <path d="M44 144 h10 M68 144 h10"/>
</svg>`;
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
  setTimeout(typeBoot,400);
  document.getElementById('vbHolder').innerHTML=vaultBoy;
  buildSpecial();buildContacts();buildData();initQuiz();termPrint(termWelcome);startCountdown();makeClouds();
});

/* ============ NAV ============ */
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');window.scrollTo(0,0);}
function enter(){beep(440,.12);show('device');document.getElementById('sound').classList.add('show');tab('stat');}
function tab(t){
  document.querySelectorAll('.tabs .tab').forEach(b=>b.classList.toggle('active',b.dataset.t===t));
  document.querySelectorAll('.pip-body .panel').forEach(p=>p.classList.remove('active'));
  document.getElementById('p-'+t).classList.add('active');beep(520,.04);
  if(t==='stat')animSpecial();
  if(t==='term')setTimeout(()=>document.getElementById('termIn').focus(),200);
}
function openRoblox(){beep(700,.1);show('roblox');setTimeout(fitGame,150);}
function closeRoblox(){beep(420,.08);stopGame();show('device');}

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
function buildContacts(){document.getElementById('contacts').innerHTML=friends.map((f,i)=>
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
    if(qs>=6)party();return;}
  const it=quiz[qi];pr.textContent=`שאלה ${qi+1}/${quiz.length}`;
  box.innerHTML=`<div class="qq">${it.q}</div>`+it.o.map((o,k)=>`<button class="opt" onclick="answer(${k})">${o}</button>`).join('');}
function answer(k){const it=quiz[qi],os=document.querySelectorAll('#qBox .opt');
  os.forEach((b,j)=>{b.disabled=true;if(j===it.a)b.classList.add('right');if(j===k&&k!==it.a)b.classList.add('wrong')});
  if(k===it.a){qs++;beep(880,.1)}else beep(160,.18,'sawtooth',.06);qi++;setTimeout(renderQ,850);}

/* ============ TERMINAL ============ */
const termWelcome=`RobCo TERMLINK · VAULT-TMR\nהקלידו <span class="u">עזרה</span> לרשימת פקודות.\n`;
const cmds={"עזרה":`פקודות:\n  <span class="u">טמיר</span> <span class="u">חברים</span> <span class="u">אוכל</span> <span class="u">אפרת</span> <span class="u">חיה</span> <span class="u">משחקים</span> <span class="u">טרומבון</span> <span class="u">רובלוקס</span> <span class="u">נקה</span>`,
 "טמיר":"👦 טמיר ליבהבר, כיתה ו', עוד מעט בן 12. גיימר, נגן טרומבון ואוהב חיות!",
 "חברים":"🧑‍🤝‍🧑 לביא · עומר · איתי · לירן · יהונתן (ועוד!)",
 "אוכל":"🍗 שניצל = מלך. 🍝 פסטה = כן, אבל <span class='w'>בלי רוטב</span>!",
 "אפרת":"💚 אפרת — האחות הגדולה, כמעט 14. הכי תומכת!",
 "חיה":"🐾 לטמיר אין עדיין חיה, אבל הוא ממש רוצה אחת. (רמז ליום הולדת 🎁)",
 "משחקים":"🎮 Fallout 4 ☢️ + רובלוקס 🟦 בפלייסטיישן.",
 "טרומבון":"🎺 פום-פום-פוםם! טמיר מנגן בטרומבון.",
 "רובלוקס":"🟦 פתחו את טאב 'עולם רובלוקס' למעלה ותשחקו!",
 "ביצה":"🥚 איסטר-אג! טמיר הכי אלוף בעולם 🏆"};
function termPrint(t){const o=document.getElementById('termOut');o.innerHTML+=t+"\n";o.scrollTop=o.scrollHeight;}
document.getElementById('termIn').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const v=e.target.value.trim();if(!v)return;
  e.target.value='';termPrint(`<span class="u">TMR:\\&gt;</span> ${v}`);beep(700,.04);const k=v.toLowerCase();
  if(v==='נקה'||k==='clear'){document.getElementById('termOut').innerHTML='';return;}
  termPrint(cmds[v]||cmds[k]||`❌ פקודה לא מוכרת: "${v}". הקלידו <span class="u">עזרה</span>.`);});

/* ============ ROBLOX: clouds + tower ============ */
function makeClouds(){const c=document.getElementById('clouds');for(let i=0;i<6;i++){const d=document.createElement('div');
  d.className='cloud';const w=70+Math.random()*120;d.style.width=w+'px';d.style.height=(w*0.4)+'px';
  d.style.top=(5+Math.random()*40)+'%';d.style.left=(Math.random()*90)+'%';
  d.style.animation=`cfloat ${18+Math.random()*16}s linear ${-Math.random()*20}s infinite`;c.appendChild(d);} }
const cloudKf=document.createElement('style');cloudKf.textContent="@keyframes cfloat{from{transform:translateX(120px)}to{transform:translateX(-130vw)}}";document.head.appendChild(cloudKf);
let towerN=0;const towerCols=[["#e8412b","#a52a1a"],["#1d8bff","#0d5fc0"],["#ffd21e","#c79b00"],["#4caf2f","#2f7a1c"],["#9b3df2","#6a23ad"],["#ff8a1e","#c45f00"]];
function addBlock(){towerN++;document.getElementById('towerH').textContent=towerN;const t=document.getElementById('tower');
  const c=towerCols[towerN%towerCols.length];const b=document.createElement('div');b.className='brick';
  b.style.cssText=`--bc:${c[0]};--bcd:${c[1]};width:${110-Math.min(towerN*2,40)}px;height:30px;`;b.animate?b.animate([{transform:'translateY(-20px)',opacity:0},{transform:'none',opacity:1}],{duration:250}):0;
  t.appendChild(b);beep(500+towerN*20,.05);if(towerN===15){party();}}
function resetTower(){towerN=0;document.getElementById('towerH').textContent=0;document.getElementById('tower').innerHTML='';beep(300,.08);}

/* ============ GAME (Roblox style, clear & big) ============ */
const cv=document.getElementById('gameCv'),g=cv.getContext('2d');
let W=900,H=620,cart,items,score,lives,spawnT,playing=false,raf=null,keys={},shake=0,pops=[];
const GOOD=[{t:"שניצל",e:"🍗",bc:"#e8412b",p:10},{t:"פסטה",e:"🍝",bc:"#ffd21e",p:10},
 {t:"טרומבון",e:"🎺",bc:"#9b3df2",p:15},{t:"שלט",e:"🎮",bc:"#1d8bff",p:15}];
const BAD={t:"רוטב",e:"🍅",bc:"#b30000",p:0};
function fitGame(){const wrap=document.getElementById('gameWrap');const w=wrap.clientWidth||900;W=w;H=Math.max(440,Math.min(Math.round(w*0.72),620));
  cv.width=W;cv.height=H;if(cart)cart.y=H-58;drawBG();if(!playing)drawScene();}
addEventListener('resize',()=>{if(document.getElementById('roblox').classList.contains('active'))fitGame();});
function drawBG(){
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#3aa6ff");sky.addColorStop(1,"#bfe9ff");g.fillStyle=sky;g.fillRect(0,0,W,H);
  // clouds
  g.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<4;i++){const cxp=(i*257+(Date.now()/40))%(W+160)-80,cyp=50+i*46;
    g.beginPath();g.ellipse(cxp,cyp,40,18,0,0,7);g.ellipse(cxp+30,cyp+6,30,15,0,0,7);g.ellipse(cxp-28,cyp+6,26,13,0,0,7);g.fill();}
  // green stud baseplate strip
  g.fillStyle="#4caf2f";g.fillRect(0,H-26,W,26);g.fillStyle="#3a8a24";g.fillRect(0,H-26,W,5);
  g.fillStyle="rgba(255,255,255,.3)";for(let x=18;x<W;x+=42){g.beginPath();g.arc(x,H-14,5,0,7);g.fill();}
}
function drawScene(){ // idle preview with cart
  drawCart(W/2,H-58);
}
function rrect(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function drawCart(x,y){const w=Math.max(90,W*0.16),h=34;
  g.save();g.translate(x,y);
  g.fillStyle="#0d5fc0";rrect(-w/2,-h/2+6,w,h,10);g.fill();      // depth
  g.fillStyle="#1d8bff";rrect(-w/2,-h/2,w,h,10);g.fill();        // top
  g.fillStyle="rgba(255,255,255,.45)";                            // studs
  for(let i=-1;i<=1;i++){g.beginPath();g.arc(i*w*0.28,-h/2+9,6,0,7);g.fill();}
  g.restore();return w;}
function drawTile(it){const s=it.s;g.save();g.translate(it.x,it.y);
  g.fillStyle=shade(it.bc,-30);rrect(-s/2,-s/2+6,s,s,12);g.fill();
  g.fillStyle=it.bc;rrect(-s/2,-s/2,s,s,12);g.fill();
  g.fillStyle="rgba(255,255,255,.4)";g.beginPath();g.arc(-s*0.22,-s*0.22,5,0,7);g.arc(s*0.22,-s*0.22,5,0,7);g.fill();
  g.font=`${Math.round(s*0.42)}px serif`;g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff";g.fillText(it.e,0,-s*0.04);
  g.font=`900 ${Math.round(s*0.2)}px Rubik,Heebo,sans-serif`;g.fillStyle="#fff";g.fillText(it.t,0,s*0.3);
  g.restore();}
function shade(hex,amt){let c=hex.replace('#','');const n=parseInt(c,16);let r=(n>>16)+amt,gg=((n>>8)&255)+amt,b=(n&255)+amt;
  r=Math.max(0,Math.min(255,r));gg=Math.max(0,Math.min(255,gg));b=Math.max(0,Math.min(255,b));return`rgb(${r},${gg},${b})`;}
function startGame(){document.getElementById('gOver').classList.remove('show');fitGame();
  cart={x:W/2,y:H-58,w:120};items=[];score=0;lives=3;spawnT=0;pops=[];playing=true;hud();if(raf)cancelAnimationFrame(raf);loop();}
function stopGame(){playing=false;if(raf)cancelAnimationFrame(raf);}
function hud(){document.getElementById('gScore').textContent=score;document.getElementById('gLives').textContent="❤".repeat(lives)||"💔";}
function spawn(){const bad=Math.random()<0.26;const src=bad?BAD:GOOD[Math.floor(Math.random()*GOOD.length)];
  items.push({x:40+Math.random()*(W-80),y:-40,s:Math.max(46,W*0.075),...src,bad,v:2.6+Math.random()*2.2+score*0.004});}
function loop(){if(!playing)return;
  drawBG();
  let ox=0,oy=0;if(shake>0){ox=(Math.random()-.5)*shake;oy=(Math.random()-.5)*shake;shake*=.85;if(shake<.5)shake=0;}
  g.save();g.translate(ox,oy);
  if(keys.l)cart.x-=9;if(keys.r)cart.x+=9;
  const cw=drawCart(cart.x,cart.y);cart.w=cw;
  cart.x=Math.max(cw/2,Math.min(W-cw/2,cart.x));
  spawnT++;if(spawnT>Math.max(24,56-score*0.06)){spawnT=0;spawn();}
  for(let i=items.length-1;i>=0;i--){const it=items[i];it.y+=it.v;drawTile(it);
    if(it.y>cart.y-30&&it.y<cart.y+30&&Math.abs(it.x-cart.x)<cw/2+it.s/2-6){
      if(it.bad){lives--;beep(140,.2,'sawtooth',.06);shake=16;pop(it.x,it.y,"-1 ❤","#ff5a5a");if(lives<=0){g.restore();return over();}}
      else{score+=it.p;beep(900,.05);pop(it.x,it.y,"+"+it.p,"#fff");}
      items.splice(i,1);hud();continue;}
    if(it.y>H+40)items.splice(i,1);}
  for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.y-=1.2;p.life--;g.globalAlpha=Math.max(0,p.life/40);
    g.font="900 22px Rubik,Heebo,sans-serif";g.fillStyle=p.c;g.textAlign="center";g.fillText(p.txt,p.x,p.y);g.globalAlpha=1;
    if(p.life<=0)pops.splice(i,1);}
  g.restore();
  raf=requestAnimationFrame(loop);}
function pop(x,y,txt,c){pops.push({x,y,txt,c,life:40});}
function over(){playing=false;if(raf)cancelAnimationFrame(raf);const ov=document.getElementById('gOver');ov.classList.add('show');
  document.getElementById('gOverTtl').textContent="המשחק נגמר!";
  let m=score>=200?"🏆 שיא אלוף! טמיר גאה בך":score>=100?"🎮 מעולה!":"💪 כל הכבוד, נסה שוב!";
  document.getElementById('gOverTxt').innerHTML=`הניקוד שלך: <b style="color:#ffd21e;font-size:26px">${score}</b><br>${m}`;
  ov.querySelector('.pip-btn').textContent="▶ שחק שוב";if(score>=200)party();}
function ptr(e){if(!playing)return;const r=cv.getBoundingClientRect();const x=(e.touches?e.touches[0].clientX:e.clientX)-r.left;cart.x=x*(W/r.width);}
cv.addEventListener('mousemove',ptr);
cv.addEventListener('touchmove',e=>{ptr(e);e.preventDefault()},{passive:false});
cv.addEventListener('touchstart',e=>{ptr(e);e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')keys.l=1;if(e.key==='ArrowRight')keys.r=1;});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft')keys.l=0;if(e.key==='ArrowRight')keys.r=0;});
