const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const c={};vm.createContext(c);
for(const f of ['js/learning-content.js','js/study-content.js','js/study-material.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),c);
const run=s=>vm.runInContext(s,c),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const nums=(s,re)=>Array.from(s.matchAll(re),m=>Number(m[1]));
const profit=(q,ds,ps,r,c,s)=>ds.reduce((a,d,i)=>a+ps[i]*(r*Math.min(q,d)+s*Math.max(0,q-d)-c*q),0);
const optimum=(ds,ps,r,c,s)=>{let best=-Infinity,order=0;for(let q=0;q<=Math.max(...ds)+10;q++){const value=profit(q,ds,ps,r,c,s);if(value>best+1e-8){best=value;order=q;}}return order;};

// Parse what the student actually sees; do not reconstruct the generator's seed formulas.
test('all 204 displayed practice prompts independently determine their keyed answers',()=>{
 let count=0;
 for(const topic of run('Object.keys(POM_PRACTICE)'))for(let v=0;v<12;v++){
  const p=run(`POMFresh.make('${topic}',${v})`);if(!p)continue;
  const q=p.question,dollars=nums(q,/\$(\d+(?:\.\d+)?)/g),dist=Array.from(q.matchAll(/(\d+) \((\d+)%\)/g),m=>[Number(m[1]),Number(m[2])/100]);let answer;
  if(topic==='capacity'){const times=q.match(/times are (\d+), (\d+) and (\d+)/).slice(1).map(Number);answer=60/Math.max(...times);}
  if(topic==='flow'){const rate=Number(q.match(/completes (\d+)/)[1]),minutes=Number(q.match(/is (\d+) minutes/)[1]);answer=rate/(60/minutes);}
  if(topic==='labor'){const workers=Number(q.match(/^(\d+) workers/)[1]),rate=Number(q.match(/output is (\d+)/)[1]);answer=dollars[0]*workers/rate;}
  if(topic==='yields'){const cap=Number(q.match(/process (\d+)/)[1]),pass=Number(q.match(/(\d+)% pass/)[1]);answer=cap-cap*(1-pass/100);}
  if(topic==='rework'){const cap=Number(q.match(/perform (\d+)/)[1]),repeat=Number(q.match(/probability (\d+(?:\.\d+)?)/)[1]);let visits=0;for(let k=0;k<200;k++)visits+=repeat**k;answer=cap/visits;}
  if(topic==='queue'||topic==='waiting'){const lambda=Number(q.match(/λ = (\d+(?:\.\d+)?)/)[1]),mu=Number(q.match(/μ = (\d+(?:\.\d+)?)/)[1]);answer=topic==='queue'?100*lambda/mu:60*(1/(mu-lambda)-1/mu);}
  if(topic==='queuepool'){const mu=Number(q.match(/serving (\d+)/)[1]),lambda=Number(q.match(/λ = (\d+(?:\.\d+)?)/)[1]),a=lambda/mu,rho=a/2,p0=1/(1+a+a*a/(2*(1-rho))),pWait=p0*a*a/(2*(1-rho));answer=60*pWait/(2*mu-lambda);}
  if(topic==='capacityrisk')answer=100*(1-dollars[1]/dollars[0]);
  if(topic==='riskpool'){const sd=Number(q.match(/deviation (\d+)/)[1]),rho=Number(q.match(/correlation (\d+(?:\.\d+)?)/)[1]);answer=Math.sqrt(sd*sd+sd*sd+2*rho*sd*sd);}
  if(topic==='newsvendor'){const order=Number(q.match(/order (\d+)/)[1]),demand=Number(q.match(/to be (\d+)/)[1]);answer=demand-Math.max(0,demand-order);}
  if(topic==='marginal')answer=dollars[0]-dollars[1];
  if(topic==='quantile')answer=optimum(dist.map(d=>d[0]),dist.map(d=>d[1]),...dollars);
  if(topic==='performance'||topic==='service'){const order=Number(q.match(/Q = (\d+)/)[1]);answer=topic==='performance'?dist.reduce((a,[d,p])=>a+p*Math.max(0,d-order),0):100*dist.reduce((a,[d,p])=>a+p*Math.min(order,d),0)/dist.reduce((a,[d,p])=>a+p*d,0);}
  if(topic==='contracts'){const [wholesale,retail,refund]=dollars;answer=100*(retail-wholesale)/((retail-wholesale)+(wholesale-refund));}
  if(topic==='reactive'){const [advance,late,salvage]=dollars;answer=100*(late-advance)/((late-advance)+(advance-salvage));}
  assert.ok(Number.isFinite(answer),topic+':'+v);near(p.answer,answer);
  c.problem=p;assert.equal(run('POMFresh.check(problem,problem.answer.toFixed(2)).correct'),true,topic+':'+v);
  assert.equal(p.hints.length,2);assert.ok(p.work.length>=3,topic+':'+v);count++;
 }
 assert.equal(count,204);
});

test('revealed probability and outcome tables reconcile to answers in all variants and cases',()=>{
 for(let v=0;v<12;v++)for(const topic of ['quantile','performance','service']){
  const p=run(`POMFresh.make('${topic}',${v})`),rows=p.table.rows;near(rows.reduce((a,r)=>a+parseFloat(r[1])/100,0),1);
  if(topic==='quantile'){let sum=0;for(const row of rows){sum+=parseFloat(row[1]);near(sum,parseFloat(row[2]));}}
  if(topic==='performance')near(rows.reduce((a,r)=>a+Number(r[3]),0),p.answer);
  if(topic==='service')near(100*rows.reduce((a,r)=>a+parseFloat(r[1])*r[2],0)/rows.reduce((a,r)=>a+parseFloat(r[1])*r[0],0),p.answer);
 }
 const cases=run('POM_CASES');
 for(const [course,index] of [[3,3],[4,2]]){const p=cases[course].steps[index],rows=p.table.rows;near(rows.reduce((a,r)=>a+parseFloat(r[1])*r.at(-1)/100,0),p.answer);}
 near(cases[3].steps[2].table.rows.reduce((a,r)=>a+r[3],0),cases[3].steps[2].answer);
});

test('feedback distinguishes unit errors and model errors without rejecting correct answers',()=>{
 for(const [topic,v,wrong,pattern] of [['waiting',0,10,/total time/],['yields',0,80/.7,/multiply by yield/],['rework',0,60/1.1,/repeat/],['riskpool',0,200,/square root/],['marginal',0,18,/contribution/],['service',0,70,/probability of covering/]]){
  c.problem=run(`POMFresh.make('${topic}',${v})`);c.raw=String(wrong);const result=run('POMFresh.check(problem,raw)');assert.equal(result.correct,false);assert.match(result.message,pattern);
 }
 for(const [topic,unit,pattern] of [['queue',100,/percentage/],['waiting',60,/hours/]]){c.problem=run(`POMFresh.make('${topic}',0)`);c.raw=(c.problem.answer/unit).toFixed(2);assert.match(run('POMFresh.check(problem,raw).message'),pattern);}
 for(const course of Object.values(run('POM_CASES'))){assert.ok(course.stretchHint);for(const p of course.steps){assert.ok(p.hint2&&p.work.length>=2);}}
});
