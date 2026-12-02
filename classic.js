"use strict";
/* ============ helpers ============ */
const $=s=>document.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[ri(0,a.length-1)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const disp=v=>String(v).replace('-','−');
const signed=v=>(v>0?'+':'−')+Math.abs(v);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SUN='<svg class="sun" viewBox="0 0 100 100"><g stroke="#ffc627" stroke-width="6" stroke-linecap="round">'+[0,45,90,135,180,225,270,315].map(a=>`<line x1="50" y1="6" x2="50" y2="16" transform="rotate(${a} 50 50)"/>`).join('')+'</g><circle cx="50" cy="50" r="28" fill="#ffc627"/><rect x="27" y="40" width="20" height="12" rx="5" fill="#221"/><rect x="53" y="40" width="20" height="12" rx="5" fill="#221"/><rect x="45" y="43" width="10" height="3" fill="#221"/><path d="M38 60q12 12 24 0" stroke="#221" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';

/* ============ save (this browser only, nothing is sent anywhere) ============ */
const KEY='sundevil-linear-practice-test-v1';
let S={lv:{},xp:0,sfx:1,mus:0,test:null};
try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.lv)S=Object.assign(S,j);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
const LS=id=>S.lv[id]||(S.lv[id]={f:0,g:0,s:0,d:0});

/* ============ audio ============ */
let AC=null,musT=null,musN=0;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;}
function tone(f,d,type,vol,when){const a=AC;if(!a)return;const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.12,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);}
const sfx={
  on(){return S.sfx&&ac();},
  tap(){if(this.on())tone(520,.06,'triangle',.07);},
  ok(){if(this.on()){tone(660,.12,'triangle',.13);tone(990,.18,'triangle',.13,.09);}},
  bad(){if(this.on()){tone(190,.2,'sawtooth',.07);tone(150,.25,'sawtooth',.07,.1);}},
  count(i){if(this.on())tone(440*Math.pow(1.122,i),.12,'square',.05);},
  pop(){if(this.on())tone(320,.08,'sine',.1);},
  whoosh(){if(this.on()){tone(300,.25,'sine',.05);tone(900,.2,'sine',.04,.12);}},
  win(){if(this.on())[523,659,784,1047,1319].forEach((f,i)=>tone(f,.25,'triangle',.13,i*.09));}
};
// Original slow ambient bed: no melody quotation, drums, or bright arpeggio.
let musicBus=null,musicVoices=[];
const PROG=[[130.81,196,246.94,293.66],[110,164.81,220,261.63],[87.31,130.81,174.61,220],[98,146.83,196,246.94]];
function musicStop(){clearInterval(musT);musT=null;musicVoices.forEach(o=>{try{o.stop();}catch(e){}});musicVoices=[];}
function musStep(){if(!AC||!S.mus||document.hidden)return;const t=AC.currentTime,ch=PROG[musN++%PROG.length];ch.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;o.detune.value=i%2?2:-2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+2.5);g.gain.setValueAtTime(.035,t+5.5);g.gain.linearRampToValueAtTime(0,t+9);o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+9.1);musicVoices.push(o);o.onended=()=>{musicVoices=musicVoices.filter(v=>v!==o);o.disconnect();g.disconnect();};});}
function musSync(){musicStop();if(S.mus&&!document.hidden&&ac()){if(!musicBus){musicBus=AC.createGain();musicBus.connect(AC.destination);}musicBus.gain.value=(S.volume??25)/100;musStep();musT=setInterval(musStep,7500);}}
document.addEventListener('pointerdown',()=>{ac();if(S.mus&&!musT)musSync();},{passive:true});
document.addEventListener('visibilitychange',()=>document.hidden?musicStop():musSync());
$('#musicVolume').value=S.volume??25;$('#musicVolume').oninput=e=>{S.volume=+e.target.value;if(musicBus)musicBus.gain.value=S.volume/100;save();};

/* ============ fx ============ */
const CHEERS=['Nice work.','You found it.','That works.','Keep going.'];
let cheerBag=[];
let toastTimer=null;
function clearToast(){clearTimeout(toastTimer);toastTimer=null;$('#toast').textContent='';}
function toast(t){clearToast();$('#toast').textContent=t;toastTimer=setTimeout(clearToast,2400);}
function cheer(){if(!cheerBag.length)cheerBag=shuf(CHEERS);toast(cheerBag.pop());}

