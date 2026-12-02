'use strict';
const root=$('#practice-main');
const active=()=>S.test;
function begin(fresh=false){
  if(fresh||!active()){S.test=PT.newTest(createQuestion);save();}
  question();
}
const P=(x,y)=>'('+disp(x)+', '+disp(y)+')';
const ratio=(p)=>p.k===1?disp(p.r):disp(p.r)+'/'+p.k;
const topic=p=>PT.topics[p.id-1];
const topicPrompt=[
 'Find Δy, Δx, m, and b.',
 'Use the first two rows. Find m.',
 'Find m. Δy first.',
 'Fill in the table.',
 'Tap two points.',
 'Fill in the equation. Δy first.',
 'Make a table, graph, and equation.',
 'Read the signed change. Match the stories.',
 ...Array(3).fill('Find m and b. Δy first.')
];
function createQuestion([id,dir,kind],i,old){
  if(id>=9)return createFluency(id,dir,kind,old);
  let base;
  for(let attempts=0;attempts<80;attempts++){
    const size=(id===5||id===7||kind==='graph')?'small':id===6?'big':'mid';
    base=genLine({dir,size,run1:id===7?false:undefined});
    if((id!==7||base.b+3*base.rise>=0)&&(!old||old.b!==base.b||old.r!==base.rise||old.k!==base.run))break;
  }
  if(id===7&&(base.b+3*base.rise<0||old&&base.b===old.b&&base.rise===old.r&&base.run===old.k)){
    const r=dir==='down'?-2:2,k=3,b=dir==='down'?(old?.b===8?9:8):(old?.b===3?4:3);
    base=mk(nextCtx(dir,k),nextName(),b,r,k);
  }
  const p={id,dir,kind,b:base.b,r:base.rise,k:base.run,ctx:base.ctx.k,name:base.name};
  if(id===2||id===3){
    const pool=[[3,2],[2,3],[1,4],[4,3],[2,1],[3,1],[5,2],[3,4]];
    const pair=old?pick(pool.filter(([r,k])=>r!==Math.abs(old.r)||k!==old.k)):pick(pool);
    p.r=(dir==='down'?-1:1)*pair[0];p.k=pair[1];
    p.x0=ri(-8,1);p.y0=id===3?(dir==='down'?ri(-5,8):ri(-8,4)):ri(-9,5);p.factor=i%3===0?2:1;
  }
  if(id===8){
    const opts=CTX.filter(c=>!c.one||p.k===1);
    const scenes=shuf(['up','down'].flatMap(d=>shuf(opts.filter(c=>c.d===d)).slice(0,2)));
    p.scenes=scenes.map(c=>c.k);p.sceneDirections=Object.fromEntries(scenes.map(c=>[c.k,c.d]));
  }
  return p;
}
function createFluency(id,dir,kind,old){
  const signs={up:1,down:-1,zero:0};
  const rates=id===9?[[1,2],[2,3],[3,2],[2,1]]:id===10?[[1,2],[2,3],[3,2],[2,1]]:[[1,1],[2,3],[3,2],[3,1]];
  const [num,k]=dir==='zero'?[0,1]:pick(rates);
  const r=num*signs[dir];
  let bs=id===11&&dir==='up'?[0,0,2,-3,5]:[-4,-3,-2,0,2,3,4];
  if(id===11&&dir==='down')bs=[-5,-4,-2,1,3];
  if(old&&old.r===r&&old.k===k)bs=bs.filter(n=>n!==old.b);
  const b=pick(bs);
  const xs=id===9?[-k,k]:id===10?(dir==='up'?[k,2*k,3*k,4*k]:[-k,0,k,2*k]):[];
  return {id,dir,kind,b,r,k,xs};
}
const cleanEquation=p=>{
  const a=Math.abs(p.r), coefficient=p.k===1?(a===1?'':String(a)):'<span class="fr"><b>'+a+'</b><b>'+p.k+'</b></span>';
  const slope=(p.r<0?'−':'')+coefficient+'x';
  const term=!p.r?disp(p.b):slope+(p.b<0?' − '+Math.abs(p.b):p.b>0?' + '+p.b:'');
  const node=tx('div','bigeq','y = '+term);
  const speech=p.r?(p.r<0?'negative ':'')+(p.k===1?(a===1?'':a+' '):a+' over '+p.k+' ')+'x'+(p.b<0?' minus '+Math.abs(p.b):p.b>0?' plus '+p.b:''):String(p.b);
  node.setAttribute('role','img');node.setAttribute('aria-label','y equals '+speech);return node;
};
function fluencyVisual(p,host,lesson=false){
  if(p.kind==='eq'){host.append(cleanEquation(p));return;}
  if(p.kind==='table'){
    const t=Tbl({rows:PT.fluencyRows(p)});host.append(t);
    if(!lesson)host.guideTable=t;
    else{t.bracket('y',0,1,'+2');t.bracket('x',0,1,'+1');}
    return;
  }
  const g=Graph({zoom:true}), [[x,y],[x2,y2]]=PT.fluencyRows(p);host.append(g.el);
  g.line(p.r/p.k,p.b);g.point(x,y);g.point(x2,y2);
  if(!lesson)host.guideGraph={g,points:[[x,y],[x2,y2]]};
  if(lesson){g.arrow(x,y,x,y2,'y',{label:disp(y2-y),tag:'lesson-y'});g.arrow(x,y2,x2,y2,'x',{label:String(x2-x),tag:'lesson-x'});g.ring(0,p.b).classList.add('pt-lesson-b');}
  const alt=tx('details','pt-describe');
  alt.append(tx('summary','','Read the graph coordinates'),tx('p','','Marked points: '+P(x,y)+' and '+P(x2,y2)+'.'));
  host.append(alt);
}
const sceneNames={plant:'Plant growing',save:'Saving money',xp:'Earning game points',pool:'Pool filling',snow:'Snow piling up',hike:'Climbing a hill',pizza:'Pizza delivery',candle:'Candle burning down',card:'Gift card spending',tank:'Tank draining',ride:'Using ride tickets',melt:'Snow melting',drone:'Drone descending'};
const story=(p)=>storyEl(mk(CK(p.ctx),p.name,p.b,p.r,p.k));
function tx(t,c,html){return el(t,c,html);}
function button(label,fn,secondary=false){const b=tx('button',secondary?'big sec':'big');b.type='button';b.textContent=label;b.onclick=fn;return b;}
function changeView(){stopFilm();root.innerHTML='';window.scrollTo(0,0);const s=active();$('#xp').textContent=(s?.i??0)+' / '+(s?.q.length??PT.plan.length);}
function current(){return active()?.q[active().i];}
function note(message,cls=''){const p=tx('p','pt-fb '+cls);p.textContent=message;p.setAttribute('role','status');return p;}
function heading(h){const t=tx('h1','pt-heading');t.textContent=h;t.tabIndex=-1;return t;}
function focusHeading(element){element.focus({preventScroll:true});}
function header(mode){
  const e=tx('div','pt-meta');const t=active();
  e.append(tx('span','chip on','Question '+(t.i+1)+' of '+t.q.length),tx('span','chip',mode),button('Pause & save',home,true));
  const progress=tx('progress','pt-progress');progress.max=t.q.length;progress.value=t.i;progress.setAttribute('aria-label','Practice-test progress');
  root.append(e,progress);
}
function home(){
  changeView();
  const hero=tx('div','hero',SUN+'<div><h1>Linear <span>Practice Test</span></h1><p>KC 8.2.4 · Graphs · Tables · Equations · Stories</p></div>');root.append(hero);
  const deck=tx('section','card pt-card','<h2>Show what you know</h2><p>29 mixed questions · No timer</p><p>Tap a blank. Use the number pad. Two misses? Watch a mini-lesson.</p>');
  const s=S.test;
  if(s&&s.i<s.q.length)deck.append(button('Resume question '+(s.i+1),()=>begin()));
  else if(s)deck.append(button('See results',results));
  else deck.append(button('Start practice test',()=>begin()));
  root.append(deck,tx('h2','pt-section','What’s on the test'));
  const grid=tx('div','grid');
  PT.topics.forEach((t,i)=>{
    const n=PT.plan.filter(k=>k[0]===i+1).length;
    grid.append(tx('article','lv','<span class="n">SKILL '+(i+1)+'</span><span class="ic" aria-hidden="true">'+t.icon+'</span><span class="nm">'+t.name+'</span><span class="pt-muted">'+n+(n===1?' question':' questions')+'</span>'));
  });
  root.append(grid,tx('p','foot','Progress stays in this browser. No login and nothing is sent.'));
}
function touchPad(){
  const slots=[],updates=[];let current=null;
  const pad=tx('aside','card pt-keypad'),keys=tx('div','pt-keys');
  pad.setAttribute('aria-label','Onscreen number pad');
  const target=tx('div','pt-target','Tap a blank');
  const sync=()=>{
    slots.forEach(s=>{
      const enabled=!s.locked&&(!s.available||s.available());
      s.btn.disabled=!enabled;
      const active=s===current&&enabled&&!s.btn.closest('details:not([open])');
      const value=s.read();
      s.btn.classList.toggle('pt-selected',active);
      s.btn.setAttribute('aria-pressed',String(active));
      s.btn.classList.toggle('pt-empty',!value);
      s.value.textContent=value?disp(value):active?'':'＿';
      s.btn.setAttribute('aria-label',s.label+(value?', '+disp(value):', blank'));
    });
    keys.querySelectorAll('button').forEach(n=>n.disabled=!current||current.btn.disabled);
    target.textContent=current?(current.short||current.label):'Tap a blank';
    pad.hidden=!slots.some(s=>!s.btn.closest('details:not([open])')&&!s.locked);updates.forEach(fn=>fn());
  };
  const ready=s=>s&&!s.btn.disabled&&!s.btn.closest('details:not([open])');
  let listener=null;
  function select(s,scroll=false){
    if(!ready(s))return;
    current=s;sync();if(listener)listener(s.short||s.label);
    if(scroll){s.btn.focus({preventScroll:true});s.btn.scrollIntoView({block:'nearest'});}
  }
  function edit(k){
    if(!ready(current))return;
    let v=String(current.read()||'');
    if(k==='next'){
      const i=slots.indexOf(current),next=[...slots.slice(i+1),...slots.slice(0,i)].find(ready);
      if(next)select(next,true);return;
    }
    if(k==='back')v=v.slice(0,-1);
    else if(k==='clear')v='';
    else if(k==='neg')v=v.startsWith('-')?v.slice(1):'-'+v;
    else if(k==='.') {if(!v.includes('.'))v+=(v===''?'0.':v==='-'?'0.':'.');}
    else if(v.replace(/[-.]/g,'').length<7)v=v==='0'?k:v==='-0'?'-'+k:v+k;
    current.write(v);sync();
  }
  const keyList=['7','8','9','back','4','5','6','clear','1','2','3','neg','0','.','next'];
  const symbols={back:'⌫',clear:'Clear',neg:'( − )',next:'Next blank'};
  const keyNames={back:'Backspace',clear:'Clear blank',neg:'Change sign',next:'Next blank','.':'Decimal point'};
  keyList.forEach(k=>{
    const b=tx('button','pt-key'+(k==='next'?' pt-key-next':k==='neg'?' pt-key-neg':''),symbols[k]||k);
    b.type='button';b.setAttribute('aria-label',keyNames[k]||k);b.onclick=()=>edit(k);keys.append(b);
  });
  pad.append(target,keys);
  return {pad,sync,onSync(fn){updates.push(fn);},watch(fn){listener=fn;},init(){
    sync();const first=slots.find(s=>ready(s)&&!s.read())||slots.find(ready);if(first)select(first);
  },add(btn,config){
    const value=tx('span','pt-blank-value');
    value.setAttribute('aria-hidden','true');
    btn.append(value);
    const s={btn,value,...config};slots.push(s);
    btn.onclick=()=>select(s);
    btn.onfocus=()=>{if(current!==s)select(s);};
    btn.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault();select(s);const form=btn.closest('form');if(form?.canCheck?.())form.requestSubmit();else edit('next');return;}
      if(/^\d$/.test(e.key)||['-','.','Backspace','Delete'].includes(e.key)){
        e.preventDefault();select(s);edit({'-':'neg',Backspace:'back',Delete:'clear'}[e.key]||e.key);
      }
    };
  }};
}
function slot(o,k,keypad,label,cls='',options={}){
  const n=tx('button','box pt-blank '+cls);n.type='button';
  keypad.add(n,{label,short:options.short,available:options.available,locked:o.solved,
    read:()=>o.d[k]??'',write:v=>{o.d[k]=v;save();}});
  return n;
}
function choices(o,k,label,items,pad=null,available=null){
  const group=tx('div','pt-choice-group');const title=tx('span','pt-label',label);const line=tx('div','pt-choice-row');
  const buttons=items.map(([id,text])=>{
    const b=button(text,()=>{o.d[k]=id;buttons.forEach(([key,bt])=>bt.setAttribute('aria-pressed',String(key===id)));save();},true);
    b.classList.add('pt-option');b.setAttribute('aria-pressed',String(o.d[k]===id));b.disabled=!!o.solved;
    return [id,b];
  });if(available&&pad)pad.onSync(()=>buttons.forEach(([,b])=>b.disabled=!!o.solved||!available()));line.append(...buttons.map(x=>x[1]));group.append(title,line);return group;
}
const storyCardWords={
  plant:['🌱','Plant','inch','inches','day','Grows','Shrinks'],
  money:['💰','Savings','dollar','dollars','week','Adds','Spends'],
  tank:['🚰','Water tank','gallon','gallons','minute','Gains','Loses'],
  game:['🎮','Game score','point','points','round','Earns','Loses'],
  snow:['❄️','Snow','inch','inches','hour','Gains','Loses'],
  drone:['🚁','Drone height','foot','feet','second','Rises','Drops']
};
function storyCards(o){
  const box=tx('fieldset','pt-story-pick'),legend=tx('legend','','Which stories match?'),line=tx('div','pt-story-grid');
  box.append(legend,tx('p','pt-story-instruction','Select all that apply.'),line);
  const buttons=o.p.storyCards.map(c=>{
    const [emoji,name,one,many,step,up,down]=storyCardWords[c.id],qty=Math.abs(c.r);
    const b=tx('button','pt-story-choice');b.type='button';b.disabled=!!o.solved;
    const badge=tx('span','pt-story-check');badge.setAttribute('aria-hidden','true');
    const words=tx('span','pt-story-copy');
    words.append(tx('strong','',emoji+' '+name),tx('span','','Starts at '+c.b+' '+(c.b===1?one:many)+'.'),
      tx('span','',(c.r>0?up:down)+' '+qty+' '+(qty===1?one:many)+' '+(c.k===1?'each '+step:'every '+c.k+' '+step+'s')+'.'));
    b.append(badge,words);line.append(b);
    b.onclick=()=>{if(o.solved)return;const sel=new Set(o.d.stories??[]);if(sel.has(c.id))sel.delete(c.id);else sel.add(c.id);o.d.stories=[...sel];paint();save();};
    return {b,c,badge};
  });
  function paint(){buttons.forEach(({b,c,badge})=>{const on=o.d.stories?.includes(c.id)||false;b.setAttribute('aria-pressed',String(on));badge.textContent=on?'✓':'';});}
  paint();return box;
}
const valid=(d,k)=>Number.isFinite(PT.number(d[k]));
function fractionSlots(o,pad,available){
  const box=tx('div','pt-frac'),a=tx('div','pt-frac-row'),b=tx('div','pt-frac-row');
  a.append(slot(o,'mn',pad,'Slope fraction, Δy on top','by',{short:'Fraction · top',available}),tx('span','cy','Δy'));
  b.append(slot(o,'md',pad,'Slope fraction, Δx below','bx',{short:'Fraction · bottom',available:()=>available()&&valid(o.d,'mn')}),tx('span','cx','Δx'));
  box.append(a,tx('div','pt-frac-bar'),b);return box;
}
function changeTile(o,k,pad){
  const y=k==='dy',tile=tx('div','pt-change-tile'),label=tx('div','pt-change-label '+(y?'cy':'cx'),y?'↕ Δy':'↔ Δx');
  const box=slot(o,k,pad,y?'Δy, change in y':'Δx, change in x',y?'by':'bx',
    {short:y?'Δy · change in y':'Δx · change in x',available:()=>y||valid(o.d,'dy')});
  tile.append(label,box);return tile;
}
const mathText=(s,c='')=>tx('span','pt-symbol '+c,s);
function answerTable(p,o,pad){const table=tx('table','pt-table'),caption=tx('caption','',CK(p.ctx).xp+' → '+CK(p.ctx).y);
  table.append(caption);const thead=tx('thead','','<tr><th scope="col" class="cx">x</th><th scope="col" class="cy">y</th></tr>');table.append(thead);const t=tx('tbody');
  PT.tableXs(p).forEach((v,i)=>{const r=tx('tr'),x=tx('th','',disp(v));x.scope='row';const cell=tx('td');cell.append(slot(o,'y'+i,pad,'y when x = '+disp(v),'by'));r.append(x,cell);t.append(r);});
  table.append(t);return table;
}
function plotAnswer(p,o,locked,pad){
  const c=tx('div','pt-plot'),g=Graph({xl:CK(p.ctx).xp,yl:CK(p.ctx).y,zoom:true});c.append(g.el);
  const pointControls=tx('div','pt-points'),line=note('', 'hint');
  const undo=button('Undo last point',()=>{o.d.g?.pop();refresh();save();},true);
  const coords=tx('details','pt-plot-alt'),xy=tx('div','pt-coordinate'),d={d:{},solved:locked};
  coords.append(tx('summary','','Use (x, y) blanks'));
  xy.append(mathText('('),slot(d,'x',pad,'x coordinate','bx'),mathText(','),slot(d,'y',pad,'y coordinate','by'),mathText(')'));
  const add=button('Plot point',()=>{
    if(!valid(d.d,'x')||!valid(d.d,'y')){line.textContent='Fill in x and y.';return;}
    if(plot(PT.number(d.d.x),PT.number(d.d.y))){d.d.x='';d.d.y='';pad.sync();}
  },true);
  coords.append(xy,add);coords.ontoggle=()=>pad.init();
  function plot(x,y){
    if(locked)return false;
    if(!Number.isInteger(x)||!Number.isInteger(y)||Math.max(Math.abs(x),Math.abs(y))>10){line.textContent='Use whole-number coordinates from −10 to 10.';return false;}
    (o.d.g??=[]);
    if(o.d.g.some(v=>v[0]===x&&v[1]===y)){line.textContent='That point is already plotted. Choose a different point.';return false;}
    if(o.d.g.length===2){line.textContent='Two points are plotted. Check them or undo the last point.';return false;}
    o.d.g.push([x,y]);refresh();save();return true;
  }
  function refresh(){
    g.el.querySelector('.P').replaceChildren();(o.d.g||[]).forEach(([x,y])=>g.point(x,y));
    line.textContent=o.d.g?.length?'Plotted: '+o.d.g.map(([x,y])=>P(x,y)).join(' and '):'Tap two points on the grid.';
    undo.disabled=!(o.d.g?.length);
  }
  if(!locked){
    g.onTap=plot;pointControls.append(undo,coords);c.append(line,pointControls);
  }else c.append(line);
  if(locked&&PT.points(p,o.d))g.line(p.r/p.k,p.b);
  refresh();return c;
}
function source(p,board){
  if(p.id>=9){fluencyVisual(p,board);return;}
  if(![2,3,8].includes(p.id)){board.append(story(p));return;}
  if(p.id===2){board.guideTable=Tbl({rows:PT.slopeRows(p)});board.append(board.guideTable);}
  else if(p.id===8&&p.kind==='table')board.append(Tbl({rows:PT.tableXs(p).map((x,i)=>[x,PT.tableYs(p)[i]])}));
  else if(p.id===8&&p.kind==='eq')board.append(tx('div','bigeq',eqHTML({rise:p.r,run:p.k,b:p.b})));
  else {
    const g=Graph({zoom:true});board.append(g.el);
    const pair=p.id===3?PT.graphPair(p):[[0,p.b],[p.k,p.b+p.r]];
    const [a,b]=pair;
    g.line(p.r/p.k,a[1]-p.r/p.k*a[0]);pair.forEach(([x,y])=>g.point(x,y));if(p.id===3)board.guideGraph={g,points:pair};
    const alt=tx('details','pt-describe');alt.append(tx('summary','','Read the marked coordinates'),tx('p','',P(...a)+' and '+P(...b)));board.append(alt);
  }
}
function part(name){const f=tx('fieldset','card pt-part');f.append(tx('legend','',name));return f;}
function answers(o,form,locked,pad){
  const p=o.p;
  if(p.id===1||[2,3,6,7,9,10,11].includes(p.id)){
    const equation=[6,7].includes(p.id),withB=equation||p.id===1||p.id>=9;
    const f=part(equation?'Equation':'Slope'+(withB?' & start':''));
    const g=tx('div','pt-fill-math'),signedChange=tx('div','pt-change-pair');
    const gates=!o.solved||p.visualSteps||p.id===1;
    if(p.id>=9)PT.fractionDraft(o.d);
    if(gates){signedChange.append(changeTile(o,'dy',pad),changeTile(o,'dx',pad));f.append(signedChange);}
    const changesReady=()=>!gates||(valid(o.d,'dy')&&valid(o.d,'dx')&&PT.number(o.d.dx)!==0);
    if(p.id!==1||o.p.visualSteps){
      g.append(mathText(equation?'y =':'m ='),fractionSlots(o,pad,changesReady));
      if(equation)g.append(mathText('x +'));
    }
    const fractionReady=()=>changesReady()&&((p.id===1&&!p.visualSteps)||(valid(o.d,'mn')&&valid(o.d,'md')&&PT.number(o.d.md)!==0));
    if(withB){
      const intercept=tx('div','pt-intercept');
      if(!equation)intercept.append(mathText('b =','cb'));
      intercept.append(slot(o,'b',pad,'Y-intercept b','bb',{short:'b · start',available:fractionReady}));g.append(intercept);
    }
    f.append(g);
    if(p.id===7)f.classList.add('pt-after-graph');form.append(f);
  }
  if([4,7].includes(p.id)){const f=part('Table');f.append(answerTable(p,o,pad));form.prepend(f);}
  if([5,7].includes(p.id)){const f=part('Graph');f.append(plotAnswer(p,o,locked,pad));if(p.id===7)form.insertBefore(f,form.querySelector('.pt-after-graph'));else form.append(f);}
  if(p.id===8){
    PT.signedStoryDraft(p,o.d,o.solved);PT.multiStoryDraft(p,o.d,o.solved);
    const f=part('Story builder'),blanks=tx('div','pt-story-blanks'),change=tx('div','pt-signed-rate');
    const start=tx('div','pt-fill-math');
    const dy=slot(o,'dy',pad,'Δy, signed change in y','by',{short:'Δy · signed change'});
    const dx=slot(o,'dx',pad,'Δx, change in x','bx',{short:'Δx · for every',available:()=>valid(o.d,'dy')});
    change.append(mathText('Δy =','cy'),dy,mathText('for every'),dx,mathText('Δx','cx'));
    start.append(mathText('Starts at'),slot(o,'b',pad,'Starting amount','bb',{short:'b · start',available:()=>valid(o.d,'dy')&&valid(o.d,'dx')}));
    const phrasing=choices(o,'rate','Say it in words',PT.storyRateChoices(p),pad,()=>valid(o.d,'dy')&&valid(o.d,'dx'));
    blanks.append(change,phrasing,start);
    f.append(blanks,storyCards(o));
    form.append(f);
  }
}
// The example uses different numbers and preserves the problem and its draft.
function example(p){
  if(p.id>=9){
    const b=p.b===-3?-4:-3;
    const f=tx('div','pt-lesson-visual');
    fluencyVisual({...p,b,r:2,k:1,xs:p.kind==='graph'?[-1,2]:[1,2,3,4]},f,true);
    const mHelp={
      graph:['Read the line from left to right. From '+P(-1,b-2)+' to '+P(2,b+4)+', y goes up 6 and x goes right 3.','Slope is Δy ÷ Δx = 6 ÷ 3 = 2.','Find where the line crosses the y-axis, where x = 0. The crossing is (0, '+disp(b)+'), so b = '+disp(b)+'.'],
      table:['Pick the first two rows. The x-values increase by 1, and the y-values increase by 2.','Slope is Δy ÷ Δx = 2 ÷ 1 = 2.','There’s no x = 0 row. Step back from x = 1 to x = 0: subtract 2 from '+disp(b+2)+'. Now y = '+disp(b)+', so b = '+disp(b)+'.'],
      eq:['The equation is in the form y = mx + b.','The number multiplying x is 2, so m = 2.','The constant includes its sign. Substituting x = 0 leaves '+disp(b)+', so b = '+disp(b)+'.']
    };
    return {f,steps:mHelp[p.kind]};
  }
  const down=p.r<0,r=down?-3:3,k=2,b=(down?8:2)+(p.b===(down?8:2)&&p.r===r&&p.k===k?1:0),y=b+r,other=y+r;
  const equation='y = '+disp(r)+'/2 x + '+b;
  const fixture=mk(CK(down?'card':'plant'),'Maya',b,r,k);
  const f=tx('div','pt-lesson-visual');
  if(p.id===2||p.id===4||p.id===7||p.kind==='table')f.append(Tbl({rows:[[0,b],[2,y],[4,other]]}));
  if([3,5,7].includes(p.id)||p.kind==='graph'){
    const g=Graph({zoom:true});g.line(r/k,b);g.point(0,b);g.point(2,y);g.arrow(0,b,0,y,'y',{label:signed(r),tag:'lesson-y'});g.arrow(0,y,2,y,'x',{label:'+2',tag:'lesson-x'});f.append(g.el);
  }
  if(p.id===8&&p.kind==='eq'||p.id===6||p.id===7)f.append(tx('div','bigeq',eqHTML({rise:r,run:k,b})));
  if([1,4,5,6,7].includes(p.id))f.prepend(storyEl(fixture));
  const steps={
    1:['Find the amount before anything happens. Here, the starting amount is '+b+'.','The amount changes by '+Math.abs(r)+'. '+(down?'Spending goes down, so Δy = −3.':'Growth goes up, so Δy = +3.'),'That change takes 2 units of x, so Δx = 2.'],
    2:['Pick two rows: (0, '+b+') and (2, '+y+').','Subtract the y-values: '+disp(y)+' − '+b+' = '+disp(r)+'.','Subtract the x-values in the same order: 2 − 0 = 2. Slope = '+disp(r)+'/2.'],
    3:['Read the marked points left to right: (0, '+b+') and (2, '+y+').','Move '+(down?'down':'up')+' 3 squares. The vertical change is '+disp(r)+'.','Move right 2 squares. Slope = Δy ÷ Δx = '+disp(r)+'/2.'],
    4:['At x = 0, write the starting amount: '+b+'.','From x = 0 to x = 2, '+(down?'subtract':'add')+' 3. The next y-value is '+y+'.','Another 2 units in x means another change of '+disp(r)+'. At x = 4, y = '+other+'.'],
    5:['Plot the start where x = 0: (0, '+b+').','Move '+(down?'down':'up')+' 3 and right 2. Plot where you land: (2, '+y+').','The two points define the line. The turning corner isn’t an answer point.'],
    6:['The rate is signed: Δy = '+disp(r)+' and Δx = 2.','Put '+disp(r)+'/2 in front of x. That’s the slope, m.','Add the starting amount '+b+' as b. The equation is '+equation+'.'],
    7:['Collect the same three facts once: b = '+b+', Δy = '+disp(r)+', Δx = 2.','The table and graph use the same pairs: (0, '+b+'), (2, '+y+'), and (4, '+other+').','The equation uses the same rate and start: '+equation+'.'],
    8:['Read the signed change: '+disp(r)+'.','The change happens every 2.','Match the start, change, and how often. More than one story can fit.']
  }[p.id];
  return {f,steps};
}
function miniLesson(q){
  q.lesson=true;save();changeView();header('Mini-lesson');
  const h=heading(topic(q.p).name), box=tx('section','card pt-card');
  box.append(h,tx('p','pt-muted','Different numbers, same skill. Your original work is saved.'));
  const {f,steps}=example(q.p);
  const nav=tx('div','pt-lesson-action'),formula=tx('div','pt-lesson-formula');
  const cue=note('','pt-lesson-step');let step=0;
  const p=q.p,fluency=p.id>=9,down=p.r<0;
  const b=fluency?(p.b===-3?-4:-3):(down?8:2)+(p.b===(down?8:2)&&p.r===(down?-3:3)&&p.k===2?1:0);
  const r=fluency?2:down?-3:3,k=fluency?1:2;
  const concise=fluency?[
    p.kind==='eq'?'Look at the number next to x.':'Move up or down first: Δy.',
    p.kind==='eq'?'That number is m.':'Move right: Δx. Make the fraction.',
    p.kind==='graph'?'Find the crossing at x = 0.':p.kind==='table'?'Step back to x = 0.':'The number on its own is b.'
  ]:null;
  const prev=button('Back one step',()=>{step--;paint();},true);
  const next=button('Next lesson step',()=>{step++;paint();});
  function paint(){
    const actual=Math.min(step,steps.length-1);step=actual;
    cue.textContent=concise?.[actual]??steps[actual];
    f.dataset.step=String(actual);
    formula.replaceChildren();
    if([1,2,3,6,7,9,10,11].includes(p.id)){
      const dy=fluency&&p.kind==='graph'?6:r,dx=fluency&&p.kind==='graph'?3:k;
      const frac=tx('span','fr pt-token');frac.append(tx('b','cy',disp(dy)));
      frac.append(tx('b','cx',actual>=1?String(dx):'＿'));
      formula.append(tx('span','cy pt-token','Δy = '+disp(dy)));
      if(actual>=1)formula.append(tx('span','cx pt-token','Δx = '+String(dx)),tx('span','','→ m ='),frac);
      if(actual===steps.length-1&&![2,3].includes(p.id))formula.append(tx('span','cb pt-token','b = '+disp(b)));
    }else if(p.id===8){
      formula.append(tx('span','cy pt-token','Δy = '+disp(r)));
      if(actual>=1)formula.append(tx('span','pt-token','for every'),tx('span','cx pt-token','Δx = '+k));
      if(actual>=2)formula.append(tx('span','pt-token','→ '+(r<0?'Down':'Up')+' by '+Math.abs(r)+' for every '+k));
    }else{formula.append(tx('span','pt-token','Step '+(actual+1)+' / '+steps.length));}
    prev.disabled=actual===0;next.disabled=actual===steps.length-1;
  }
  nav.append(prev,next);box.append(f,formula,cue,nav);paint();
  const actions=tx('div','pt-actions');
  if(!q.recheck?.solved){
    actions.append(button('Try a fresh question',()=>{q.seen=true;if(!q.recheck)q.recheck={p:createQuestion([q.p.id,q.p.dir,q.p.kind],active().i+1,q.p),d:{},wrong:0,first:null,solved:false,last:''};save();question(true);}));
  }
  actions.append(button('Back to my work',()=>{q.seen=true;save();question();},true));
  const film=button('Watch the original animated lesson',()=>{
    if(film.getAttribute('aria-expanded')==='true'){stopFilm();host.replaceChildren();film.setAttribute('aria-expanded','false');return;}
    film.setAttribute('aria-expanded','true');playFilm(host,FILMS[q.p.id]);
  },true);
  film.setAttribute('aria-expanded','false');
  const host=tx('div','pt-film');box.append(actions);if(FILMS[q.p.id])box.append(film,host);root.append(box);focusHeading(h);
}
function results(){
  if(!active()||active().i<active().q.length){home();return;}
  changeView();const t=active(), stats=PT.summary(t);const first=t.q.filter(q=>q.first===true).length,assisted=t.q.filter(q=>q.lesson).length,recovered=t.q.filter(q=>q.recheck?.solved).length;
  const h=heading('Practice test complete');const c=tx('section','card pt-card');c.append(h,tx('p','pt-result','<strong>'+first+' / '+t.q.length+'</strong> correct on the first try'),tx('p','pt-muted',(t.q.length===PT.core.length?'All eight original skills covered. ':'All practice test skills covered. ')+'Mini-lessons opened: '+assisted+'. Fresh follow-ups solved: '+recovered+'.'),button('Start a fresh test',()=>begin(true)),button('Practice test home',home,true));root.append(c);
  const grid=tx('div','grid');stats.forEach(a=>grid.append(tx('article','lv','<span class="ic" aria-hidden="true">'+a.icon+'</span><span class="nm">'+a.name+'</span><span>'+a.first+'/'+a.total+' first try</span><span class="pt-muted">'+(a.first===a.total?'Ready to keep practicing':a.lessons?'Review this skill · '+a.lessons+' mini-lesson'+(a.lessons===1?'':'s'):'Review this skill')+'</span>')));
  root.append(tx('h2','pt-section','Results by skill'),grid);focusHeading(h);
}
function simplifyCard(d) {
  const r=PT.simplifySlope(d);if(!r)return null;
  const {top,bottom,factor,reducedTop,reducedBottom}=r;
  const box=tx('section','pt-simplify card');
  box.setAttribute('aria-label','Slope simplification');
  const title=tx('div','pt-simplify-title','Same slope, simpler form');
  const math=tx('div','pt-simplify-math');
  function fraction(t,b,op=''){
    const f=tx('span','pt-simplify-frac');
    const row=(v,cl)=>{const n=tx('span',cl,disp(v));if(op)n.append(tx('span','pt-simplify-div',op));return n;};
    f.append(row(t,'cy'),tx('span','pt-frac-bar'),row(b,'cx'));
    return f;
  }
  math.append(tx('span','','m ='),fraction(top,bottom));
  if(factor!==1)math.append(tx('span','pt-simplify-middle','='));
  if(factor!==1){
    const step=fraction(top,bottom,' ÷ '+disp(factor));step.classList.add('pt-simplify-middle');math.append(step);
  }
  const eq=tx('span','pt-simplify-result','='),answer=reducedBottom===1?tx('span','cg',disp(reducedTop)):fraction(reducedTop,reducedBottom);
  answer.classList.add('pt-simplify-result');math.append(eq,answer);
  const explanation=tx('p','pt-mini-hint',factor!==1?'Divide the top and bottom by '+disp(factor)+'.':'A number over 1 is a whole number.');
  const replay=button('Replay',()=>play(),true);replay.classList.add('pt-simplify-replay');replay.setAttribute('aria-label','Replay slope simplification');
  function play(){box.classList.remove('pt-simplify-playing');void box.offsetWidth;box.classList.add('pt-simplify-playing');}
  box.append(title,math,explanation,replay);
  box.play=play;return box;
}
function question(recheck=false,justChecked=false){
  if(!active()){home();return;}
  if(active().i>=active().q.length){results();return;}
  const q=current(),o=recheck?q.recheck:q;
  if(!o){question();return;}
  if(!recheck&&q.lesson&&!q.seen&&!q.solved){miniLesson(q);return;}
  changeView();header(recheck?'Fresh question':'Practice test');
  const p=o.p,t=topic(p),h=heading(t.name), copy=tx('p','pt-prompt');
  if(!o.solved&&[1,2,3,6,7,9,10,11].includes(p.id))p.visualSteps=true;
  copy.textContent=p.id===10?'Use the first two rows. Find m and b.':topicPrompt[p.id-1];
  root.append(h,copy);
  if(recheck)root.append(tx('p','pt-muted','Same skill. New numbers.'));
  const board=tx('div','pt-source');source(p,board);
  const station=tx('div','pt-station'+([2,3,8,9,10,11].includes(p.id)?' pt-station-side':''));
  root.append(station);station.append(board);
  const form=tx('form','pt-form');form.noValidate=true;form.canCheck=()=>!o.solved&&PT.complete(p,o.d);
  const area=tx('div','pt-answer-area'),work=tx('div','pt-work'),pad=touchPad();
  answers(o,work,o.solved,pad);area.append(work);
  pad.watch(label=>{
    const key=label.startsWith('Δy')?'dy':label.startsWith('Δx')?'dx':label.startsWith('b')?'b':'';
    board.dataset.guide=key;
    if(board.guideTable){
      const t=board.guideTable;t.querySelectorAll('.brk').forEach(n=>n.remove());
      if(key==='dy'||key==='dx')t.bracket('y',0,1,'?');
      if(key==='dx')t.bracket('x',0,1,'?');
    }
    if(!board.guideGraph)return;
    const {g,points:[[x,y],[x2,y2]]}=board.guideGraph;
    g.rm('pt-guide');g.rm('pt-axis');g.el.querySelectorAll('.pt-axis-guide').forEach(n=>n.remove());
    if((key==='dy'||key==='dx')&&y!==y2)g.arrow(x,y,x,y2,'y',{dash:true,tag:'pt-guide'});
    if(key==='dx')g.arrow(x,y2,x2,y2,'x',{dash:true,tag:'pt-guide'});
    if(key==='b')g.arrow(0,-9,0,9,'y',{dash:true,tag:'pt-axis'}).classList.add('pt-axis-guide');
  });
  if(!o.solved)area.append(pad.pad);form.append(area);
  const fb=note(o.solved?'Correct.':(!recheck&&q.recheck?.solved?'Fresh question solved. You can finish this one or continue.':''),o.solved?'good':'');form.append(fb);
  const actions=tx('div','pt-actions');
  const simplification=o.solved?simplifyCard(o.d):null;
  if(simplification)form.append(simplification);
  if(o.solved){

    if(recheck)actions.append(button('Back to original question',()=>question()));
    else actions.append(button(active().i===active().q.length-1?'See results':'Next question',advance));
  }else{
    const chk=button('Check answer',()=>{});chk.type='submit';actions.append(chk);
    form.onsubmit=e=>{
      e.preventDefault();if(recheck&&q.recheck!==o||!recheck&&current()!==q)return;
      if(([1,2,3,6,7].includes(p.id)||p.id>=9)&&PT.number(o.d.dx)===0){fb.className='pt-fb bad';fb.textContent='Δx can’t be zero here.';return;}
      if(([1,2,3,6,7].includes(p.id)||p.id>=9)&&PT.number(o.d.md)===0){fb.className='pt-fb bad';fb.textContent='The bottom of the slope fraction cannot be zero.';return;}
      const v=PT.evaluate(o);save();
      if(v==='incomplete'){fb.className='pt-fb bad';fb.textContent='Fill in all parts before checking.';}
      else if(v==='repeat'){fb.className='pt-fb hint';fb.textContent='Change your answer before trying again.';}
      else if(v==='correct'){sfx.ok();question(recheck,true);}
      else if(v==='lesson'&&!recheck){sfx.bad();miniLesson(q);}
      else if(v==='lesson'||v==='wrong'){
        sfx.bad();fb.className='pt-fb bad';const parts=Object.entries(PT.status(p,o.d).parts).filter(([,v])=>!v).map(([k])=>k);
        fb.textContent=parts.length>1?'Not yet. Recheck: '+parts.join(', ')+'.':'Not yet. Recheck your '+parts[0]+'.';
      }
    };
  }
  if(q.lesson)actions.append(button('Review mini-lesson',()=>miniLesson(q),true));
  if(!recheck&&!o.solved&&q.seen&&q.recheck?.solved)actions.append(button('Continue after fresh check',advance,true));
  if(!recheck&&!o.solved&&q.seen&&!q.recheck?.solved&&q.lesson)actions.append(button('Try fresh question',()=>{if(!q.recheck)q.recheck={p:createQuestion([q.p.id,q.p.dir,q.p.kind],active().i+1,q.p),d:{},wrong:0,first:null,solved:false,last:''};save();question(true);},true));
  if(recheck&&!o.solved)actions.append(button('Back to original question',()=>question(),true));
  form.append(actions);station.append(form);pad.init();focusHeading(h);
  if(simplification&&justChecked){simplification.play();simplification.scrollIntoView({block:'nearest'});}
}
function advance(){if(PT.advance(active())){save();question();}}
function sync(){
  for(const [id,key] of [['#sfxBtn','sfx'],['#musBtn','mus']]){
    $(id).classList.toggle('off',!S[key]);$(id).setAttribute('aria-pressed',String(!!S[key]));
  }
}
$('#homeBtn').onclick=home;
$('#sfxBtn').onclick=()=>{S.sfx=+!S.sfx;save();sync();sfx.tap();};
$('#musBtn').onclick=()=>{S.mus=+!S.mus;save();sync();musSync();};
S.test=PT.migrate(S.test,createQuestion);save();
sync();home();
