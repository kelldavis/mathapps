'use strict';
const PT = (() => {
  const topics = [
    {name:'Start & Change',icon:'📖'},
    {name:'Slope from a Table',icon:'🧮'},
    {name:'Slope from a Graph',icon:'📈'},
    {name:'Story → Table',icon:'📋'},
    {name:'Story → Graph',icon:'📍'},
    {name:'Story → Equation',icon:'✏️'},
    {name:'Boss: All Three',icon:'👑'},
    {name:'Make a Story',icon:'💬'},
    {name:'Graph → m and b',icon:'📈'},
    {name:'Table → m and b',icon:'🧮'},
    {name:'Equation → m and b',icon:'✏️'}
  ];
  const core = [
    [1,'up'],[2,'down'],[4,'up'],[3,'up'],[8,'down','eq'],[6,'up'],[5,'down'],[8,'up','table'],[7,'up'],[8,'down','graph'],
    [1,'down'],[3,'down'],[5,'up'],[2,'up'],[8,'up','eq'],[4,'down'],[6,'down'],[8,'down','table'],[7,'down'],[8,'up','graph']
  ];
  const fluency = [[9,'up','graph'],[10,'zero','table'],[11,'down','eq'],[9,'down','graph'],[10,'up','table'],[11,'up','eq'],[9,'zero','graph'],[10,'down','table'],[11,'zero','eq']];
  // Mix fluency into the same activity rather than saving it for a separate round.
  function weave(regular,practice) {
    const a=[...regular],b=[...practice],out=[];
    while(a.length||b.length){if(a.length)out.push(a.shift());if(a.length)out.push(a.shift());if(b.length)out.push(b.shift());}
    return out;
  }
  const plan = weave(core,fluency);
  function shuffled(rows,rng=Math.random) {
    const a=[...rows];
    for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  const randomPlan=(rng=Math.random)=>shuffled(plan,rng);
  function fractionDraft(d) {
    if(d.m!=null&&d.mn==null&&d.md==null){
      const [top,bottom]=String(d.m).replace(/−/g,'-').split('/').map(x=>x.trim());
      d.mn=top;d.md=bottom??(top?'1':'');
    }
    return d;
  }
  function slopeText(d) {
    if(d.mn==null&&d.md==null)return d.m;
    const v=slopeFraction(d);
    return Number.isFinite(v)?v:NaN;
  }
  const rise = p => p.r;
  const getY=(p,x)=>p.b+x*p.r/p.k;
  const fluencyRows=p=>p.xs.map(x=>[x,getY(p,x)]);

  function number(s) {
    const t=String(s??'').trim().replace(/−/g,'-');
    if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:\s*\/\s*[+-]?(?:\d+\.?\d*|\.\d+))?$/.test(t))return NaN;
    const [a,b='1']=t.split('/').map(k=>k.trim());
    return +b===0?NaN:+a/+b;
  }
  function is(s,v) {return Math.abs(number(s)-v)<1e-9;}
  function points(p,d,key='g') {
    const g=d[key];
    if(!Array.isArray(g)||g.length!==2)return false;
    if(g.some(k=>!Array.isArray(k)||k.length!==2||k.some(v=>!Number.isInteger(v)||Math.abs(v)>10)))return false;
    return g[0][0]!==g[1][0]&&g.every(([x,y])=>p.k*(y-p.b)===p.r*x);
  }
  const tableYs=p => [0,1,2,3].map(i=>p.b+i*p.r);
  const tableXs=p => [0,1,2,3].map(i=>i*p.k);
  const slopeRows=p=>Array.from({length:4},(_,i)=>[p.x0+p.k*p.factor*i,p.y0+p.r*p.factor*i]);
  const graphPair=p=>[[p.x0,p.y0],[p.x0+p.k,p.y0+p.r]];
  function slopeFraction(d,key='m') {
    const n=number(d[key+'n']), b=number(d[key+'d']);
    return b?n/b:NaN;
  }
  const changeIds=[2,3,6,7,9,10,11];
  function changes(p) {
    if(p.id===2)return {dy:p.r*p.factor,dx:p.k*p.factor};
    if(p.id===9||p.id===10){const [[x,y],[xx,yy]]=fluencyRows(p);return {dy:yy-y,dx:xx-x};}
    return {dy:p.r,dx:p.k};
  }
  function simplifySlope(d) {
    const top=number(d.mn),bottom=number(d.md);
    if(!Number.isSafeInteger(top)||!Number.isSafeInteger(bottom)||!bottom)return null;
    let g=Math.abs(top), rem=Math.abs(bottom);
    while(rem){[g,rem]=[rem,g%rem];}
    const factor=bottom<0?-g:g,reducedTop=top/factor,reducedBottom=bottom/factor;
    if(factor===1&&bottom!==1)return null;
    return {top,bottom,factor,reducedTop,reducedBottom};
  }
  function storyRateChoices(p) {
    const a=Math.abs(p.r),k=p.k,verb=p.r<0?'Down':'Up',other=p.r<0?'Up':'Down';
    const opts=[['match',verb+' by '+a+' for every '+k],['flip',other+' by '+a+' for every '+k],
      ['scale',verb+' by '+(a===k?a+1:k)+' for every '+(a===k?k:a)]];
    const shift=Math.abs(p.b+p.r+k)%opts.length;
    return [...opts.slice(shift),...opts.slice(0,shift)];
  }
  function buildStoryCards(p) {
    let seed=2166136261;
    for(const c of [p.name,p.ctx,p.kind,p.b,p.r,p.k].join(':'))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
    const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    const contexts=shuffled(['plant','money','tank','game','snow','drone'],rng).slice(0,4);
    const matchCount=rng()<.52?2:3;
    const variants=shuffled(['start','amount','interval','sign'],rng);
    return shuffled(contexts.map((id,i)=>{
      const c={id,b:p.b,r:p.r,k:p.k};
      if(i>=matchCount){
        const variant=variants[i-matchCount];
        if(variant==='start')c.b+=2;
        if(variant==='amount')c.r+=Math.sign(c.r);
        if(variant==='interval')c.k++;
        if(variant==='sign')c.r=-c.r;
      }
      return c;
    }),rng);
  }
  const matchingStoryIds=p=>(p.storyCards??buildStoryCards(p)).filter(c=>c.b===p.b&&c.r*p.k===p.r*c.k).map(c=>c.id);
  function sameSet(a,b) {
    return Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&a.every(v=>b.includes(v));
  }
  function multiStoryDraft(p,d,solved=false){
    if(!p.storyCards)p.storyCards=buildStoryCards(p);
    if(solved&&!Array.isArray(d.stories))d.stories=matchingStoryIds(p);
    return d;
  }
  function signedStoryDraft(p,d,solved=false) {
    if(!p.signedStory){
      p.signedStory=true;
      if(d.dir==='down'&&number(d.dy)>0)d.dy='-'+String(d.dy);
      if(solved)d.rate='match';
    }
    return d;
  }
  function status(p,d={}) {
    const parts={};
    if(p.visualSteps&&changeIds.includes(p.id)){const a=changes(p);parts['Δy']=is(d.dy,a.dy);parts['Δx']=is(d.dx,a.dx);}
    const eq=()=>Math.abs(slopeFraction(d)-p.r/p.k)<1e-9&&is(d.b,p.b);
    const table=()=>tableYs(p).every((v,i)=>is(d['y'+i],v));
    switch(p.id){
      case 1:parts['start & change']=is(d.b,p.b)&&is(d.dy,p.r)&&is(d.dx,p.k);if(p.visualSteps)parts.slope=Math.abs(slopeFraction(d)-p.r/p.k)<1e-9;break;
      case 2:case 3:parts.slope=Math.abs(slopeFraction(d)-p.r/p.k)<1e-9;break;
      case 4:parts.table=table();break;
      case 5:parts.graph=points(p,d);break;
      case 6:parts.equation=eq();break;
      case 7:parts.table=table();parts.graph=points(p,d);parts.equation=eq();break;
      case 9:case 10:case 11:parts.slope=is(slopeText(d),p.r/p.k);parts['y-intercept']=is(d.b,p.b);break;
      case 8:{
        const dir=p.r>0?'up':'down';
        if(p.signedStory){
          parts['Δy']=is(d.dy,p.r);parts['Δx']=is(d.dx,p.k);
          parts['rate wording']=d.rate==='match';
          parts.story=p.storyCards?is(d.b,p.b)&&sameSet(d.stories,matchingStoryIds(p)):is(d.b,p.b)&&p.sceneDirections?.[d.scene]===dir;
        }else parts.story=d.dir===dir&&is(d.b,p.b)&&is(d.dy,Math.abs(p.r))&&is(d.dx,p.k)&&p.sceneDirections?.[d.scene]===dir;
        break;
      }
    }
    return {pass:Object.values(parts).every(Boolean),parts};
  }
  function fields(p) {
    const base=({1:['b','dy','dx'],2:['mn','md'],3:['mn','md'],4:['y0','y1','y2','y3'],5:['g'],6:['mn','md','b'],7:['y0','y1','y2','y3','g','mn','md','b'],8:['dir','scene','b','dy','dx'],9:['m','b'],10:['m','b'],11:['m','b']})[p.id];
    if(p.id===1&&p.visualSteps)return ['dy','dx','mn','md','b'];
    if(p.id===8&&p.signedStory)return ['dy','dx','rate','b',p.storyCards?'stories':'scene'];
    return p.visualSteps&&changeIds.includes(p.id)?['dy','dx',...base]:base;
  }
  function complete(p,d) {return fields(p).every(k=>k==='g'?Array.isArray(d.g)&&d.g.length===2:k==='stories'?Array.isArray(d.stories)&&d.stories.length>0:k==='dir'||k==='scene'||k==='rate'?!!d[k]:Number.isFinite(number(k==='m'?slopeText(d):d[k])));}
  function signature(p,d) {return JSON.stringify(fields(p).map(k=>k==='g'?[...d.g].sort((a,b)=>a[0]-b[0]):k==='stories'?[...d.stories].sort():k==='dir'||k==='scene'||k==='rate'?d[k]:number(k==='m'?slopeText(d):d[k])));}
  const item=p=>({p,d:{},wrong:0,first:null,solved:false,lesson:false,last:'',seen:false,done:false});
  function newTest(make) {
    return {v:3,i:0,q:randomPlan().map((args,i)=>item(make(args,i))),started:Date.now()};
  }
  function migrate(t,make) {
    if(!t||!Array.isArray(t.q)||!Number.isInteger(t.i)||t.i<0||t.i>t.q.length)return null;
    if(t.v===3)return [core.length,plan.length].includes(t.q.length)?t:null;
    if(![1,2].includes(t.v)||![core.length,plan.length].includes(t.q.length))return null;
    if(t.i===t.q.length)return {...t,v:3};
    // Keep every graded answer and the active question, including its saved work.
    const keep=t.q.slice(0,t.i+1),remaining=t.q.slice(t.i+1);
    const extra=t.q.length===core.length?fluency.map((spec,i)=>item(make(spec,i+core.length))):[];
    const q=[...keep,...weave(remaining.filter(o=>o.p.id<9),[...remaining.filter(o=>o.p.id>=9),...extra])];
    return {...t,v:3,q};
  }
  function evaluate(q) {
    if(q.solved||q.done)return 'locked';
    if(!complete(q.p,q.d))return 'incomplete';
    const sig=signature(q.p,q.d), pass=status(q.p,q.d).pass;
    if(q.first===null)q.first=pass;
    if(pass){q.solved=true;return 'correct';}
    if(q.last===sig)return 'repeat';
    q.last=sig;q.wrong++;
    if(q.wrong===2&&!q.lesson){q.lesson=true;return 'lesson';}
    return 'wrong';
  }
  function summary(t) {
    return topics.map((tp,i)=>{
      const items=t.q.filter(q=>q.p.id===i+1);
      return {...tp,total:items.length,first:items.filter(q=>q.first===true).length,done:items.filter(q=>q.done).length,solved:items.filter(q=>q.solved).length,lessons:items.filter(q=>q.lesson).length};
    }).filter(t=>t.total);
  }
  const canAdvance=q=>q.solved||(q.wrong>=2&&q.seen&&q.recheck?.solved===true);
  function advance(t){const q=t.q[t.i];if(!q||!canAdvance(q)||q.done)return false;q.done=true;t.i++;return true;}
  return {topics,plan,changes,simplifySlope,buildStoryCards,matchingStoryIds,multiStoryDraft,storyRateChoices,signedStoryDraft,randomPlan,fractionDraft,core,fluency,fluencyRows,getY,migrate,number,is,rise,points,tableXs,tableYs,slopeRows,graphPair,status,complete,signature,newTest,evaluate,summary,canAdvance,advance};
})();
if(typeof module==='object')module.exports=PT;
