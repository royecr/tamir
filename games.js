/* ===================================================================
   ARCADE ENGINE + MINI-GAMES  (Roblox + Fallout)
   Exposes: window.Arcade, window.renderArcades
   Self-contained IIFE — no globals leak except the two above.
=================================================================== */
(function(){
const $=id=>document.getElementById(id);
function snd(f,d,t,v){try{if(window.beep)window.beep(f,d,t,v);}catch(e){}}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
const rand=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rand(a,b+1));

/* ---------------- ENGINE ---------------- */
const A={
 cv:null,ctx:null,raf:0,running:false,paused:false,cur:null,world:'rbx',s:{},keys:{},last:0,W:0,H:0,
 init(){
   this.cv=$('gvCanvas');this.ctx=this.cv.getContext('2d');
   const pe=(e)=>{if(!this.cur)return;const r=this.cv.getBoundingClientRect();
     const cxRaw=e.touches?e.touches[0].clientX:e.clientX,cyRaw=e.touches?e.touches[0].clientY:e.clientY;
     const x=(cxRaw-r.left)*(this.cv.width/r.width),y=(cyRaw-r.top)*(this.cv.height/r.height);
     this.px=x;this.py=y;
     if(this.cur.pointer&&this.running&&!this.paused)this.cur.pointer(this,x,y,e.type);};
   this.cv.addEventListener('mousemove',pe);
   this.cv.addEventListener('mousedown',pe);
   this.cv.addEventListener('touchmove',e=>{pe(e);e.preventDefault();},{passive:false});
   this.cv.addEventListener('touchstart',e=>{pe(e);e.preventDefault();},{passive:false});
   addEventListener('keydown',e=>{this.keys[e.key]=1;if(this.cur&&this.cur.key&&this.running&&!this.paused)this.cur.key(this,e.key);});
   addEventListener('keyup',e=>{this.keys[e.key]=0;});
   addEventListener('resize',()=>{if($('gameView').classList.contains('show'))this.fit();});
 },
 fit(){const st=$('gvStage');const w=st.clientWidth||640;let h=Math.round(w*0.66);const maxh=(innerHeight*0.62);if(h>maxh)h=maxh;h=Math.max(360,h);
   this.cv.width=w;this.cv.height=h;this.W=w;this.H=h;if(this.cur&&this.cur.resized)this.cur.resized(this);},
 launch(world,id){
   this.stop();this.world=world;this.cur=GAMES[id];
   const gv=$('gameView');gv.classList.remove('w-rbx','w-fo');gv.classList.add('show','w-'+world);
   $('gvTitle').textContent=this.cur.emoji+' '+this.cur.title;
   $('gvHint').textContent=this.cur.hint||'';
   const dom=$('gvDom');dom.innerHTML='';dom.style.display=this.cur.dom?'block':'none';
   this.cv.style.display=this.cur.dom?'none':'block';
   this.fit();
   this.setBtns(false);
   this.showMsg(this.cur.intro||'מוכנים?','▶ התחל',()=>this.run());
 },
 run(){
   this.hideMsg();this.s={};this.running=true;this.paused=false;this.setBtns(true);
   $('gvPause').textContent='⏸ השהה';
   if(this.cur.init)this.cur.init(this);
   if(this.cur.dom)return; // DOM games manage themselves
   cancelAnimationFrame(this.raf);this.last=performance.now();this._loop();
 },
 _loop(){
   if(!this.running)return;
   const now=performance.now();let dt=now-this.last;this.last=now;if(dt>50)dt=50;
   if(!this.paused){if(this.cur.update)this.cur.update(this,dt);if(this.cur.draw)this.cur.draw(this);}
   else this.drawPaused();
   this.raf=requestAnimationFrame(()=>this._loop());
 },
 drawPaused(){const g=this.ctx;g.save();g.fillStyle="rgba(0,0,0,.55)";g.fillRect(0,0,this.W,this.H);
   g.fillStyle="#fff";g.font="900 30px Rubik,Heebo,sans-serif";g.textAlign="center";g.textBaseline="middle";
   g.fillText("⏸ מושהה",this.W/2,this.H/2);g.restore();},
 pauseBtn(){if(!this.running||this.cur.dom)return;this.paused=!this.paused;$('gvPause').textContent=this.paused?'▶ המשך':'⏸ השהה';snd(400,.05);},
 endBtn(){if(!this.cur)return;snd(300,.1);if(this.cur.onEnd)this.cur.onEnd(this);this.finish(this.cur.endMsg?this.cur.endMsg(this):'נגמר!');},
 finish(html,again){again=again!==false;this.running=false;this.paused=false;cancelAnimationFrame(this.raf);this.setBtns(false);
   this.showMsg(html,again?'▶ שחק שוב':'',again?()=>this.run():null);},
 win(html){snd(880,.12);setTimeout(()=>snd(1100,.14),120);if(window.party)window.party();this.finish('🏆 '+html);},
 lose(html){snd(150,.2,'sawtooth',.06);this.finish('💀 '+html);},
 back(){this.stop();const gv=$('gameView');gv.classList.remove('show','w-rbx','w-fo');},
 stop(){this.running=false;this.paused=false;cancelAnimationFrame(this.raf);if(this.cur&&this.cur.cleanup)this.cur.cleanup(this);this.hideMsg();this.cur=null;$('gvDom').innerHTML='';},
 setBtns(p){$('gvStart').style.display=p?'none':'';$('gvPause').style.display=p&&!(this.cur&&this.cur.dom)?'':'none';$('gvEnd').style.display=p?'':'none';},
 showMsg(html,btn,cb){const m=$('gvMsg');m.innerHTML=`<div class="gv-msgbox"><div>${html}</div>`+(btn?`<button class="gv-go">${btn}</button>`:'')+`</div>`;m.classList.add('show');if(btn&&cb)m.querySelector('.gv-go').onclick=cb;},
 hideMsg(){$('gvMsg').classList.remove('show');},
 // shared canvas helpers for games:
 hud(txt,right){const g=this.ctx;g.save();g.font="900 20px Rubik,Heebo,sans-serif";g.textBaseline="top";
   g.fillStyle="rgba(0,0,0,.35)";g.fillRect(0,0,this.W,34);g.fillStyle="#fff";g.textAlign="right";g.fillText(txt,this.W-12,8);
   if(right){g.textAlign="left";g.fillText(right,12,8);}g.restore();},
};
window.Arcade=A;

/* ---------------- helper: simple bg ---------------- */
function skyBG(a){const g=a.ctx,W=a.W,H=a.H;const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'#3aa6ff');s.addColorStop(1,'#bfe9ff');g.fillStyle=s;g.fillRect(0,0,W,H);
  g.fillStyle="#4caf2f";g.fillRect(0,H-22,W,22);g.fillStyle="rgba(255,255,255,.3)";for(let x=16;x<W;x+=40){g.beginPath();g.arc(x,H-11,4,0,7);g.fill();}}
