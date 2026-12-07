const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM,VirtualConsole}=require(process.env.POM_JSDOM_PATH||'jsdom');
const root=path.join(__dirname,'..');
async function page(file,query='',{auth=true,saved=null,blocked=false}={}){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{url:'https://example.test/'+file+query,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;await new Promise(r=>w.addEventListener('load',r,{once:true}));w.requestAnimationFrame=()=>0;w.matchMedia=()=>({matches:true});w.ResizeObserver=class{observe(){}};w.HTMLElement.prototype.scrollIntoView=function(){};
 if(auth)w.sessionStorage.setItem('pom_auth','true');if(saved)w.localStorage.setItem('pom-reflections-v1',saved);
 if(blocked)Object.defineProperty(w,'localStorage',{get(){throw Error('blocked');}});
 const ctx=dom.getInternalVMContext();
 for(const tag of w.document.querySelectorAll('script')){const src=tag.getAttribute('src')?.split('?')[0];if(src?.endsWith('config.js'))continue;vm.runInContext(src?fs.readFileSync(path.resolve(root,path.dirname(file),src),'utf8'):tag.textContent,ctx);}
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));return {w,d:w.document,errors,run:s=>vm.runInContext(s,ctx),close:()=>w.close()};
}
test('session sections and individual answers can be opened independently',async()=>{
 const p=await page('session.html','?s=3');
 const contents=p.d.querySelector('.session-directory'),problem=p.d.querySelector('#problems details.problem-block');
 assert.equal(contents.open,false);
 contents.querySelector('summary').click();
 assert.equal(contents.open,true);
 assert.ok(contents.querySelector('a[href="#problems"]'));
 assert.equal(problem.open,false);
 problem.querySelector('summary').click();
 const button=problem.querySelector('.solution-toggle'),answer=p.d.getElementById(button.getAttribute('aria-controls'));
 assert.equal(problem.open,true);
 assert.equal(answer.hidden,true);
 // The fixture loads scripts explicitly. Invoke the button’s actual inline handler.
 p.w.Function(button.getAttribute('onclick')).call(button);
 assert.equal(answer.hidden,false);
 assert.equal(problem.nextElementSibling.open,false);
 p.close();
});
test('on a narrow screen the topic chooser opens on demand and returns focus to the selected topic',async()=>{
 const p=await page('study.html','?s=1');
 const picker=p.d.getElementById('topic-picker');
 assert.equal(picker.open,false);
 picker.querySelector('summary').click();
 assert.equal(picker.open,true);
 const next=picker.querySelectorAll('[data-topic]')[1];
 next.click();
 assert.equal(picker.open,false);
 assert.equal(p.d.activeElement,p.d.getElementById('topic-title'));
 assert.equal(new URLSearchParams(p.w.location.search).get('topic'),next.dataset.topic);
 p.close();
});
test('all six workspaces render every topic, have valid links and no duplicate IDs',async()=>{
 let questions=0;
 for(const course of ['1','2','3','4','5','phd']){
  const p=await page(course==='phd'?'phd-newsvendor/study.html':'study.html','?s='+course);
  const topics=p.run(`POM_STUDY['${course}'].topics`);
  for(const id of topics){p.d.querySelector(`[data-topic="${id}"]`).click();assert.ok(p.d.getElementById('topic-title').textContent);assert.match(p.w.location.search,new RegExp('topic='+id));
   const ids=[...p.d.querySelectorAll('[id]')].map(x=>x.id);assert.equal(new Set(ids).size,ids.length,course+':'+id);
   const q=p.run(`POMFresh.make('${id}',0)`);if(q){questions++;assert.ok(p.d.getElementById('fresh-form'));}else assert.match(p.d.getElementById('fresh-problem').textContent,/assumptions/);
  }
  assert.deepEqual(p.errors,[]);p.close();
 }
 assert.ok(questions>=25);
});
test('generated questions validate numbers, support hints, reset feedback and preserve keyboard form behavior',async()=>{
 const p=await page('study.html','?s=3&topic=quantile');const input=p.d.getElementById('fresh-answer'),form=p.d.getElementById('fresh-form');
 const submit=()=>form.dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));
 input.value='';submit();assert.equal(p.d.getElementById('fresh-feedback').dataset.result,'invalid');
 input.value='4,000';submit();assert.equal(input.getAttribute('aria-invalid'),'true');
 input.value='-999';submit();assert.equal(p.d.getElementById('fresh-feedback').dataset.result,'retry');
 let right=false;for(let n=0;n<=200;n++){input.value=String(n);submit();if(p.d.getElementById('fresh-feedback').dataset.result==='correct'){right=true;break;}}assert.ok(right);
 assert.equal(p.d.querySelector('.fresh-solution').open,false);assert.equal(p.d.querySelector('.fresh-hints').open,false);
 const old=p.d.getElementById('fresh-problem').textContent;p.d.getElementById('new-variant').click();assert.notEqual(p.d.getElementById('fresh-problem').textContent,old);assert.equal(p.d.getElementById('fresh-feedback').textContent,'');assert.equal(p.d.activeElement.id,'fresh-answer');
 assert.deepEqual(p.errors,[]);p.close();
});
test('private notes and review choices persist, escape markup, mix requested topics and export clean text',async()=>{
 const p=await page('study.html','?s=1');const note=p.d.getElementById('study-note');note.value='<img src=x onerror=alert(1)> My units';note.dispatchEvent(new p.w.Event('input',{bubbles:true}));
 p.d.querySelector('[name="topic-status"][value="review"]').click();assert.match(p.w.localStorage.getItem('pom-reflections-v1'),/My units/);
 p.d.querySelector('[data-topic="flow"]').click();p.d.getElementById('mix-practice').click();assert.match(p.w.location.search,/topic=capacity/);assert.equal(p.d.querySelector('.study-reflection img'),null);assert.equal(p.d.getElementById('study-note').value,note.value);
 p.d.getElementById('review-only').click();assert.equal(p.d.querySelectorAll('#topic-path li:not([hidden])').length,1);
 assert.match(p.run('POMStudy.exportText()'),/Review again[\s\S]*My units/);
 const stored=p.w.localStorage.getItem('pom-reflections-v1');p.close();
 const q=await page('study.html','?s=5&topic=capacity',{saved:stored});assert.match(q.d.getElementById('study-note').value,/My units/);q.w.confirm=()=>false;q.d.getElementById('clear-study').click();assert.match(q.d.getElementById('study-note').value,/My units/);q.w.confirm=()=>true;q.d.getElementById('clear-study').click();assert.equal(q.d.getElementById('study-note').value,'');q.close();
});
test('auth, public PhD isolation, malformed route and blocked or corrupt storage are handled',async()=>{
 let p=await page('study.html','?s=1',{auth:false});assert.equal(p.d.getElementById('study-root').textContent,'');assert.equal(p.d.getElementById('app-content').style.display,'none');p.close();
 p=await page('phd-newsvendor/study.html','',{auth:false});assert.ok(p.d.getElementById('topic-title'));assert.equal(p.d.querySelector('script[src*="js/content.js"]'),null);assert.equal(p.d.querySelector('script[src*="config.js"]'),null);p.close();
 for(const options of [{saved:'null'},{saved:'[]'},{saved:'{invalid'},{blocked:true}]){p=await page('study.html','?s=__proto__&topic=made-up',options);assert.ok(p.d.getElementById('fresh-form'));assert.deepEqual(p.errors,[]);if(options.blocked)assert.match(p.d.getElementById('study-storage').textContent,/unavailable/);p.close();}
});
test('all topic-to-slide targets and normal prerequisites resolve to real content',()=>{
 const c={};vm.createContext(c);for(const f of ['js/content.js','js/learning-content.js','js/study-content.js','phd-newsvendor/model.js','phd-newsvendor/source.js','phd-newsvendor/extra-cases.js','phd-newsvendor/cases.js','phd-newsvendor/theory.js','phd-newsvendor/readings.js','phd-newsvendor/slides.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
 vm.runInContext(`for(const [k,data] of Object.entries(POM_STUDY)){for(let i=0;i<data.topics.length;i++){if(!POM_PRACTICE[data.topics[i]])throw Error('Unknown topic');if(k==='phd'){if(!seminarSlides(true).some(s=>s.id===data.slides[i]))throw Error('Bad PhD hash '+data.slides[i]);}else if(!SESSIONS[+k-1].teachingSlides[data.slides[i]-1])throw Error('Bad MBA slide');}}`,c);
 const slides=vm.runInContext('seminarSlides(true).map(s=>s.id)',c);for(const id of ['demand-cdf','normal-table','normal-loss','research-question'])assert.ok(slides.includes(id));
});
test('all generated variants accept rounded answers, reject nonnumbers and obey mathematical invariants',()=>{
 const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'js/study-content.js'),'utf8'),c);
 let count=0;for(const topic of ['capacity','flow','labor','yields','rework','queue','waiting','riskpool','newsvendor','marginal','quantile','performance','service','contracts','reactive'])for(let v=0;v<12;v++){
  const q=vm.runInContext(`POMFresh.make('${topic}',${v})`,c);assert.ok(Number.isFinite(q.answer));assert.ok(q.answer>=0);assert.equal(q.hints.length,2);c.q=q;
  assert.equal(vm.runInContext('POMFresh.check(q,q.answer.toFixed(2)).correct',c),true);
  for(const invalid of ['', 'Infinity','NaN','2abc','1,000','20%']){c.raw=invalid;assert.equal(vm.runInContext('POMFresh.check(q,raw).valid',c),false);}
  if(topic==='quantile'){const r=18+2*(v%3),cost=Math.round((r-(r-2)*[.1,.2,.4,.5,.7,.8,.9,.25,.6,.75,.3,.65][v])*100)/100,s=2,base=20+5*v,gap=10+5*(v%4),ds=[base,base+gap,base+2*gap],ps=[.2,.5,.3];const profit=x=>ds.reduce((sum,d,i)=>sum+ps[i]*(r*Math.min(x,d)+s*Math.max(0,x-d)-cost*x),0);for(let x=0;x<=ds[2]+20;x++)assert.ok(profit(q.answer)>=profit(x)-1e-8);}
  if(topic==='riskpool')assert.ok(q.answer>=0&&q.answer<=2*(10+2*v)+1e-9);
  if(topic==='contracts'||topic==='reactive'||topic==='service')assert.ok(q.answer<=100);count++;
 }
 assert.equal(count,180);
});
test('session roadmap appears in document order and slides expose contextual study links',async()=>{
 for(let i=1;i<=5;i++){const p=await page('session.html','?s='+i);assert.ok(p.d.querySelector('#study-path a[href*="study.html"]'));const links=[...p.d.querySelectorAll('.session-outline a')].map(a=>p.d.querySelector(a.hash));for(let j=1;j<links.length;j++)assert.ok(links[j-1].compareDocumentPosition(links[j])&p.w.Node.DOCUMENT_POSITION_FOLLOWING);p.close();}
 const p=await page('present.html','?s=3#slide-7');assert.match(p.d.getElementById('study-tools-link').getAttribute('href'),/s=3&topic=marginal/);p.close();
});
test('review corrections distinguish subsidy cost, finished-output capacity and CDF assumptions',()=>{
 const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'js/content.js'),'utf8'),c);
 const vaccine=vm.runInContext('SESSIONS[4].problems.find(p=>p.context.includes("vaccine")).parts[4].solution',c);assert.match(vaccine,/remaining cost/);assert.doesNotMatch(vaccine,/accepted rounding/);
 assert.match(vm.runInContext('SESSIONS[4].teachingSlides[2].content',c),/finished output/);
 assert.match(vm.runInContext('SESSIONS[0].teachingSlides[38].content',c),/Assume both lines/);
});

