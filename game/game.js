'use strict';
/* STARFALL DRIFT — deterministic seeded space exploration. No network, no assets. */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const mm=document.getElementById('minimap'),mx=mm.getContext('2d');
const W=4200,H=3000;
// seeded RNG (mulberry32) — same sector every run
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(4217);
const TYPES=[
 {n:'Ocean World',c:'#38bdf8',c2:'#1d4ed8',loot:'samples',desc:'Warm seas teeming with plankton cities.'},
 {n:'Desert World',c:'#fbbf24',c2:'#b45309',loot:'data',desc:'Glass dunes and a buried signal repeating prime numbers.'},
 {n:'Ice World',c:'#e0f2fe',c2:'#64748b',loot:'fuel',desc:'Cryo-volcanoes venting refined volatiles — free fuel.'},
 {n:'Jungle World',c:'#4ade80',c2:'#166534',loot:'samples',desc:'Canopy 400 m tall. Something in it is singing.'},
 {n:'Volcanic World',c:'#f97316',c2:'#7f1d1d',loot:'data',desc:'Rivers of lava over a machine vault older than the star.'},
 {n:'Crystal World',c:'#c084fc',c2:'#6b21a8',loot:'artifact',desc:'Resonant crystal spires arranged in a perfect spiral.'},
 {n:'Ruined World',c:'#94a3b8',c2:'#334155',loot:'artifact',desc:'Orbital ruins. A lighthouse still blinking SOS in math.'},
 {n:'Garden World',c:'#f9a8d4',c2:'#9d174d',loot:'samples',desc:'Floating pollen islands and impossibly tame wildlife.'}];
const NAMES=['Aurelia','Vesper','Kite','Threnos','Ondine','Brass','Mira Sol','Halcyon','Pyx','Sable','Ionis','Verdance','Cinder','Lumen'];
const planets=NAMES.map((name,i)=>{const t=TYPES[i%TYPES.length];return{name:name+'-'+(101+i*7),type:t,x:250+R()*(W-500),y:250+R()*(H-500),r:26+R()*26,hue:t,scanned:false,landed:false,artifact:t.loot==='artifact'}});
const stars=Array.from({length:650},()=>({x:R()*W,y:R()*H,s:R()*1.8+.3,tw:R()*6.28}));
const nebs=Array.from({length:16},()=>({x:R()*W,y:R()*H,r:220+R()*380,c:['#0ea5e9','#7c3aed','#db2777','#059669'][Math.floor(R()*4)]}));
const ship={x:W/2,y:H/2,vx:0,vy:0,a:-Math.PI/2,trail:[]};
let keys={},mouse={x:480,y:320,down:false},cam={x:ship.x-480,y:ship.y-320};
let fuel=100,hull=100,data=0,samples=0,found=0,artifacts=0,playing=false,over=false,t0=0,elapsed=0,boostDrain=0;
const $=id=>document.getElementById(id);
function log(msg,cls){const li=document.createElement('li');if(cls)li.className=cls;li.textContent=msg;$('log').prepend(li);}
function nearest(){let best=null,bd=1e18;for(const p of planets){const d=(p.x-ship.x)**2+(p.y-ship.y)**2;if(d<bd){bd=d;best=p}}return{p:best,d:Math.sqrt(bd)}}
function scan(){const{p,d}=nearest();if(d>p.r+130||p.scanned)return;p.scanned=true;found++;data+=15;
 log(`🔭 Scanned ${p.name} (${p.type.n}) — ${p.type.desc}`);$('target').innerHTML=`<b style="color:#7dd3fc">${p.name}</b><br>${p.type.n}<br>${p.type.desc}<br>Press <b>F</b> close in to land & collect.`;checkWin();}
function land(){const{p,d}=nearest();if(d>p.r+70||p.landed||!p.scanned)return;p.landed=true;
 if(p.type.loot==='fuel'){fuel=Math.min(120,fuel+35);log(`⛽ ${p.name}: siphoned cryo-volatiles. Fuel +35.`)}
 else if(p.type.loot==='samples'){samples+=3;log(`⬢ ${p.name}: collected 3 biological/mineral samples.`)}
 else if(p.type.loot==='artifact'){artifacts++;data+=30;log(`★ ARTIFACT recovered on ${p.name}! (${artifacts}/3) Data +30.`,'gold')}
 else{data+=25;log(`◆ ${p.name}: survey complete. Data +25.`)}
 hull=Math.max(1,hull-2);checkWin();}