/* ============ contexts ============ */
const CTX=[
 {k:'plant',e:'🌱',d:'up',t:'{N}’s plant is {b} inches tall. It grows {r} inches {every}.',xs:'day',xp:'days',y:'inches'},
 {k:'save',e:'💰',d:'up',t:'{N} has ${b}. {N} saves ${r} {every}.',xs:'week',xp:'weeks',y:'dollars'},
 {k:'xp',e:'🎮',d:'up',t:'{N} has {b} points. {N} earns {r} points {every}.',xs:'level',xp:'levels',y:'points'},
 {k:'pool',e:'🏊',d:'up',t:'A pool has {b} inches of water. It fills {r} inches {every}.',xs:'hour',xp:'hours',y:'inches'},
 {k:'snow',e:'❄️',d:'up',t:'There are {b} inches of snow. It snows {r} more inches {every}.',xs:'hour',xp:'hours',y:'inches'},
 {k:'hike',e:'🥾',d:'up',t:'{N} starts {b} feet up the hill. {N} climbs {r} feet {every}.',xs:'minute',xp:'minutes',y:'feet'},
 {k:'pizza',e:'🍕',d:'up',one:1,t:'Delivery costs ${b}. Pizza costs ${r} {every}.',xs:'pizza',xp:'pizzas',y:'dollars'},
 {k:'candle',e:'🕯️',d:'down',t:'A candle is {b} cm tall. It burns down {r} cm {every}.',xs:'hour',xp:'hours',y:'cm'},
 {k:'card',e:'💳',d:'down',t:'{N} has a ${b} gift card. {N} spends ${r} {every}.',xs:'week',xp:'weeks',y:'dollars'},
 {k:'tank',e:'🚰',d:'down',t:'A tank has {b} gallons. It drains {r} gallons {every}.',xs:'minute',xp:'minutes',y:'gallons'},
 {k:'ride',e:'🎟️',d:'down',t:'{N} has {b} tickets. {N} uses {r} tickets {every}.',xs:'ride',xp:'rides',y:'tickets'},
 {k:'melt',e:'☀️',d:'down',t:'There are {b} inches of snow. {r} inches melt {every}.',xs:'day',xp:'days',y:'inches'},
 {k:'drone',e:'🚁',d:'down',t:'A drone is {b} feet high. It drops {r} feet {every}.',xs:'second',xp:'seconds',y:'feet'}
];
const CK=k=>CTX.find(c=>c.k===k);
const NAMES=['Maya','Leo','Ava','Kai','Zoe','Max','Mia','Eli','Nia','Sam','Luz','Jay'];
let ctxBag={up:[],down:[]},nameBag=[];
function nextCtx(dir,run){for(let t=0;t<30;t++){if(!ctxBag[dir].length)ctxBag[dir]=shuf(CTX.filter(c=>c.d===dir));const c=ctxBag[dir].pop();if(!c.one||run===1)return c;}return CTX.find(c=>c.d===dir&&!c.one);}
function nextName(){if(!nameBag.length)nameBag=shuf(NAMES);return nameBag.pop();}
function mk(ctx,name,b,rise,run){return{ctx,name,b,rise,run};}
function storyHTML(p){const c=p.ctx,r=Math.abs(p.rise);
  const ev=p.run===1?`<b class="n" data-k="k">each</b> ${c.xs}`:`every <b class="n" data-k="k">${p.run}</b> ${c.xp}`;
  const SG={inches:'inch',points:'point',feet:'foot',gallons:'gallon',tickets:'ticket'};
  const tp=r===1?c.t.replace(/\{r\} (more )?(inches|points|feet|gallons|tickets)( melt)?/,(m,mo,u,me)=>'{r} '+(mo||'')+SG[u]+(me?' melts':'')):c.t;
  return tp.replace(/\{N\}|\{b\}|\{r\}|\{every\}/g,m=>m==='{N}'?p.name:m==='{b}'?`<b class="n" data-k="b">${p.b}</b>`:m==='{r}'?`<b class="n" data-k="r">${r}</b>`:ev);}