test('every contextual slide topic opens the requested topic, including related and optional material',async()=>{
 const inventory=await page('study.html','?s=1');const cases=inventory.run('[...Object.entries(POM_SUPPORT_RANGES).flatMap(([c,ranges])=>[...new Set(ranges.map(r=>r[2]))].map(t=>[c,t])),...new Set(Object.values(POM_PHD_SUPPORT))].map(x=>typeof x===\'string\'?[\'phd\',x]:x)');inventory.close();
 for(const [course,topic] of cases){const p=await page(course==='phd'?'phd-newsvendor/study.html':'study.html',`?s=${course}&topic=${topic}`);assert.match(p.w.location.search,new RegExp(`topic=${topic}$`),`${course}:${topic}`);assert.equal(p.d.querySelector('[aria-current="step"]').dataset.topic,topic);assert.deepEqual(p.errors,[]);p.close();}
});

test('fresh practice covers low quantiles, boundary ties and varying shortage answers',()=>{
 const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'js/study-content.js'),'utf8'),c);
 assert.equal(vm.runInContext("POMFresh.make('quantile',0).answer",c),20);
 assert.equal(vm.runInContext("POMFresh.make('quantile',1).answer",c),25);
 assert.equal(vm.runInContext("POMFresh.make('quantile',4).answer",c),50);
 const answers=vm.runInContext("new Set(Array.from({length:12},(_,i)=>POMFresh.make('performance',i).answer)).size",c);assert.equal(answers,4);
 assert.match(vm.runInContext("POMFresh.make('queue',0).question",c),/utilization/);assert.match(vm.runInContext("POMFresh.make('newsvendor',0).question",c),/units do you sell/);
});

