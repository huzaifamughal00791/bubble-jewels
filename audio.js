const $=id=>document.getElementById(id),KEY='bubbleJawahar';
let save={open:1,m:0,f:0,mv:40,sv:70};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};

// Awaz
let ac,step=0;
const TRACKS=[['Happy',190,'triangle',[523,659,784,659,880,784,659,587,523,587,659,784,698,659,587,0]],
['Calm',360,'sine',[262,392,523,392,220,330,440,330,175,262,349,262,196,294,392,294]],
['Energy',150,'square',[220,220,330,220,262,220,349,330,196,196,294,196,247,294,392,370]],
['Off',0]];
const PACKS=[['Pop','sine',1],['Arcade','square',1.5],['Bells','triangle',2.2]];
function tone(f,d,type,v,slide,delay=0){
 if(!ac||!v)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
function sfx(k){const[,w,p]=PACKS[save.f],v=save.sv/100*.25;
 if(k=='shot')tone(300*p,.12,w,v,600*p);
 if(k=='hit')tone(160*p,.08,w,v);
 if(k=='pop')[0,1,2,3].forEach(i=>tone((500+i*140)*p,.1,w,v,0,i*.05));
 if(k=='win')[523,659,784,1047].forEach((f,i)=>tone(f*p,.3,w,v,0,i*.14));
 if(k=='lose')[392,330,262,196].forEach((f,i)=>tone(f,.3,w,v,0,i*.18))}
let timer;
function music(){clearInterval(timer);const[,ms,w,n]=TRACKS[save.m];if(!ms)return;
 timer=setInterval(()=>{const f=n[step++%n.length];if(f&&!document.hidden)tone(f,ms/600,w,save.mv/100*.12)},ms)}
addEventListener('pointerdown',()=>{if(!ac){try{ac=new AudioContext();music()}catch(e){}}else ac.resume()});
function choices(el,list,key,after){const d=()=>{el.innerHTML='';list.forEach((x,i)=>{const b=document.createElement('button');b.textContent=x[0];if(save[key]!=i)b.className='g';b.onclick=()=>{save[key]=i;store();after();d()};el.append(b)})};d()}
choices($('mus'),TRACKS,'m',()=>ac&&music());
choices($('fx'),PACKS,'f',()=>sfx('pop'));
['mv','sv'].forEach(k=>{$(k).value=save[k];$(k).oninput=e=>{save[k]=+e.target.value;store()}});