function darkBG(a,c){const g=a.ctx;g.fillStyle=c||'#06140c';g.fillRect(0,0,a.W,a.H);}

/* =================================================================
   ROBLOX GAMES
================================================================= */
const GOOD=[['שניצל','#e8412b',10],['פסטה','#ffd21e',10],['טרומבון','#9b3df2',15],['שלט','#1d8bff',15]];
const GAMES={

/* 1) CATCH FOOD */
catch:{world:'rbx',title:'תפוס את האוכל',emoji:'🍗',hint:'גררו / חיצים ←→ · תפסו אוכל, היזהרו מהרוטב האדום',
 intro:'תפסו שניצל, פסטה, טרומבון ושלט.<br>רוטב אדום 🍅 = מורידים לב! (3 לבבות)',
 init(a){a.s={cart:a.W/2,items:[],score:0,lives:3,t:0};},
 pointer(a,x){a.s.cart=x;},
 key(a,k){if(k==='ArrowLeft')a.s.cart-=28;if(k==='ArrowRight')a.s.cart+=28;},
 update(a,dt){const s=a.s;if(a.keys.ArrowLeft)s.cart-=7;if(a.keys.ArrowRight)s.cart+=7;
  s.cart=Math.max(40,Math.min(a.W-40,s.cart));
  s.t++;if(s.t>Math.max(20,52-s.score*0.05)){s.t=0;const bad=Math.random()<0.26;const it=bad?['רוטב','#c0241a',0]:GOOD[ri(0,3)];
    s.items.push({x:rand(36,a.W-36),y:-30,bad,n:it[0],c:it[1],p:it[2],v:rand(3,5)+s.score*0.005});}
  for(let i=s.items.length-1;i>=0;i--){const it=s.items[i];it.y+=it.v;
    if(it.y>a.H-66&&Math.abs(it.x-s.cart)<54){if(it.bad){s.lives--;snd(140,.2,'sawtooth',.06);if(s.lives<=0){return a.lose('הניקוד שלך: '+s.score);}}else{s.score+=it.p;snd(900,.05);}s.items.splice(i,1);}
    else if(it.y>a.H+30)s.items.splice(i,1);}},
 draw(a){const g=a.ctx,s=a.s;skyBG(a);
  for(const it of s.items){g.save();g.translate(it.x,it.y);g.fillStyle=it.c;rr(g,-26,-26,52,52,10);g.fill();
    g.fillStyle="#fff";g.font="900 13px Rubik,Heebo,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(it.n,0,0);g.restore();}
  g.save();g.translate(s.cart,a.H-52);g.fillStyle="#0d5fc0";rr(g,-46,-12,92,30,9);g.fill();g.fillStyle="#1d8bff";rr(g,-46,-16,92,30,9);g.fill();g.restore();
  a.hud('⭐ '+s.score,'❤'.repeat(s.lives));},
 endMsg(a){return 'הניקוד שלך: '+a.s.score;}
},

/* 2) STACK TOWER (reworked build-tower) */
tower:{world:'rbx',title:'מגדל הבלוקים',emoji:'🧱',hint:'לחצו / רווח כדי להניח בלוק בדיוק מעל הקודם',
 intro:'בלוק נע מצד לצד. לחצו בדיוק כשהוא מעל המגדל!<br>חיתוך אם לא מדויק · החטאה = סוף · יעד: <b>12 קומות</b>',
 init(a){a.s={stack:[{x:a.W/2-70,w:140}],blk:{x:0,w:140,dir:1,sp:3.2},h:0,goal:12};},
 pointer(a,x,y,t){if(t==='mousedown'||t==='touchstart')this.drop(a);},
 key(a,k){if(k===' '||k==='ArrowDown')this.drop(a);},
 drop(a){const s=a.s,top=s.stack[s.stack.length-1],b=s.blk;
  const l=Math.max(top.x,b.x),r=Math.min(top.x+top.w,b.x+b.w),ov=r-l;
  if(ov<=4){snd(150,.25,'sawtooth',.06);return a.lose('הגעת ל-'+s.h+' קומות!');}
  s.stack.push({x:l,w:ov});s.h++;snd(500+s.h*30,.05);
  if(s.h>=s.goal)return a.win('בנית מגדל בן '+s.h+' קומות! 🏗️');
  s.blk={x:0,w:ov,dir:1,sp:3.2+s.h*0.25};},
 update(a){const s=a.s,b=s.blk;b.x+=b.dir*b.sp;if(b.x<0){b.x=0;b.dir=1;}if(b.x+b.w>a.W){b.x=a.W-b.w;b.dir=-1;}},
 draw(a){const g=a.ctx,s=a.s;skyBG(a);const bh=26,baseY=a.H-30;const cols=['#e8412b','#1d8bff','#ffd21e','#4caf2f','#9b3df2','#ff8a1e'];
  const view=Math.min(s.stack.length,Math.floor((a.H-80)/bh));
  for(let i=0;i<s.stack.length;i++){const bk=s.stack[i];const y=baseY-(i+1)*bh;if(y<30)continue;g.fillStyle=cols[i%6];rr(g,bk.x,y,bk.w,bh-3,5);g.fill();
    g.fillStyle="rgba(255,255,255,.35)";g.beginPath();g.arc(bk.x+12,y+9,4,0,7);g.arc(bk.x+bk.w-12,y+9,4,0,7);g.fill();}
  const by=baseY-(s.stack.length+1)*bh;const yy=Math.max(36,by);g.fillStyle="#ff2d95";rr(g,s.blk.x,yy,s.blk.w,bh-3,5);g.fill();
  a.hud('🏗️ '+s.h+'/'+s.goal+' קומות');},
 endMsg(a){return 'בנית '+a.s.h+' קומות';}
},

/* 3) OBBY RUNNER */
obby:{world:'rbx',title:'אובי ראנר',emoji:'🏃',hint:'לחצו / רווח / חץ-למעלה כדי לקפוץ מעל מכשולים',
 intro:'רוצו וקפצו מעל המכשולים האדומים.<br>הגיעו ל-<b>100%</b> בלי להתנגש!',
 init(a){a.s={px:70,py:0,vy:0,ground:0,obs:[],t:0,dist:0,goal:1600,jump:false};},
 jump(a){const s=a.s;if(s.py>=-1){s.vy=-13;snd(700,.05);}},
 pointer(a,x,y,t){if(t==='mousedown'||t==='touchstart')this.jump(a);},
 key(a,k){if(k===' '||k==='ArrowUp')this.jump(a);},
 update(a,dt){const s=a.s;const gy=a.H-40;s.vy+=0.7;s.py+=s.vy;if(s.py>0){s.py=0;s.vy=0;}
  s.dist+=4;s.t++;if(s.t>ri(40,80)){s.t=0;s.obs.push({x:a.W+20,w:ri(16,30),h:ri(24,46)});}
  for(let i=s.obs.length-1;i>=0;i--){const o=s.obs[i];o.x-=4;
   const pxs=s.px,py=gy+s.py;
   if(o.x<pxs+18&&o.x+o.w>pxs-18&&py> gy-o.h-4){return a.lose('הגעת ל-'+Math.floor(s.dist/s.goal*100)+'%');}
   if(o.x+o.w<0)s.obs.splice(i,1);}
  if(s.dist>=s.goal)return a.win('סיימת את האובי! 🏁');},
 draw(a){const g=a.ctx,s=a.s;skyBG(a);const gy=a.H-40;
  for(const o of s.obs){g.fillStyle="#e8412b";rr(g,o.x,gy-o.h,o.w,o.h,4);g.fill();}
  g.save();g.translate(s.px,gy+s.py);g.fillStyle="#ffd21e";rr(g,-16,-44,32,28,6);g.fill();g.fillStyle="#1d8bff";rr(g,-14,-16,28,16,4);g.fill();
  g.fillStyle="#222";g.fillRect(-9,-34,6,7);g.fillRect(3,-34,6,7);g.restore();
  a.hud('🏁 '+Math.floor(s.dist/s.goal*100)+'%');},
 endMsg(a){return Math.floor(a.s.dist/a.s.goal*100)+'% מהמסלול';}
},

/* 4) FLOOR IS LAVA */
lava:{world:'rbx',title:'הרצפה לבה',emoji:'🌋',hint:'גררו את הדמות והימנעו מהריבועים האדומים',
 intro:'הזיזו את הדמות והימנעו מהלבה האדומה.<br>שִׂרדו <b>30 שניות</b>!',
 init(a){a.s={x:a.W/2,y:a.H/2,patches:[],t:0,time:30000};},
 pointer(a,x,y){a.s.x=x;a.s.y=y;},
 update(a,dt){const s=a.s;s.time-=dt;if(s.time<=0)return a.win('שׂרדת 30 שניות!');
  s.t++;if(s.t>Math.max(18,40-(30000-s.time)/1000)){s.t=0;s.patches.push({x:rand(40,a.W-40),y:rand(50,a.H-40),r:rand(34,54),warn:60,life:130});}
  for(let i=s.patches.length-1;i>=0;i--){const p=s.patches[i];if(p.warn>0)p.warn--;else p.life--;
   if(p.warn<=0&&p.life>0){if(Math.hypot(p.x-s.x,p.y-s.y)<p.r+12)return a.lose('נגעת בלבה!');}
   if(p.life<=0)s.patches.splice(i,1);}},
 draw(a){const g=a.ctx,s=a.s;darkBG(a,'#2a1208');
  for(const p of s.patches){if(p.warn>0){g.strokeStyle="rgba(255,180,0,.9)";g.lineWidth=4;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.stroke();}
   else{g.fillStyle="#ff4419";g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();g.fillStyle="#ffb000";g.beginPath();g.arc(p.x,p.y,p.r*0.6,0,7);g.fill();}}
  g.fillStyle="#ffd21e";g.beginPath();g.arc(s.x,s.y-6,13,0,7);g.fill();g.fillStyle="#1d8bff";rr(g,s.x-12,s.y+4,24,16,4);g.fill();
  a.hud('⏱ '+Math.ceil(s.time/1000)+'s');},
 endMsg(a){return 'שׂרדת '+Math.ceil((30000-a.s.time)/1000)+' שניות';}
},

/* 5) WHACK-A-NOOB */
whack:{world:'rbx',title:'הקש את הנוב',emoji:'🔨',hint:'הקישו על הראשים הצהובים שקופצים — מהר!',
 intro:'ראשי נוב קופצים מהחורים.<br>הקישו עליהם תוך <b>30 שניות</b> — כמה שיותר!',
 init(a){a.s={score:0,time:30000,cells:[],active:-1,at:0,cd:0};
  const cols=3,rows=3,m=20,cw=(a.W-m*2)/cols,ch=(a.H-50-m*2)/rows;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)a.s.cells.push({x:m+c*cw+cw/2,y:50+m+r*ch+ch/2});},
 pointer(a,x,y,t){if(t!=='mousedown'&&t!=='touchstart')return;const s=a.s;if(s.active<0)return;const c=s.cells[s.active];
  if(Math.hypot(c.x-x,c.y-y)<34){s.score++;snd(950,.05);s.active=-1;s.cd=ri(8,20);}else snd(200,.08);},
 update(a,dt){const s=a.s;s.time-=dt;if(s.time<=0)return a.win('פגעת ב-'+s.score+' נובים!');
  if(s.active<0){if(s.cd>0){s.cd--;}else{s.active=ri(0,s.cells.length-1);s.at=Math.max(450,900-(30000-s.time)/40);}}
  else{s.at-=dt;if(s.at<=0){s.active=-1;s.cd=ri(6,16);}}},
 draw(a){const g=a.ctx,s=a.s;darkBG(a,'#0a3a18');
  for(let i=0;i<s.cells.length;i++){const c=s.cells[i];g.fillStyle="#063a18";g.beginPath();g.ellipse(c.x,c.y+18,34,12,0,0,7);g.fill();
   g.fillStyle="#04220e";g.beginPath();g.ellipse(c.x,c.y+18,30,9,0,0,7);g.fill();
   if(i===s.active){g.fillStyle="#ffd21e";rr(g,c.x-22,c.y-20,44,38,8);g.fill();g.fillStyle="#222";g.fillRect(c.x-11,c.y-8,7,8);g.fillRect(c.x+4,c.y-8,7,8);g.fillStyle="#222";rr(g,c.x-9,c.y+6,18,5,2);g.fill();}}
  a.hud('🔨 '+s.score,'⏱ '+Math.ceil(s.time/1000)+'s');},
 endMsg(a){return 'פגעת ב-'+a.s.score+' נובים';}
},

/* 6) COIN RUSH */
coins:{world:'rbx',title:'מרוץ מטבעות',emoji:'🪙',hint:'גררו לאסוף מטבעות — היזהרו מהפצצות!',
 intro:'אספו כמה שיותר מטבעות תוך <b>30 שניות</b>.<br>פצצה 💣 = סוף המשחק!',
 init(a){a.s={x:a.W/2,y:a.H/2,things:[],t:0,score:0,time:30000};},
 pointer(a,x,y){a.s.x=x;a.s.y=y;},
 update(a,dt){const s=a.s;s.time-=dt;if(s.time<=0)return a.win('אספת '+s.score+' מטבעות!');
  s.t++;if(s.t>16){s.t=0;const bomb=Math.random()<0.22;s.things.push({x:rand(30,a.W-30),y:-20,bomb,v:rand(2.5,4.5)});}
  for(let i=s.things.length-1;i>=0;i--){const o=s.things[i];o.y+=o.v;
   if(Math.hypot(o.x-s.x,o.y-s.y)<26){if(o.bomb)return a.lose('אספת '+s.score+' מטבעות');s.score++;snd(1000,.04);s.things.splice(i,1);continue;}
   if(o.y>a.H+20)s.things.splice(i,1);}},
 draw(a){const g=a.ctx,s=a.s;skyBG(a);
  for(const o of s.things){if(o.bomb){g.fillStyle="#222";g.beginPath();g.arc(o.x,o.y,15,0,7);g.fill();g.strokeStyle="#ff8a1e";g.lineWidth=3;g.beginPath();g.moveTo(o.x,o.y-15);g.lineTo(o.x+6,o.y-24);g.stroke();}
   else{g.fillStyle="#ffd21e";g.beginPath();g.arc(o.x,o.y,14,0,7);g.fill();g.strokeStyle="#c79b00";g.lineWidth=3;g.stroke();}}
  g.fillStyle="#ffd21e";g.beginPath();g.arc(s.x,s.y-6,13,0,7);g.fill();g.fillStyle="#e8412b";rr(g,s.x-12,s.y+4,24,16,4);g.fill();
  a.hud('🪙 '+s.score,'⏱ '+Math.ceil(s.time/1000)+'s');},
 endMsg(a){return 'אספת '+a.s.score+' מטבעות';}
},

/* 7) MEMORY / SIMON */
memory:{world:'rbx',title:'זיכרון צבעים',emoji:'🧠',hint:'צפו ברצף ואז חזרו עליו בלחיצות',
 intro:'צפו ברצף הצבעים, ואז לחצו עליהם באותו סדר.<br>הגיעו לרצף באורך <b>8</b>!',
 init(a){a.s={seq:[],step:0,phase:'show',flash:-1,ft:0,idx:0,goal:8};this.next(a);},
 pads(a){const W=a.W,H=a.H,m=14,bw=(W-m*3)/2,bh=(H-50-m*3)/2;
  return [{x:m,y:50+m,w:bw,h:bh,c:'#e8412b'},{x:m*2+bw,y:50+m,w:bw,h:bh,c:'#4caf2f'},
          {x:m,y:50+m*2+bh,w:bw,h:bh,c:'#1d8bff'},{x:m*2+bw,y:50+m*2+bh,w:bw,h:bh,c:'#ffd21e'}];},
 next(a){const s=a.s;s.seq.push(ri(0,3));s.phase='show';s.idx=0;s.flash=-1;s.ft=30;},
 pointer(a,x,y,t){if(t!=='mousedown'&&t!=='touchstart')return;const s=a.s;if(s.phase!=='input')return;
  const ps=this.pads(a);for(let i=0;i<4;i++){const p=ps[i];if(x>p.x&&x<p.x+p.w&&y>p.y&&y<p.y+p.h){
   s.flash=i;s.ft=14;snd(400+i*180,.12);
   if(i===s.seq[s.idx]){s.idx++;if(s.idx>=s.seq.length){if(s.seq.length>=s.goal)return a.win('זיכרון מושלם! רצף 8 🧠');s.phase='wait';s.ft=30;}}
   else return a.lose('הגעת לרצף באורך '+(s.seq.length-1));return;}}},
 update(a,dt){const s=a.s;s.ft--;
  if(s.phase==='show'){if(s.ft<=0){if(s.idx<s.seq.length){s.flash=s.seq[s.idx];snd(400+s.flash*180,.16);s.idx++;s.ft=26;}
    else{s.flash=-1;s.phase='input';s.idx=0;}}else if(s.flash>=0&&s.ft<13)s.flash=-1;}
  else if(s.phase==='wait'){if(s.ft<=0)this.next(a);}
  else if(s.phase==='input'){if(s.ft<=0)s.flash=-1;}},
 draw(a){const g=a.ctx,s=a.s;darkBG(a,'#0b1020');const ps=this.pads(a);
  for(let i=0;i<4;i++){const p=ps[i];g.globalAlpha=s.flash===i?1:.4;g.fillStyle=p.c;rr(g,p.x,p.y,p.w,p.h,12);g.fill();g.globalAlpha=1;}
  a.hud('🧠 רצף '+s.seq.length+'/'+s.goal, s.phase==='input'?'תורך!':'צפו...');},
 endMsg(a){return 'רצף באורך '+a.s.seq.length;}
},

/* =================================================================
   FALLOUT GAMES
================================================================= */

/* 8) TERMINAL HACK (DOM) */
hack:{world:'fo',title:'פריצת טרמינל',emoji:'💻',dom:true,hint:'בחרו מילה — תקבלו כמה אותיות נכונות במקום. 4 ניסיונות.',
 intro:'נחשו את הסיסמה מתוך הרשימה.<br>כל ניסיון מראה כמה אותיות נכונות במקום הנכון. <b>4 ניסיונות</b>.',
 init(a){const words=['SHADOW','SILVER','SIGNAL','SUNSET','SADDLE','SODIUM','SCHOOL','SECOND','SPONGE','SPEEDY','SLEEPY','SNEEZE'];
  const pick=[];const pool=words.slice();while(pick.length<7&&pool.length)pick.push(pool.splice(ri(0,pool.length-1),1)[0]);
  const ans=pick[ri(0,pick.length-1)];a.s={ans,tries:4};
  const dom=$('gvDom');dom.innerHTML=`<div class="fo-term"><div class="fo-tt">ROBCO TERMLINK · נסיונות: <b id="hkTry">4</b></div><div id="hkList" class="fo-list"></div><div id="hkLog" class="fo-log">> בחרו מילה...</div></div>`;
  const list=$('hkList');pick.forEach(w=>{const b=document.createElement('button');b.className='fo-word';b.textContent=w;b.onclick=()=>this.guess(a,w,b);list.appendChild(b);});},
 guess(a,w,btn){const s=a.s;if(!a.running)return;if(btn.disabled)return;
  if(w===s.ans){btn.classList.add('ok');snd(900,.14);return a.win('הסיסמה: '+s.ans+' — נכנסת!');}
  let m=0;for(let i=0;i<w.length;i++)if(w[i]===s.ans[i])m++;
  btn.disabled=true;btn.classList.add('no');s.tries--;$('hkTry').textContent=s.tries;snd(200,.1,'sawtooth',.05);
  $('hkLog').innerHTML=`> ${w} → ${m}/${w.length} נכונות`;
  if(s.tries<=0)return a.lose('הסיסמה הייתה: '+s.ans);},
 endMsg(a){return 'הסיסמה: '+a.s.ans;}
},

/* 9) LOCKPICK */
lock:{world:'fo',title:'פריצת מנעול',emoji:'🔓',hint:'הזיזו עכבר לזווית, החזיקו לחיצה כדי לסובב. רחוק מהנקודה = הסיכה נשברת!',
 intro:'מצאו את הזווית הנכונה.<br>החזיקו לחיצה כדי לסובב. רחוק מדי = שבירת סיכה. <b>3 סיכות</b>.',
 init(a){a.s={sweet:rand(20,160),ang:90,prog:0,stress:0,pins:3,down:false};},
 pointer(a,x,y,t){const s=a.s;s.ang=Math.max(10,Math.min(170,(x/a.W)*180));if(t==='mousedown'||t==='touchstart')s.down=true;},
 update(a,dt){const s=a.s;const close=Math.abs(s.ang-s.sweet);
  const md=a.keys[' ']||s.down|| (a.px!==undefined&&a.mouseDown);
  // use mousedown state via key Space OR pointer down flag tracked below
  if(s.holding){if(close<9){s.prog+=0.9;s.stress=0;if(s.prog>=100)return a.win('המנעול נפתח! 🔓');}
   else{s.stress+=0.8+close*0.02;if(s.stress>40){s.pins--;snd(160,.2,'sawtooth',.06);s.stress=0;s.prog=Math.max(0,s.prog-20);if(s.pins<=0)return a.lose('כל הסיכות נשברו');}}}
  },
 key(a,k){if(k==='ArrowLeft')a.s.ang=Math.max(10,a.s.ang-6);if(k==='ArrowRight')a.s.ang=Math.min(170,a.s.ang+6);},
 draw(a){const g=a.ctx,s=a.s;darkBG(a,'#0c0f08');const cx=a.W/2,cy=a.H/2+20,R=Math.min(a.W,a.H)*0.28;
  g.strokeStyle="#3a4232";g.lineWidth=14;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();
  g.fillStyle="#11140d";g.beginPath();g.arc(cx,cy,R-18,0,7);g.fill();
  // bobby pin
  const rad=(s.ang-90)*Math.PI/180;g.save();g.translate(cx,cy);g.rotate(rad);
  g.strokeStyle="#cfcfcf";g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(0,-R-26);g.stroke();g.restore();
  // progress
  g.fillStyle="#1c8f48";g.fillRect(20,a.H-26,(a.W-40)*s.prog/100,12);g.strokeStyle="#3dff7e";g.strokeRect(20,a.H-26,a.W-40,12);
  a.hud('🔓 '+Math.floor(s.prog)+'%','סיכות: '+'▮'.repeat(s.pins));
  // hint of stress
  if(s.holding){g.fillStyle="rgba(255,80,40,"+Math.min(.5,s.stress/60)+")";g.fillRect(0,0,a.W,a.H);} },
 // track hold via pointer down/up + space
 cleanup(){},
},

/* 10) V.A.T.S. */
vats:{world:'fo',title:'V.A.T.S.',emoji:'🎯',hint:'לחצו על האויבים שמופיעים. AP מתחדש. 45 שניות.',
 intro:'ירו במפלצות שמופיעות — לחצו עליהן.<br>כל ירייה עולה AP (מתחדש). צברו ניקוד תוך <b>45 שניות</b>.',
 init(a){a.s={en:[],t:0,score:0,ap:100,time:45000,miss:0};},
 pointer(a,x,y,t){if(t!=='mousedown'&&t!=='touchstart')return;const s=a.s;if(s.ap<25){snd(150,.08);return;}
  for(let i=s.en.length-1;i>=0;i--){const e=s.en[i];if(Math.hypot(e.x-x,e.y-y)<e.r+6){s.en.splice(i,1);s.score+=10;s.ap-=25;snd(880,.07);return;}}
  s.ap-=10;snd(200,.06);},
 update(a,dt){const s=a.s;s.time-=dt;s.ap=Math.min(100,s.ap+dt*0.02);if(s.time<=0)return a.win('ניקוד: '+s.score);
  s.t++;if(s.t>ri(35,70)){s.t=0;s.en.push({x:rand(40,a.W-40),y:rand(50,a.H-40),r:ri(16,24),life:ri(120,200)});}
  for(let i=s.en.length-1;i>=0;i--){const e=s.en[i];e.life--;if(e.life<=0){s.en.splice(i,1);}}},
 draw(a){const g=a.ctx,s=a.s;darkBG(a,'#0a1408');
  for(const e of s.en){g.fillStyle="#7a3";g.beginPath();g.arc(e.x,e.y,e.r,0,7);g.fill();g.fillStyle="#042";g.beginPath();g.arc(e.x-e.r*0.3,e.y-e.r*0.2,3,0,7);g.arc(e.x+e.r*0.3,e.y-e.r*0.2,3,0,7);g.fill();
   g.strokeStyle="rgba(61,255,126,.6)";g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,e.r+6,0,7);g.stroke();}
  g.fillStyle="#1c8f48";g.fillRect(20,a.H-24,(a.W-40)*s.ap/100,10);g.strokeStyle="#3dff7e";g.strokeRect(20,a.H-24,a.W-40,10);
  a.hud('🎯 '+s.score,'⏱ '+Math.ceil(s.time/1000)+'s · AP '+Math.floor(s.ap));},
 endMsg(a){return 'ניקוד: '+a.s.score;}
},