test('all session entrances expose slides, workspace and mini-case before the topic roadmap',async()=>{
 for(let i=1;i<=5;i++){
  const p=await page('session.html','?s='+i),entry=p.d.querySelector('.session-learning-entry');
  assert.ok(entry);assert.ok(entry.compareDocumentPosition(p.d.getElementById('study-path'))&p.w.Node.DOCUMENT_POSITION_FOLLOWING);
  assert.deepEqual([...entry.querySelectorAll('a')].map(a=>a.getAttribute('href')),[`present.html?s=${i}`,`study.html?s=${i}`,`study.html?s=${i}&mode=case`]);p.close();
 }
 const p=await page('phd-newsvendor/index.html','',{auth:false});for(const href of ['present.html','study.html','study.html?mode=case'])assert.ok(p.d.querySelector(`.phd-actions a[href="${href}"]`));p.close();
});

test('explanations precede practice and conceptual topics expose an actual decision question',async()=>{
 for(const course of ['1','2','3','4','5','phd']){
  const p=await page(course==='phd'?'phd-newsvendor/study.html':'study.html','?s='+course);
  const topics=p.run(`POM_STUDY['${course}'].topics`);
  for(const topic of topics){p.d.querySelector(`[data-topic="${topic}"]`).click();assert.ok(p.d.getElementById('topic-explanation').compareDocumentPosition(p.d.querySelector('.study-practice'))&p.w.Node.DOCUMENT_POSITION_FOLLOWING);if(['modelchoice','behavior'].includes(topic)){assert.ok(p.d.querySelector('#fresh-problem [data-quickcheck]'));assert.equal(p.d.querySelectorAll('[data-quickcheck]').length,1);}}
  assert.ok(p.d.getElementById('apply-mini-case'));p.d.getElementById('apply-mini-case').click();assert.equal(p.d.getElementById('case-work').hidden,false);assert.deepEqual(p.errors,[]);p.close();
 }
});