function checkWin(){if(found>=10&&artifacts>=3)end(true)}
function end(win){if(over)return;over=true;playing=false;const o=$('overlay');o.style.display='flex';
 o.innerHTML=win?`<h1 style="font-size:34px">EXPEDITION COMPLETE ★</h1><p>You catalogued ${found} worlds, recovered ${artifacts} artifacts, and banked ${data} data with ${samples} samples.</p><p>The sector is charted. Humanity follows in your wake.</p><button onclick="location.reload()">▶ PLAY AGAIN</button>`
 :`<h1 style="font-size:34px">THE DRIFT CLAIMS YOU</h1><p>${fuel<=0?'Out of fuel, you drift silent between the stars.':'Hull failure — the Meridian breaks up on approach.'}</p><p>Catalogued: ${found} worlds • Artifacts: ${artifacts} • Data: ${data}</p><button onclick="location.reload()">▶ TRY AGAIN</button>`;}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')scan();if(e.key.toLowerCase()==='f')land();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)*cv.width/r.width;mouse.y=(e.clientY-r.top)*cv.height/r.height});
cv.addEventListener('mousedown',e=>{const r=cv.getBoundingClientRect();const wx=cam.x+(e.clientX-r.left)*cv.width/r.width,wy=cam.y+(e.clientY-r.top)*cv.height/r.height;ship.tx=wx;ship.ty=wy;log(`🧭 Course set — ${Math.round(Math.hypot(wx-ship.x,wy-ship.y))} km to waypoint.`)});
$('start').onclick=()=>{$('overlay').style.display='none';playing=true;t0=Date.now();
 log('🚀 Meridian departing. Sector #4217 charted from seed — 14 worlds await.');
 log('Tip: get close to a planet, press E to scan, then F to land. Ice worlds refuel you.');};