function storyEl(p){const s=el('div','story',`<span class="ico">${p.ctx.e}</span><span>${storyHTML(p)}</span>`);s.hl=k=>{const n=s.querySelector(`b.n[data-k="${k}"]`);if(n)n.classList.add('glow');};return s;}
function genLine(o){o=o||{};const dir=o.dir||(Math.random()<.5?'up':'down');let rise,run,b;
  for(let t=0;t<300;t++){
    run=o.run1===true?1:o.run1===false?ri(2,5):(Math.random()<.4?1:ri(2,5));
    if(o.size==='small'){rise=ri(1,4);b=dir==='up'?ri(2,Math.max(2,10-2*rise)):ri(Math.max(2,2*rise),10);}
    else if(o.size==='big'){rise=pick([2,3,4,5,5,6,8,10,12,15]);b=dir==='up'?ri(1,12)*5:rise*ri(5,12);}
    else{rise=ri(2,7);b=dir==='up'?ri(2,20):rise*ri(4,8)+ri(0,3);}
    const fit=o.size!=='small'||(dir==='up'?b+2*rise<=10:b-2*rise>=0);
    if(gcd(rise,run)===1&&rise!==run&&fit)break;
  }
  if(dir==='down')rise=-rise;
  return mk(nextCtx(dir,run),nextName(),b,rise,run);}
function eqHTML(p){const a=Math.abs(p.rise);return `y = <span class="e-m">${p.rise<0?'−':''}${p.run===1?a:`<span class="fr"><b>${a}</b><b>${p.run}</b></span>`}</span>x + <span class="e-b">${p.b}</span>`;}

/* ============ widgets ============ */
function mkBox(c){const d=el('div','box '+(c||''),'<span class="v"></span><i class="caret"></i>');d.val='';return d;}
function setBox(b,v){b.val=String(v);b.querySelector('.v').textContent=disp(v);}
function fill(b,v){setBox(b,v);b.classList.remove('lock');b.classList.add('ok');}
function frac(t,b,lt,lb){const f=el('div','fracw'),a=el('div','fr-row'),c=el('div','fr-row');a.append(t,el('span','lab cy',lt));c.append(b,el('span','lab cx',lb));f.append(a,el('div','fr-bar'),c);return f;}
function fracIn(t,b){const f=el('span','frin');f.append(t,el('div','fr-bar'),b);return f;}
function card(title){const c=el('div','card');if(title)c.append(el('h4','',title));return c;}
function row(label,node){const r=el('div','row');r.append(el('span','lb',label),node);return r;}

function Tbl(o){const w=el('div','tblw'),g=el('div','tbl');w.append(g);const RH=48;
  g.append(el('div','th hx','x<small>'+(o.xh||'')+'</small>'),el('div','th hy','y<small>'+(o.yh||'')+'</small>'));
  w.cells=o.rows.map(r=>{const c={};['x','y'].forEach((k,i)=>{const d=el('div','tc');if(r[i]==null){c[k]=mkBox(k==='x'?'bx':'by');d.append(c[k]);}else d.textContent=disp(r[i]);c[k+'El']=d;g.append(d);});return c;});
  w.put=(i,k,v)=>{const d=w.cells[i][k+'El'];d.textContent=disp(v);d.classList.add('new');};
  w.bracket=(side,i,j,txt)=>{w.querySelectorAll('.brk.'+side+'[data-i="'+i+'"]').forEach(e=>e.remove());const b=el('div','brk '+side,'<span>'+(txt||'')+'</span>');b.dataset.i=i;b.style.top=(RH+i*RH+RH/2)+'px';b.style.height=((j-i)*RH)+'px';w.append(b);return b;};
  return w;}