test('mini-case review preserves an unsubmitted draft and offers a direct return after reload',async()=>{
 let p=await page('study.html','?s=2&mode=case');p.d.querySelector('[data-case-step="1"]').click();let input=p.d.getElementById('case-answer');input.value='19.5';input.dispatchEvent(new p.w.Event('input',{bubbles:true}));
 p.d.querySelector('[data-case-topic]').click();assert.equal(p.d.getElementById('topic-explanation').open,true);assert.match(p.d.getElementById('return-case').textContent,/Step 2/);assert.match(p.w.location.search,/return=case/);
 const saved=p.w.localStorage.getItem('pom-reflections-v1'),query=p.w.location.search;p.close();p=await page('study.html',query,{saved});p.d.getElementById('return-case').click();assert.equal(p.d.getElementById('case-answer').value,'19.5');assert.match(p.d.getElementById('case-question-title').textContent,/waiting/);
 input=p.d.getElementById('case-answer');input.value='20';p.d.getElementById('case-form').dispatchEvent(new p.w.Event('submit',{cancelable:true,bubbles:true}));assert.equal(p.d.getElementById('case-step-status').textContent,'Answered with support');input.value='10';input.dispatchEvent(new p.w.Event('input',{bubbles:true}));assert.equal(p.d.getElementById('case-step-status').textContent,'Not tried');assert.equal(p.d.getElementById('case-feedback').textContent,'');p.d.querySelector('[data-case-step="2"]').click();p.d.querySelector('[data-study-mode="topics"]').click();assert.equal(p.d.getElementById('return-case'),null);assert.deepEqual(p.errors,[]);p.close();
});