function step(){
 requestAnimationFrame(step);
 if(playing&&!over){
  elapsed=(Date.now()-t0)/1000;
  const boost=(keys['shift'])?1.9:1;
  let ax=0,ay=0;
  if(keys['w']||keys['arrowup'])ay-=1;if(keys['s']||keys['arrowdown'])ay+=1;if(keys['a']||keys['arrowleft'])ax-=1;if(keys['d']||keys['arrowright'])ax+=1;
  if(ship.tx!==undefined){const dx=ship.tx-ship.x,dy=ship.ty-ship.y,dd=Math.hypot(dx,dy);if(dd>30){ax+=dx/dd;ay+=dy/dd}else{ship.tx=undefined}}
  const mag=Math.hypot(ax,ay);
  if(mag>0){ax/=mag;ay/=mag;ship.vx+=ax*.14*boost;ship.vy+=ay*.14*boost;ship.a=Math.atan2(ship.vy,ship.vx);
   fuel-= (boost>1?.028:.012); boostDrain++;}
  ship.vx*=.985;ship.vy*=.985;ship.x=Math.max(20,Math.min(W-20,ship.x+ship.vx));ship.y=Math.max(20,Math.min(H-20,ship.y+ship.vy));
  ship.trail.push({x:ship.x,y:ship.y});if(ship.trail.length>36)ship.trail.shift();
  const{p,d}=nearest();
  if(d<p.r+18){hull-=.25;ship.vx*=-.5;ship.vy*=-.5;if(Math.random()<.02)log('⚠ Hull scrape on '+p.name+'!','bad')}
  $('prompt').style.display=(d<p.r+130)?'block':'none';
  $('prompt').textContent=!p.scanned?`Press E — Scan ${p.name}`:(p.landed?`${p.name} — collected ✓`:`Press F — Land on ${p.name}`);
  if(!p.scanned||!p.landed)$('target').innerHTML=`<b style="color:#7dd3fc">${p.name}</b><br>${p.scanned?p.type.n+' — '+p.type.desc:'Unknown world'}<br>Distance: ${Math.max(0,Math.round(d-p.r))} km`;
  if(fuel<=0){fuel=0;end(false)} if(hull<=0){hull=0;end(false)}
 }
 cam.x=Math.max(0,Math.min(W-cv.width,ship.x-cv.width/2));cam.y=Math.max(0,Math.min(H-cv.height,ship.y-cv.height/2));
 // draw
 ctx.fillStyle='#020617';ctx.fillRect(0,0,cv.width,cv.height);
 for(const n of nebs){const g=ctx.createRadialGradient(n.x-cam.x,n.y-cam.y,0,n.x-cam.x,n.y-cam.y,n.r);g.addColorStop(0,n.c+'33');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(n.x-cam.x-n.r,n.y-cam.y-n.r,n.r*2,n.r*2)}
 ctx.fillStyle='#e2e8f0';for(const s of stars){const x=s.x-cam.x,y=s.y-cam.y;if(x<-5||y<-5||x>965||y>645)continue;ctx.globalAlpha=.45+.55*Math.abs(Math.sin(Date.now()/900+s.tw));ctx.fillRect(x,y,s.s,s.s)}ctx.globalAlpha=1;
 // course line
 if(ship.tx!==undefined){ctx.strokeStyle='#facc15';ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(ship.x-cam.x,ship.y-cam.y);ctx.lineTo(ship.tx-cam.x,ship.ty-cam.y);ctx.stroke();ctx.setLineDash([])}
 for(const p of planets){const x=p.x-cam.x,y=p.y-cam.y;if(x<-80||y<-80||x>1040||y>720)continue;
  const g=ctx.createRadialGradient(x-p.r*.3,y-p.r*.3,p.r*.1,x,y,p.r);g.addColorStop(0,p.type.c);g.addColorStop(1,p.type.c2);ctx.shadowColor=p.type.c;ctx.shadowBlur=p.scanned?26:14;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,p.r,0,6.29);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle=p.landed?'#22c55e':(p.scanned?'#facc15':'#ffffff55');ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,p.r+6,0,6.29);ctx.stroke();
  ctx.fillStyle='#e0f2fe';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(p.name,x,y-p.r-12);
  if(p.artifact) {ctx.fillStyle='#fde68a';ctx.font='16px system-ui';ctx.fillText('★',x,y+5)}}
 // trail + ship
 for(let i=0;i<ship.trail.length;i++){const t=ship.trail[i];ctx.fillStyle=`rgba(56,189,248,${i/ship.trail.length*.5})`;ctx.beginPath();ctx.arc(t.x-cam.x,t.y-cam.y,2.5,0,6.29);ctx.fill()}
 const sx=ship.x-cam.x,sy=ship.y-cam.y;ctx.save();ctx.translate(sx,sy);ctx.rotate(ship.a);
 ctx.shadowColor='#38bdf8';ctx.shadowBlur=18;ctx.fillStyle='#e0f2fe';ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-10,-8);ctx.lineTo(-5,0);ctx.lineTo(-10,8);ctx.closePath();ctx.fill();
 ctx.fillStyle='#f97316';ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(-16,-3);ctx.lineTo(-16,3);ctx.closePath();ctx.fill();ctx.restore();
 // HUD + minimap
 $('h-fuel').textContent=Math.ceil(fuel);$('h-hull').textContent=Math.ceil(hull);$('h-data').textContent=data;$('h-samples').textContent=samples;$('h-found').textContent=found+' / 14';$('h-time').textContent=Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0');
 mx.fillStyle='#020617';mx.fillRect(0,0,220,165);for(const p of planets){mx.fillStyle=p.landed?'#22c55e':p.type.c;mx.beginPath();mx.arc(p.x/W*220,p.y/H*165,3,0,6.29);mx.fill()}mx.fillStyle='#fff';mx.beginPath();mx.arc(ship.x/W*220,ship.y/H*165,4,0,6.29);mx.fill();mx.strokeStyle='#38bdf8';mx.strokeRect(ship.x/W*220-14,ship.y/H*165-10,28,20);
}
step();