/* 11) DEFEND THE VAULT */
defend:{world:'fo',title:'הגנה על הוולט',emoji:'☢️',hint:'לחצו על האויבים היורדים לפני שיגיעו לדלת!',
 intro:'אויבים יורדים לעבר דלת הוולט.<br>לחצו עליהם לפני שיגיעו. אם 5 יגיעו — הפסדתם. שִׂרדו <b>45 שניות</b>!',
 init(a){a.s={en:[],t:0,score:0,leak:0,time:45000};},
 pointer(a,x,y,t){if(t!=='mousedown'&&t!=='touchstart')return;const s=a.s;for(let i=s.en.length-1;i>=0;i--){const e=s.en[i];if(Math.hypot(e.x-x,e.y-y)<e.r+8){s.en.splice(i,1);s.score+=5;snd(820,.06);return;}}},
 update(a,dt){const s=a.s;s.time-=dt;if(s.time<=0)return a.win('הגנת על הוולט! ניקוד: '+s.score);
  s.t++;if(s.t>Math.max(28,60-(45000-s.time)/1000)){s.t=0;s.en.push({x:rand(30,a.W-30),y:40,r:14,v:rand(0.5,1.1)});}
  for(let i=s.en.length-1;i>=0;i--){const e=s.en[i];e.y+=e.v;if(e.y>a.H-30){s.en.splice(i,1);s.leak++;snd(160,.18,'sawtooth',.06);if(s.leak>=5)return a.lose('הוולט נפרץ! ניקוד: '+s.score);}}},
 draw(a){const g=a.ctx,s=a.s;darkBG(a,'#0a1408');
  g.fillStyle="#2c3226";g.fillRect(0,a.H-24,a.W,24);g.fillStyle="#3dff7e";g.font="900 14px Heebo";g.textAlign="center";g.textBaseline="middle";g.fillText("🚪 דלת הוולט",a.W/2,a.H-12);
  for(const e of s.en){g.fillStyle="#c0392b";g.beginPath();g.arc(e.x,e.y,e.r,0,7);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(e.x-4,e.y-3,2.5,0,7);g.arc(e.x+4,e.y-3,2.5,0,7);g.fill();}
  a.hud('☢️ '+s.score,'⏱ '+Math.ceil(s.time/1000)+'s · נפרצו '+s.leak+'/5');},
 endMsg(a){return 'ניקוד: '+a.s.score;}
}
};