function clipGraphLine(m,b,xmin=-10,xmax=10,ymin=-10,ymax=10){const c=[];const add=(x,y)=>{if(x>=xmin-1e-9&&x<=xmax+1e-9&&y>=ymin-1e-9&&y<=ymax+1e-9&&!c.some(p=>Math.abs(p[0]-x)<1e-9&&Math.abs(p[1]-y)<1e-9))c.push([x,y]);};add(xmin,m*xmin+b);add(xmax,m*xmax+b);if(m){add((ymin-b)/m,ymin);add((ymax-b)/m,ymax);}return c.sort((a,b)=>a[0]-b[0]);}
let GID=0;
function Graph(o){o=o||{};const xmin=-10,ymin=-10,xmax=10,ymax=10,C=24,ML=38,MB=36,MT=20,MR=20,W=ML+C*(xmax-xmin)+MR,H=MT+C*(ymax-ymin)+MB,id='g'+(++GID);
  const px=x=>ML+(x-xmin)*C,py=y=>MT+(ymax-y)*C,NS='http://www.w3.org/2000/svg';
  let s=`<defs>`;[['y','#e8307f'],['x','#0aa5d6']].forEach(([k,c])=>{s+=`<marker id="${id}${k}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;});s+='</defs>';
  for(let i=xmin;i<=xmax;i++){s+=`<line class="gl" x1="${px(i)}" y1="${py(ymin)}" x2="${px(i)}" y2="${py(ymax)}"/>`;if(i%2===0)s+=`<text x="${px(i)}" y="${py(0)+15}" text-anchor="middle">${disp(i)}</text>`;}
  for(let i=ymin;i<=ymax;i++){s+=`<line class="gl" x1="${px(xmin)}" y1="${py(i)}" x2="${px(xmax)}" y2="${py(i)}"/>`;if(i%2===0&&i)s+=`<text x="${px(0)-7}" y="${py(i)+4}" text-anchor="end">${disp(i)}</text>`;}
  s+=`<line class="ax" x1="${px(xmin)-8}" y1="${py(0)}" x2="${px(xmax)+8}" y2="${py(0)}"/><line class="ax" x1="${px(0)}" y1="${py(ymin)+8}" x2="${px(0)}" y2="${py(ymax)-8}"/>`;
  s+=`<text class="at" x="${px(xmax)+12}" y="${py(0)-8}" text-anchor="middle">x</text><text class="at" x="${px(0)+12}" y="${py(ymax)-7}" text-anchor="middle">y</text><text class="at" x="${px(0)}" y="${H-6}" text-anchor="middle">${o.xl||''}</text><text class="at" transform="translate(13 ${py(0)}) rotate(-90)" text-anchor="middle">${o.yl||''}</text>`;
  s+='<g class="L"></g><g class="A"></g><g class="P"></g><g class="T"></g>';
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','graph');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;
  const L=svg.querySelector('.L'),A=svg.querySelector('.A'),P=svg.querySelector('.P'),T=svg.querySelector('.T');
  const mk=(tag,at,par,dt)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(dt)e.dataset.tag=dt;par.append(e);return e;};
  // Graph-only input: a deliberate tap/click plots the nearest grid intersection.
  // Wait for release and leave native scrolling/pinch zoom enabled.
  const wrap=el('div','graphwrap');
  if(o.zoom){
    wrap.classList.add('pt-zoomable');
    const bar=el('div','pt-zoom-bar'),view=el('div','pt-zoom-view');
    view.setAttribute('aria-label','Graph viewport');
    const out=el('button','pt-zoom-btn','−'),ins=el('button','pt-zoom-btn','+'),label=el('span','pt-zoom-level');
    for(const btn of [out,ins])btn.type='button';
    out.setAttribute('aria-label','Zoom out graph');ins.setAttribute('aria-label','Zoom in graph');
    label.setAttribute('aria-live','polite');
    const scales=[1,1.3,1.6,2];let index=0;
    function zoom(next) {
      if(next===index)return;
      const centerX=(view.scrollLeft+view.clientWidth/2)/Math.max(1,svg.clientWidth);
      const centerY=(view.scrollTop+view.clientHeight/2)/Math.max(1,svg.clientHeight);
      index=next;syncZoom();
      // Preserve the same graph center when expanding. Coordinate input still uses the current SVG transform.
      view.scrollLeft=centerX*svg.clientWidth-view.clientWidth/2;
      view.scrollTop=centerY*svg.clientHeight-view.clientHeight/2;
    }
    function syncZoom(){
      const scale=scales[index];view.classList.toggle('pt-zoomed',index>0);
      view.style.setProperty('--pt-graph-zoom',String(scale));
      view.tabIndex=index>0?0:-1;
      label.textContent=Math.round(scale*100)+'%';out.disabled=index===0;ins.disabled=index===scales.length-1;
    }
    out.onclick=()=>zoom(Math.max(0,index-1));ins.onclick=()=>zoom(Math.min(scales.length-1,index+1));
    bar.append(out,label,ins);view.append(svg);wrap.append(bar,view);syncZoom();
  }else wrap.append(svg);
  let tap=null,down=null;
  const g={el:wrap};Object.defineProperty(g,'onTap',{get:()=>tap,set:fn=>{tap=fn;down=null;svg.classList.toggle('interactive',!!fn);svg.setAttribute('aria-label',fn?'Tap a grid intersection to plot a point. x and y range from negative 10 to positive 10.':'Coordinate graph, x and y from negative 10 to positive 10.');}});
  svg.setAttribute('role','img');svg.setAttribute('aria-label','Coordinate graph, x and y from negative 10 to positive 10.');
  svg.addEventListener('pointerdown',ev=>{if(ev.isPrimary===false){down=null;return;}if(tap&&ev.button===0)down={id:ev.pointerId,x:ev.clientX,y:ev.clientY,time:ev.timeStamp,moved:false};});
  svg.addEventListener('pointermove',ev=>{if(down&&down.id===ev.pointerId&&Math.hypot(ev.clientX-down.x,ev.clientY-down.y)>10)down.moved=true;});
  svg.addEventListener('pointercancel',()=>{down=null;});
  svg.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse')down=null;});
  svg.addEventListener('pointerup',ev=>{const d=down;down=null;if(!tap||!d||d.moved||d.id!==ev.pointerId||ev.timeStamp-d.time>750||Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>10)return;const matrix=svg.getScreenCTM();if(!matrix)return;const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const local=pt.matrixTransform(matrix.inverse());if(local.x<px(xmin)-C/2||local.x>px(xmax)+C/2||local.y<py(ymax)-C/2||local.y>py(ymin)+C/2)return;const x=Math.max(xmin,Math.min(xmax,Math.round((local.x-ML)/C+xmin))),y=Math.max(ymin,Math.min(ymax,Math.round(ymax-(local.y-MT)/C)));tap(x,y);});
  g.point=(x,y)=>mk('circle',{class:'pt',cx:px(x),cy:py(y),r:7},P);
  g.ghost=(x,y)=>mk('circle',{class:'gh',cx:px(x),cy:py(y),r:6},P,'ghost');
  g.ring=(x,y)=>mk('circle',{class:'ring',cx:px(x),cy:py(y),r:11},P,'ring');
  g.miss=(x,y)=>{const a=mk('path',{class:'xx',d:`M${px(x)-7} ${py(y)-7}l14 14m0-14l-14 14`},P);setTimeout(()=>a.remove(),600);};
  g.rm=tag=>svg.querySelectorAll(`[data-tag="${tag}"]`).forEach(e=>e.remove());
  g.line=(m,b)=>{const c=clipGraphLine(m,b,xmin,xmax,ymin,ymax);if(c.length<2)return null;const a=c[0],z=c[c.length-1];
    const ln=mk('line',{class:'ln',x1:px(a[0]),y1:py(a[1]),x2:px(z[0]),y2:py(z[1])},L);const len=Math.hypot(px(z[0])-px(a[0]),py(z[1])-py(a[1]));ln.style.strokeDasharray=len;ln.style.strokeDashoffset=len;ln.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:700,fill:'forwards',easing:'ease-in-out'});return ln;};
  const endp=(x0,y0,x1,y1,f)=>{const ax=px(x0),ay=py(y0),bx=px(x0+(x1-x0)*f),by=py(y0+(y1-y0)*f),d=Math.hypot(bx-ax,by-ay)||1,cut=Math.min(7,d/2);return[bx-(bx-ax)/d*cut,by-(by-ay)/d*cut];};
  const lab=(x0,y0,x1,y1,k,text,tag)=>{const v=x0===x1;return mk('text',v?{class:'al '+k,x:px(x0)+8,y:(py(y0)+py(y1))/2+5,'text-anchor':'start'}:{class:'al '+k,x:(px(x0)+px(x1))/2,y:py(y0)+(o.below||g.below?19:-8),'text-anchor':'middle'},A,tag).textContent=text;};
  g.arrow=(x0,y0,x1,y1,k,q)=>{q=q||{};const e=endp(x0,y0,x1,y1,1);const a=mk('line',{class:'ar '+k+(q.dash?' dash':''),x1:px(x0),y1:py(y0),x2:e[0],y2:e[1],'marker-end':`url(#${id}${k})`},A,q.tag);if(q.label)lab(x0,y0,x1,y1,k,q.label,q.tag);return a;};
  g.count=async(x0,y0,x1,y1,k,q)=>{q=q||{};const n=Math.abs(x1-x0)+Math.abs(y1-y0),w=q.T?q.T.wait:sleep;const a=mk('line',{class:'ar '+k,x1:px(x0),y1:py(y0),x2:px(x0),y2:py(y0),'marker-end':`url(#${id}${k})`},A,q.tag);
    const t=mk('text',{class:'al '+k,x:0,y:0,'text-anchor':'middle'},A,q.tag);
    for(let i=1;i<=n;i++){const e=endp(x0,y0,x1,y1,i/n);a.setAttribute('x2',e[0]);a.setAttribute('y2',e[1]);t.textContent=i;t.setAttribute('x',e[0]+(x0===x1?-16:0));t.setAttribute('y',e[1]+(x0===x1?5:-12));sfx.count(i);await w(q.ms||260);}
    t.remove();if(q.label)lab(x0,y0,x1,y1,k,q.label,q.tag);};
  return g;}

function startChangeLayout(c,bS,bY,bX,p){c.classList.add('start-change');const a=el('div','sc-start'),b=el('div','sc-change');const av=el('div','sc-value'),bv=el('div','sc-value');av.append(el('span','sc-symbol','b ='),bS);bv.append(el('span','sc-symbol','m ='),frac(bY,bX,'Δy','Δx'));a.append(el('h4','','START'),av);b.append(el('h4','','CHANGE'),bv);c.append(a,b);}
/* ============ films (animated explainers) ============ */
const CANCEL={};let FT=null;
function stopFilm(){if(FT){FT.tok.dead=true;FT=null;}document.querySelectorAll('.fly').forEach(e=>e.remove());}
function mkT(host){const tok={dead:false,paused:false},capEl=host.querySelector('.f-cap');
  const T={tok,wait:ms=>new Promise((res,rej)=>{let left=ms,last=Date.now();const tick=()=>{if(tok.dead)return rej(CANCEL);const now=Date.now();if(!tok.paused&&!document.hidden)left-=now-last;last=now;if(left<=0)res();else setTimeout(tick,40);};tick();}),
    cap:async(t,ms)=>{capEl.innerHTML=t;capEl.classList.remove('pop');void capEl.offsetWidth;capEl.classList.add('pop');sfx.pop();await T.wait(Math.max(2200,ms||0));},
    fly:async(from,to,txt,cls)=>{from.classList&&from.classList.add('glow');await T.wait(350);const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),f=el('div','fly '+(cls||''));f.textContent=txt;f.style.left=(a.left+a.width/2)+'px';f.style.top=(a.top+a.height/2)+'px';document.body.append(f);
      f.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${b.left+b.width/2-a.left-a.width/2}px),calc(-50% + ${b.top+b.height/2-a.top-a.height/2}px)) scale(1.15)`}],{duration:750,easing:'cubic-bezier(.5,-.35,.35,1.25)',fill:'forwards'});sfx.whoosh();
      try{await T.wait(770);}finally{f.remove();}sfx.ok();}};
  return T;}
async function playFilm(host,fn,onEnd){stopFilm();host.innerHTML='<div class="film"><div class="f-body"></div><div class="f-cap"></div></div>';const T=mkT(host);FT=T;const controls=el('div','support'),pause=el('button','','Pause');pause.onclick=()=>{T.tok.paused=!T.tok.paused;pause.textContent=T.tok.paused?'Play':'Pause';[...host.getAnimations({subtree:true}),...Array.from(document.querySelectorAll('.fly')).flatMap(e=>e.getAnimations())].forEach(a=>T.tok.paused?a.pause():a.play());};controls.append(pause);host.querySelector('.film').append(controls);
  try{await T.wait(350);await fn(T,host.querySelector('.f-body'));await T.wait(500);if(!T.tok.dead&&onEnd)onEnd();}catch(e){if(e!==CANCEL)console.error(e);}}
const P1=()=>mk(CK('plant'),'Kai',2,3,4),P2=()=>mk(CK('candle'),'',9,-2,1);
const nEl=(s,k)=>s.querySelector(`b.n[data-k="${k}"]`);
function fCols(B){const c=el('div','cols'),l=el('div','left'),r=el('div','right');r.style.flex='0 1 auto';c.append(l,r);B.append(c);return{l,r};}
function fSC(host,p){const bS=mkBox('bb'),bY=mkBox('by'),bX=mkBox('bx'),c=card();startChangeLayout(c,bS,bY,bX,p);host.append(c);return{bS,bY,bX,c};}
const FILMS={
 async 1(T,B){let p=P1(),s=storyEl(p);B.append(s);let w=fSC(B,p);
  await T.cap('Read the story.');await T.cap('Find the <span class="cb"> START</span>.',900);await T.fly(nEl(s,'b'),w.bS,'2','b');fill(w.bS,2);
  await T.cap('Now the change. <span class="cy"> Δy first!</span>',1000);await T.fly(nEl(s,'r'),w.bY,'3','y');fill(w.bY,3);
  await T.cap('Then <span class="cx"> Δx</span>.',800);await T.fly(nEl(s,'k'),w.bX,'4','x');fill(w.bX,4);
  await T.cap('Start 2. Up 3 every 4.',1600);
  B.innerHTML='';p=P2();s=storyEl(p);B.append(s);w=fSC(B,p);
  await T.cap('What if it goes DOWN?',1100);await T.fly(nEl(s,'b'),w.bS,'9','b');fill(w.bS,9);
  await T.cap('Down means <span class="cy"> negative</span>.',1000);await T.fly(nEl(s,'r'),w.bY,'−2','y');fill(w.bY,-2);
  await T.cap('“Each” means <span class="cx"> 1</span>.',1000);await T.fly(nEl(s,'k'),w.bX,'1','x');fill(w.bX,1);
  await T.cap('Δy first. Then Δx.',1500);},
 async 2(T,B){const{l,r}=fCols(B),t=Tbl({rows:[[0,1],[2,4],[4,7],[6,10]]});l.append(t);const[bY,bX]=slopeCard(r,'Δy','Δx');bX.classList.remove('lock');
  await T.cap('Slope from a table');await T.cap('<span class="cy">Δy first!</span>',700);const by=t.bracket('y',0,1,'');await T.wait(500);
  await T.cap('1 up to 4 is <span class="cy"> +3</span>',600);by.firstChild.textContent='+3';sfx.count(3);await T.wait(700);await T.fly(by.firstChild,bY,'3','y');fill(bY,3);
  await T.cap('Then <span class="cx"> Δx</span>.',700);const bx=t.bracket('x',0,1,'');await T.wait(500);
  await T.cap('0 up to 2 is <span class="cx"> +2</span>',600);bx.firstChild.textContent='+2';sfx.count(2);await T.wait(700);await T.fly(bx.firstChild,bX,'2','x');fill(bX,2);
  await T.cap('Slope is 3 over 2.',1400);await T.cap('Δy goes on top.',1500);},
 async 3(T,B){const{l,r}=fCols(B),g=Graph();l.append(g.el);let[bY,bX]=slopeCard(r,'Δy','Δx');bX.classList.remove('lock');
  await T.cap('Slope from a graph',900);g.line(.75,1.25);await T.wait(800);g.point(1,2);sfx.pop();await T.wait(300);g.point(5,5);sfx.pop();
  await T.cap('<span class="cy">Δy</span> first!',700);await g.count(1,2,1,5,'y',{T,label:'3'});await T.fly(g.el.querySelector('.al.y'),bY,'3','y');fill(bY,3);
  await T.cap('Then <span class="cx"> Δx</span>.',700);await g.count(1,5,5,5,'x',{T,label:'4'});await T.fly(g.el.querySelector('.al.x'),bX,'4','x');fill(bX,4);
  await T.cap('Slope is 3 over 4.',1500);
  l.innerHTML='';r.innerHTML='';const h=Graph();h.below=true;l.append(h.el);[bY,bX]=slopeCard(r,'Δy','Δx');bX.classList.remove('lock');
  await T.cap('Going DOWN?',700);h.line(-2/3,7+4/3);await T.wait(800);h.point(2,7);h.point(5,5);
  await T.cap('Δy is <span class="cy"> negative</span>.',700);await h.count(2,7,2,5,'y',{T,label:'−2'});await T.fly(h.el.querySelector('.al.y'),bY,'−2','y');fill(bY,-2);
  await h.count(2,5,5,5,'x',{T,label:'3'});await T.fly(h.el.querySelector('.al.x'),bX,'3','x');fill(bX,3);
  await T.cap('Δy first. Then Δx.',1500);},
 async 4(T,B){const p=P1(),s=storyEl(p);B.append(s);const t=Tbl({xh:'days',yh:'inches',rows:[[0,''],['',''],['',''],['','']]});B.append(t);
  await T.cap('Story to table',900);await T.cap('x = 0 is the <span class="cb"> START</span>.',900);await T.fly(nEl(s,'b'),t.cells[0].yEl,'2','b');t.put(0,'y',2);
  await T.cap('<span class="cy">Y</span> jumps 3.',900);nEl(s,'r').classList.add('glow');await T.cap('<span class="cx">X</span> jumps 4.',900);nEl(s,'k').classList.add('glow');
  for(let i=1;i<4;i++){t.bracket('y',i-1,i,'+3');sfx.count(i);await T.wait(450);t.put(i,'y',2+3*i);await T.wait(350);t.bracket('x',i-1,i,'+4');sfx.count(i+2);await T.wait(450);t.put(i,'x',4*i);await T.wait(500);}
  await T.cap('Table done!',1500);},
 async 5(T,B){const p=P1(),s=storyEl(p);B.append(s);const g=Graph({xl:'days',yl:'inches'});B.append(g.el);
  await T.cap('Story to graph',900);await T.cap('Plot the <span class="cb"> START</span>.',700);nEl(s,'b').classList.add('glow');g.ring(0,2);await T.wait(800);g.rm('ring');g.point(0,2);sfx.ok();await T.wait(500);
  for(let i=0;i<1;i++){await T.cap('<span class="cy">Δy</span> 3',300);await g.count(4*i,2+3*i,4*i,5+3*i,'y',{T,label:'+3',ms:i?170:260});
    await T.cap('<span class="cx">Δx</span> 4',300);await g.count(4*i,5+3*i,4+4*i,5+3*i,'x',{T,label:'+4',ms:i?170:260});g.point(4+4*i,5+3*i);sfx.ok();await T.wait(500);}
  await T.cap('Connect the dots!',500);g.line(.75,2);sfx.whoosh();await T.wait(1200);await T.cap('Δy first. Then Δx.',1500);},
 async 6(T,B){let p=P1(),s=storyEl(p);B.append(s);
  const mkE=()=>{const bY=mkBox('by'),bX=mkBox('bx'),bB=mkBox('bb'),c=card(),e=el('div','eq');e.append(el('span','','y ='),fracIn(bY,bX),el('span','','x +'),bB);c.append(e);B.append(c);return{bY,bX,bB,c};};let w=mkE();
  await T.cap('Story to equation',900);await T.cap('<span class="cy">Δy</span> goes on top.',900);await T.fly(nEl(s,'r'),w.bY,'3','y');fill(w.bY,3);
  await T.cap('<span class="cx">Δx</span> goes below.',900);await T.fly(nEl(s,'k'),w.bX,'4','x');fill(w.bX,4);
  await T.cap('<span class="cb">START</span> goes last.',900);await T.fly(nEl(s,'b'),w.bB,'2','b');fill(w.bB,2);w.c.append(el('div','neat',eqHTML(p)));await T.wait(1500);
  B.innerHTML='';p=P2();s=storyEl(p);B.append(s);w=mkE();
  await T.cap('Going down? Use (−).',900);await T.fly(nEl(s,'r'),w.bY,'−2','y');fill(w.bY,-2);await T.fly(nEl(s,'k'),w.bX,'1','x');fill(w.bX,1);await T.fly(nEl(s,'b'),w.bB,'9','b');fill(w.bB,9);
  w.c.append(el('div','neat',eqHTML(p)));await T.cap('Over 1? Just write −2x.',1700);},
 async 7(T,B){const p=P1(),s=storyEl(p);B.append(s);const{l,r}=fCols(B);
  await T.cap('One story. Three ways.',1300);
  const t=Tbl({xh:'days',yh:'inches',rows:[[0,''],[4,''],[8,'']]});r.append(t);await T.cap('1. Table',500);for(let i=0;i<3;i++){t.put(i,'y',2+3*i);sfx.count(i);await T.wait(400);}
  const g=Graph({xl:'days',yl:'inches'});l.append(g.el);await T.cap('2. Graph',500);for(let i=0;i<2;i++){g.point(4*i,2+3*i);sfx.count(i+3);await T.wait(400);}g.line(.75,2);await T.wait(900);
  await T.cap('3. Equation',500);r.append(el('div','neat',eqHTML(p)));sfx.ok();await T.wait(1200);
  await T.cap('Same start. Same change.',1500);await T.cap('You know all three!',1500);},
 async 8(T,B){const p=mk(CK('card'),'Zoe',100,-5,1),big=el('div','bigeq',eqHTML(p));B.append(big);
  const c=card(),bB=mkBox('bb'),bR=mkBox('by'),bK=mkBox('bx'),sn=el('div','sent');sn.append('Starts at ',bB,'. Goes DOWN ',bR,' every ',bK,'.');c.append(sn);B.append(c);
  await T.cap('Turn it into a story.',1300);await T.cap('The lone number is the <span class="cb"> START</span>.',900);await T.fly(big.querySelector('.e-b'),bB,'100','b');fill(bB,100);
  await T.cap('(−) means it goes DOWN.',900);await T.fly(big.querySelector('.e-m'),bR,'5','y');fill(bR,5);
  await T.cap('No fraction? Every <span class="cx"> 1</span>.',900);await T.fly(big.querySelector('.e-m'),bK,'1','x');fill(bK,1);
  await T.cap('Pick a scene.',400);const ic=el('div','icons');B.append(ic);for(const e of['💳','🕯️','🚰']){ic.append(el('span','',e));sfx.pop();await T.wait(350);}
  await T.wait(500);ic.remove();sn.className='sent fin';sn.innerHTML='💳 '+storyHTML(p);sfx.ok();await T.cap('Any story that fits works!',1800);}
};