test('slide-to-workspace links retain exact origin and reject unsafe return fragments',async()=>{
 for(const [file,query,anchor] of [['present.html','?s=1#slide-13','slide-13'],['phd-newsvendor/present.html','#matt-profit','matt-profit']]){
  let p=await page(file,query),href=p.d.getElementById('study-tools-link').getAttribute('href');assert.match(href,new RegExp('from='+anchor));p.close();
  const route=new URL(href,'https://example.test/'+file);p=await page(route.pathname.slice(1),route.search);const back=p.d.querySelector('.study-return-slide');assert.equal(new URL(back.href).hash,'#'+anchor);assert.equal(new URL(back.href).pathname,new URL('https://example.test/'+file).pathname);p.d.querySelector('[data-study-mode="case"]').click();assert.match(p.w.location.search,new RegExp('from='+anchor));p.close();
 }
 const p=await page('study.html','?s=1&from=%22%3E%3Cscript%3E');assert.equal(p.d.querySelector('.study-return-slide'),null);p.close();
});

test('revision routes teach foundations first and queue extension declares its exact model upfront',async()=>{
 for(const [topic,href] of [['quantile','present.html?s=3#slide-8'],['riskpool','present.html?s=4#slide-7'],['reactive','present.html?s=4#slide-6']]){const p=await page('study.html','?s=5&topic='+topic);const target=new URL(p.d.querySelector('.study-prerequisite a').href),expected=new URL(href,'https://example.test/');assert.equal(target.pathname,expected.pathname);assert.equal(target.searchParams.get('s'),expected.searchParams.get('s'));assert.equal(target.hash,expected.hash);assert.match(target.searchParams.get('returnStudy'),/s=5/);assert.ok(p.d.querySelector('.study-prerequisite a[href="session.html?s=5#problems"]'));p.close();}
 const p=await page('study.html','?s=2&topic=queuepool');assert.deepEqual(Array.from(p.run('POM_STUDY[2].topics')),['queue','waiting','flow','queuepool']);assert.match(p.d.querySelector('#fresh-problem .study-prerequisite').textContent,/Optional exact M\/M\/2/);assert.match(p.d.querySelector('#fresh-problem .study-prerequisite').textContent,/course|slides/);assert.match(p.d.querySelector('#fresh-problem .study-prerequisite').textContent,/ρ²/);p.close();
});
