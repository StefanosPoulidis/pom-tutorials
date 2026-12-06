const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM,VirtualConsole}=require(process.env.POM_JSDOM_PATH||'jsdom');
const root=path.join(__dirname,'..');
function model(){const c={};vm.createContext(c);for(const file of ['js/learning-content.js','js/study-content.js','js/study-material.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c);return {run:s=>vm.runInContext(s,c),c};}
async function page(course='1',extra='',options={}){
 const file=course==='phd'?'phd-newsvendor/study.html':'study.html',errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{url:'https://example.test/'+file+'?s='+course+extra,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;await new Promise(r=>w.addEventListener('load',r,{once:true}));w.sessionStorage.setItem('pom_auth','true');w.requestAnimationFrame=()=>0;w.matchMedia=()=>({matches:true});w.HTMLElement.prototype.scrollIntoView=function(){};
 if(options.saved)w.localStorage.setItem('pom-reflections-v1',options.saved);if(options.blocked)Object.defineProperty(w,'localStorage',{get(){throw Error('Blocked');}});
 const c=dom.getInternalVMContext();for(const tag of w.document.querySelectorAll('script')){const src=tag.getAttribute('src')?.split('?')[0];if(src?.endsWith('config.js'))continue;vm.runInContext(src?fs.readFileSync(path.resolve(root,path.dirname(file),src),'utf8'):tag.textContent,c);}
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));return {w,d:w.document,errors,run:s=>vm.runInContext(s,c),close:()=>w.close()};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
const profit=(q,ds,ps,r,c,s)=>ds.reduce((sum,d,i)=>sum+ps[i]*(r*Math.min(q,d)+s*Math.max(0,q-d)-c*q),0);

test('every study topic has a reference and each mini-case step points to its own study path',()=>{
 const m=model(),topics=m.run('Object.keys(POM_PRACTICE)'),guides=m.run('POM_FIELD_GUIDE'),cases=m.run('POM_CASES');
 assert.equal(topics.length,19);assert.equal(Object.keys(cases).length,6);
 for(const id of topics)for(const key of ['formula','units','when','assume','transfer','ask'])assert.ok(guides[id][key].length>15,id+':'+key);
 let n=0;for(const [course,c] of Object.entries(cases)){const ids=m.run(`POM_STUDY['${course}'].topics`);assert.equal(c.steps.length,4);for(const q of c.steps){assert.ok(ids.includes(q.topic),course+':'+q.topic);assert.ok(q.hint&&q.reason);if(q.options){assert.equal(q.feedback.length,q.options.length);assert.ok(q.answer>=0&&q.answer<q.options.length);}else assert.ok(Number.isFinite(q.answer));n++;}}
 assert.equal(n,24);
});
test('mini-case arithmetic agrees with independently recomputed flow, queue and profit models',()=>{
 const c=model().run('POM_CASES');
 near(c[1].steps[0].answer,Math.min(60/4,60/6,60/3));near(c[1].steps[1].answer,Math.min(8,10));near(c[1].steps[2].answer,3*20/8);
 near(c[2].steps[0].answer,100*4/(60/10));near(c[2].steps[1].answer,60*(1/(6-4)-1/6));near(c[2].steps[2].answer,4/(6-4));
 near(c[3].steps[0].answer,100*(12-7)/(12-2));near(c[3].steps[2].answer,.3*(60-40));near(c[3].steps[3].answer,profit(40,[20,40,60],[.2,.5,.3],12,7,2));
 for(let q=0;q<=90;q++)assert.ok(profit(c[3].steps[1].answer,[20,40,60],[.2,.5,.3],12,7,2)>=profit(q,[20,40,60],[.2,.5,.3],12,7,2)-1e-9);
 assert.deepEqual([0,30,60].map(q=>profit(q,[20,40,60],[.2,.5,.3],12,7,2)),[0,130,120]);
 near(c[4].steps[0].answer,100*(12-8)/(12-2));const costs=q=>[20,40,60].reduce((sum,d,i)=>sum+[.2,.5,.3][i]*(8*q+12*Math.max(0,d-q)-2*Math.max(0,q-d)),0);near(c[4].steps[2].answer,costs(40));for(let q=0;q<=80;q++)assert.ok(costs(40)<=costs(q)+1e-9);
 near(c[5].steps[1].answer,60*(1/(12-8)-1/12));for(let q=30;q<=50;q++)near(profit(q,[30,50],[.5,.5],10,6,2),120);assert.equal(c[5].steps[2].answer,30);
 for(const [index,cost] of [[0,8],[1,5]])for(let q=0;q<=40;q++)assert.ok(profit(c.phd.steps[index].answer,[10,20,30],[.25,.5,.25],12,cost,4)>=profit(q,[10,20,30],[.25,.5,.25],12,cost,4)-1e-9);
});
test('new queue-pooling variants match independent Erlang C and capacity-ratio calculations',()=>{
 const m=model();for(let v=0;v<12;v++){
  const mu=10+2*(v%4),rho=.4+.05*(v%6),lambda=2*mu*rho,a=lambda/mu;
  const p0=1/(1+a+a*a/(2*(1-rho))),pWait=p0*a*a/(2*(1-rho));
  const expected=60*pWait/(2*mu-lambda),q=m.run(`POMFresh.make('queuepool',${v})`);near(q.answer,expected);assert.match(q.reason,/exact-model/);
  const cap=m.run(`POMFresh.make('capacityrisk',${v})`);near(cap.answer,100*(12+v-(3+v%5))/(12+v));
 }
});
test('six mini-cases support every step, correct/wrong/invalid answers, topic routes and review',async()=>{
 for(const course of ['1','2','3','4','5','phd']){
  const p=await page(course,'&mode=case');assert.equal(p.d.getElementById('topic-layout').hidden,true);assert.equal(p.d.getElementById('case-work').hidden,false);
  const steps=p.run(`POM_CASES['${course}'].steps`);
  for(let i=0;i<steps.length;i++){
   p.d.querySelector(`.case-step-nav [data-case-step="${i}"]`).click();const q=steps[i],form=p.d.getElementById('case-form'),submit=()=>form.dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));
   submit();assert.equal(p.d.getElementById('case-feedback').dataset.result,'invalid');
   if(q.options){p.d.querySelector(`[name="case-choice"][value="${(q.answer+1)%q.options.length}"]`).click();submit();assert.equal(p.d.getElementById('case-feedback').dataset.result,'retry');p.d.querySelector(`[name="case-choice"][value="${q.answer}"]`).click();}
   else {const input=p.d.getElementById('case-answer');for(const bad of ['','Infinity','2abc','1,000']){input.value=bad;submit();assert.equal(p.d.getElementById('case-feedback').dataset.result,'invalid');}input.value='-999';submit();assert.equal(p.d.getElementById('case-feedback').dataset.result,'retry');input.value=q.answer.toFixed(2);}
   submit();assert.equal(p.d.getElementById('case-feedback').dataset.result,'correct',`${course}:${i}`);
   assert.equal(p.d.getElementById('case-reasoning').open,false);
   const ids=[...p.d.querySelectorAll('[id]')].map(el=>el.id);assert.equal(new Set(ids).size,ids.length);
  }
  p.d.querySelector('.case-step-nav [data-case-step="4"]').click();assert.match(p.d.querySelector('.case-review').textContent,/matched every answer/);
  p.d.querySelector('.case-step-nav [data-case-step="0"]').click();p.d.querySelector('[data-case-topic]').click();assert.equal(p.d.getElementById('topic-layout').hidden,false);assert.equal(p.d.activeElement.id,'topic-title');
  assert.match(p.run('POMStudy.exportText()'),/Mini-case/);assert.deepEqual(p.errors,[]);p.close();
 }
});
test('support and mini-case progress persist separately from notes; reset and blocked storage are safe',async()=>{
 let p=await page('1','&mode=case');const hint=p.d.getElementById('case-hint');hint.open=true;hint.dispatchEvent(new p.w.Event('toggle'));p.d.getElementById('case-answer').value='10';p.d.getElementById('case-form').dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));assert.match(p.d.getElementById('case-step-status').textContent,/with support/);
 p.d.querySelector('.case-step-nav [data-case-step="2"]').click();const saved=p.w.localStorage.getItem('pom-reflections-v1');p.close();
 p=await page('1','&mode=case',{saved});assert.match(p.d.getElementById('case-question-title').textContent,/labor cost/);p.d.querySelector('.case-step-nav [data-case-step="0"]').click();assert.equal(p.d.getElementById('case-answer').value,'10');
 p.d.querySelector('.case-step-nav [data-case-step="4"]').click();assert.ok(p.d.querySelector('.case-review [data-case-topic="capacity"]'));
 p.w.confirm=()=>false;p.d.getElementById('case-restart').click();assert.ok(p.d.querySelector('.case-review'));p.w.confirm=()=>true;p.d.getElementById('case-restart').click();assert.equal(p.d.getElementById('case-answer').value,'');p.close();
 for(const options of [{blocked:true},{saved:'{"case:1":{"steps":null,"index":999}}'},{saved:'{"case:1":null,"case:bogus":{}}'}]){p=await page('1','&mode=case',options);assert.ok(p.d.getElementById('case-answer'));p.run('POMStudy.exportText()');assert.deepEqual(p.errors,[]);p.close();}
});
test('pooling explorer handles correlation endpoints and reverses commitment effect below the median',async()=>{
 const p=await page('4','&topic=riskpool'),slider=p.d.querySelector('[data-pooling-explorer] input'),select=p.d.querySelector('[data-pooling-explorer] select');assert.ok(slider&&select);
 for(const rho of [-1,0,1])for(const cr of [.2,.5,.8]){const m=p.run(`POMLearning.poolingMetrics(${rho},${cr})`);near(m.sd*m.sd,800+800*rho);if(rho===1||cr===.5)near(m.delta,0);else assert.equal(Math.sign(m.delta),cr>.5?-1:1);slider.value=String(rho);select.value=String(cr);select.dispatchEvent(new p.w.Event('input',{bubbles:true}));assert.match(p.d.querySelector('[data-pooling-explorer] .explorer-result').textContent,new RegExp(m.pooled.toFixed(2).replace('.','\\.')));}
 assert.deepEqual(p.errors,[]);p.close();
});
test('new reference buttons preserve safe markup, corrected averaging and integer-demand qualification',()=>{
 const m=model();assert.match(m.run('POM_PRACTICE.quantile.steps.join(" ")'),/integer orders and integer-valued demand/);
 assert.match(fs.readFileSync(path.join(root,'phd-newsvendor/learning.js'),'utf8'),/day 3 has neither leftover nor shortage/);
 assert.match(m.run('POM_FIELD_GUIDE.quantile.formula'),/max\(0/);
});

test('case support reveals progressively and keeps outcome tables inside worked reasoning',async()=>{
 for(const course of ['1','2','3','4','5','phd']){
  const p=await page(course,'&mode=case'),steps=p.run(`POM_CASES['${course}'].steps`);
  for(let i=0;i<steps.length;i++){
   p.d.querySelector(`.case-step-nav [data-case-step="${i}"]`).click();
   const hint=p.d.getElementById('case-hint'),second=hint.querySelector('details'),reason=p.d.getElementById('case-reasoning');
   assert.equal(hint.open,false);assert.equal(second.open,false);assert.equal(reason.open,false);
   assert.ok(reason.querySelectorAll('.worked-steps li').length>=2);
   if(steps[i].table){const table=reason.querySelector('table');assert.ok(table&&table.caption);assert.equal(table.querySelectorAll('th[scope="col"]').length,steps[i].table.headers.length);assert.equal(p.d.querySelectorAll('table').length,1);}
   hint.open=true;hint.dispatchEvent(new p.w.Event('toggle'));assert.equal(reason.open,false);assert.equal(p.d.getElementById('case-feedback').textContent,'');
  }
  assert.deepEqual(p.errors,[]);p.close();
 }
});

test('editing a checked fresh answer clears stale success and all new solutions render safely',async()=>{
 const p=await page('4','&topic=service');const input=p.d.getElementById('fresh-answer'),form=p.d.getElementById('fresh-form');
 input.value=p.run('POMFresh.make("service",0).answer').toFixed(2);
 // The page deliberately starts on a random variant. Use the displayed table to solve its actual question.
 const rows=[...p.d.querySelectorAll('.fresh-solution tbody tr')].map(r=>[...r.cells].map(c=>parseFloat(c.textContent)));
 input.value=(100*rows.reduce((a,r)=>a+r[1]*r[2],0)/rows.reduce((a,r)=>a+r[1]*r[0],0)).toFixed(2);
 form.dispatchEvent(new p.w.Event('submit',{cancelable:true,bubbles:true}));assert.equal(p.d.getElementById('fresh-feedback').dataset.result,'correct');
 input.value='70';input.dispatchEvent(new p.w.Event('input',{bubbles:true}));assert.equal(p.d.getElementById('fresh-feedback').textContent,'');assert.equal(p.d.getElementById('fresh-feedback').dataset.result,undefined);
 form.dispatchEvent(new p.w.Event('submit',{cancelable:true,bubbles:true}));assert.match(p.d.getElementById('fresh-feedback').textContent,/probability of covering/);
 const html=p.run('POMFresh.solutionHTML({work:["<img src=x>"],reason:"a < b",table:{caption:"<input>",headers:["<b>"],rows:[["<script>"]]}})');
 const box=p.d.createElement('div');box.innerHTML=html;assert.equal(box.querySelector('img,input,script,b'),null);assert.match(box.textContent,/a < b/);
 assert.deepEqual(p.errors,[]);p.close();
});
