// Screens
function go(id){document.querySelectorAll('.s').forEach(s=>s.classList.toggle('on',s.id==id));$('msg').style.display='none';
 if(id!='play')G=null;
 if(id=='levels'){$('map').innerHTML='';for(let i=1;i<=10;i++){const b=document.createElement('button');b.textContent=i>save.open?'🔒 '+i:'Level '+i;b.disabled=i>save.open;b.onclick=()=>start(i);$('map').append(b)}}}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));

// Game: [rows, colors, misses before drop, shots, stone chance, guide length]
const L=[[5,4,5,45,0,260],[6,4,4,44,.04,220],[6,5,4,48,.06,190],[7,5,4,50,.08,160],[7,5,3,48,.10,140],[7,6,3,52,.10,120],[8,6,3,55,.12,105],[8,6,2,52,.13,90],[8,7,2,55,.14,75],[9,7,2,55,.16,60]];
const COL=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a','#64e8ff','#8d8a99'];
const W=360,H=560,R=18,RH=31.2,SX=180,SY=524,LINE=478,ctx=$('c').getContext('2d');
let G=null;
const cols=r=>r%2?9:10,X=c=>R+c.c*2*R+(c.r%2)*R,Y=c=>G.top+R+c.r*RH;
const near=a=>G.b.filter(b=>b!=a&&Math.hypot(X(a)-X(b),Y(a)-Y(b))<2*R+3);
function start(n){go('play');
 const[rows,nc,miss,shots,stone,guide]=L[n-1];let seed=n*9973;
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 G={n,nc,miss,left:miss,shots,guide,top:0,b:[],fx:[],ang:-Math.PI/2,fly:null};
 for(let r=0;r<rows;r++)for(let c=0;c<cols(r);c++){
  let k=rnd()*nc|0;const prev=G.b[G.b.length-1];
  if(prev&&prev.r==r&&prev.k<7&&rnd()<.42-n*.025)k=prev.k;
  if(r&&rnd()<stone)k=7;
  G.b.push({r,c,k})}
 G.cur=pick();G.next=pick();hud()}
function pick(){const a=[...new Set(G.b.filter(b=>b.k<7).map(b=>b.k))];return a[Math.random()*a.length|0]??0}
function hud(){$('info').textContent=`Level ${G.n} · Shots ${G.shots} · Drop in ${G.left}`}
$('swap').onclick=()=>{if(G&&!G.fly)[G.cur,G.next]=[G.next,G.cur]};
function cluster(s,test){const seen=new Set([s]),q=[s];while(q.length)for(const n of near(q.pop()))if(!seen.has(n)&&test(n)){seen.add(n);q.push(n)}return seen}
function drop(set){set.forEach(b=>G.fx.push({x:X(b),y:Y(b),k:b.k,vx:Math.random()*4-2,vy:-Math.random()*4}));G.b=G.b.filter(b=>!set.has(b))}
function land(x,y){
 let best,bd=1e9;const r0=Math.round((y-G.top-R)/RH);
 for(let r=Math.max(0,r0-1);r<=r0+1;r++)for(let c=0;c<cols(r);c++){
  if(G.b.some(b=>b.r==r&&b.c==c))continue;const o={r,c},d=Math.hypot(X(o)-x,Y(o)-y);
  if(d<bd&&(!r||near(o).length)){bd=d;best=o}}
 if(!best)return end(false);
 best.k=G.cur;G.b.push(best);
 const same=cluster(best,n=>n.k==best.k);
 if(same.size>2){drop(same);const held=new Set();
  G.b.filter(b=>!b.r).forEach(b=>cluster(b,()=>true).forEach(z=>held.add(z)));
  drop(new Set(G.b.filter(b=>!held.has(b))));sfx('pop')}
 else{sfx('hit');if(!--G.left){G.left=G.miss;G.top+=RH}}
 if(!G.b.some(b=>b.k<7))return end(true);
 if(!G.shots||G.b.some(b=>Y(b)+R>LINE))return end(false);
 G.cur=G.next;if(!G.b.some(b=>b.k==G.cur))G.cur=pick();G.next=pick();hud()}
function end(win){const n=G.n;G.over=true;hud();sfx(win?'win':'lose');
 if(win){save.open=Math.max(save.open,Math.min(10,n+1));store()}
 $('mt').textContent=win?(n==10?'You are the champion! 🏆':'Level '+n+' cleared! 🎉'):'Not this time';
 $('mp').textContent=win?'Brilliant shooting.':G.b.filter(b=>b.k<7).length+' bubbles were left. Try a new strategy.';
 const next=win&&n<10;$('mb').textContent=next?'Next level':'Play again';
 $('mb').onclick=()=>start(next?n+1:n);$('mm').onclick=()=>go('levels');$('msg').style.display='flex'}

// Nishana
const cv=$('c');
function aim(e){if(!G)return;const q=cv.getBoundingClientRect(),x=(e.clientX-q.left)*W/q.width,y=(e.clientY-q.top)*H/q.height;
 G.ang=Math.max(-Math.PI+.17,Math.min(-.17,Math.atan2(Math.min(y,SY-5)-SY,x-SX)))}
cv.onpointerdown=e=>{aim(e);if(G)G.hold=true};cv.onpointermove=aim;
cv.onpointerup=e=>{aim(e);if(!G||!G.hold||G.fly||G.over)return;G.hold=false;G.shots--;G.fly={x:SX,y:SY,vx:Math.cos(G.ang),vy:Math.sin(G.ang)};sfx('shot');hud()};
function move(p,d){p.x+=p.vx*d;p.y+=p.vy*d;if(p.x<R||p.x>W-R){p.vx*=-1;p.x=Math.max(R,Math.min(W-R,p.x))}}
function ball(x,y,k,r=R){const g=ctx.createRadialGradient(x-r/3,y-r/3,1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.3,COL[k]);g.addColorStop(1,k==7?'#3b3848':COL[k]+'aa');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r-.5,0,7);ctx.fill()}
let last=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(3,(t-last)/16.7||1);last=t;if(!G)return;
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,W,H);
 const f=G.fly;
 if(f)for(let i=0,s=Math.ceil(dt*3);i<s;i++){move(f,13*dt/s);
  if(f.y<=G.top+R||G.b.some(b=>Math.hypot(X(b)-f.x,Y(b)-f.y)<R*1.7)){G.fly=null;land(f.x,f.y);break}}
 if(!G)return;
 ctx.fillStyle='#ffd60a';ctx.fillRect(0,0,W,G.top);
 ctx.fillStyle='#f7258a';ctx.fillRect(0,LINE,W,2);
 if(!G.fly){const p={x:SX,y:SY,vx:Math.cos(G.ang),vy:Math.sin(G.ang)};ctx.fillStyle='#fff';
  for(let d=0;d<G.guide;d+=14){move(p,14);ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,7);ctx.fill()}}
 G.b.forEach(b=>ball(X(b),Y(b),b.k));
 G.fx=G.fx.filter(p=>p.y<H+R);G.fx.forEach(p=>{p.vy+=.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ball(p.x,p.y,p.k)});
 if(G.fly)ball(G.fly.x,G.fly.y,G.cur);else ball(SX,SY,G.cur);
 ball(SX-70,SY+12,G.next,13)}
requestAnimationFrame(loop);