/* lockpick needs hold tracking via pointer down/up + space */
addEventListener('mousedown',()=>{if(A.cur&&A.cur===GAMES.lock)A.s.holding=true;});
addEventListener('mouseup',()=>{if(A.cur&&A.cur===GAMES.lock)A.s.holding=false;});
addEventListener('touchstart',()=>{if(A.cur&&A.cur===GAMES.lock)A.s.holding=true;},{passive:true});
addEventListener('touchend',()=>{if(A.cur&&A.cur===GAMES.lock)A.s.holding=false;});
addEventListener('keydown',e=>{if(e.key===' '&&A.cur===GAMES.lock)A.s.holding=true;});
addEventListener('keyup',e=>{if(e.key===' '&&A.cur===GAMES.lock)A.s.holding=false;});

/* ---------------- MENUS ---------------- */
function card(world,id){const gdef=GAMES[id];return `<button class="acard ac-${world}" onclick="Arcade.launch('${world}','${id}')">
  <span class="acem">${gdef.emoji}</span><b>${gdef.title}</b></button>`;}
function renderArcades(){
  const rbx=['catch','tower','obby','lava','whack','coins','memory'];
  const fo=['hack','lock','vats','defend'];
  const r=$('rbxArcade');if(r)r.innerHTML=rbx.map(id=>card('rbx',id)).join('');
  const f=$('foArcade');if(f)f.innerHTML=fo.map(id=>card('fo',id)).join('');
}
window.renderArcades=renderArcades;

addEventListener('load',()=>{A.init();renderArcades();});
})();
