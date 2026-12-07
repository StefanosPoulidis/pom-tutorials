const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM,VirtualConsole}=require(process.env.POM_JSDOM_PATH||'jsdom');
const root=path.join(__dirname,'..');
function sharedStorage(){const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};}
async function page(file,query='',storage=sharedStorage()){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{url:'https://example.test/'+file+query,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;await new Promise(r=>w.addEventListener('load',r,{once:true}));
 Object.defineProperty(w,'localStorage',{value:storage});w.sessionStorage.setItem('pom_auth','true');w.requestAnimationFrame=()=>0;w.matchMedia=()=>({matches:true});w.ResizeObserver=class{observe(){}};w.HTMLElement.prototype.scrollIntoView=function(){};w.HTMLElement.prototype.scrollBy=function(){};
 const c=dom.getInternalVMContext();for(const tag of w.document.querySelectorAll('script')){const src=tag.getAttribute('src')?.split('?')[0];if(src?.endsWith('config.js'))continue;vm.runInContext(src?fs.readFileSync(path.resolve(root,path.dirname(file),src),'utf8'):tag.textContent,c);}
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
 return {w,d:w.document,errors,storage,run:s=>vm.runInContext(s,c),close:()=>w.close()};
}
function type(p,id,value){const el=p.d.getElementById(id);el.value=value;el.dispatchEvent(new p.w.Event('input',{bubbles:true}));}
function submit(p,id){p.d.getElementById(id).dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));}
async function history(p,direction){await new Promise(resolve=>{p.w.addEventListener('popstate',()=>p.w.setTimeout(resolve,0),{once:true});p.w.history[direction]();});}
const courses=['1','2','3','4','5','phd'];
const workspace=c=>c==='phd'?'phd-newsvendor/study.html':'study.html';

test('resume survives an undecided visit, reload, and bookmark changes in every slide deck',async()=>{
 for(const c of courses){
  const storage=sharedStorage(),key=c==='phd'?'phd':'session-'+c,last=c==='phd'?'matt-profit':'slide-8',file=c==='phd'?'phd-newsvendor/present.html':'present.html';
  storage.setItem('pom-study-v1',JSON.stringify({[key]:{last,saved:[]}}));
  let p=await page(file,c==='phd'?'':'?s='+c,storage);
  assert.ok(p.d.getElementById('study-resume'),c);assert.equal(JSON.parse(storage.getItem('pom-study-v1'))[key].last,last);
  const query=p.w.location.search+p.w.location.hash;p.close();p=await page(file,query,storage);
  assert.ok(p.d.getElementById('study-resume'),'resume after reload '+c);
  p.d.getElementById('save-slide-btn').click();p.d.querySelectorAll('#study-resume button')[1].click();
  assert.equal(JSON.parse(storage.getItem('pom-study-v1'))[key].last,c==='phd'?'opening':'slide-1');
  assert.deepEqual(p.errors,[]);p.close();
 }
});
test('PhD resume can restore saved optional material without enabling it manually',async()=>{
 const storage=sharedStorage();storage.setItem('pom-study-v1',JSON.stringify({phd:{last:'proof-optimum',saved:[]}}));
 const p=await page('phd-newsvendor/present.html','',storage);assert.match(p.d.getElementById('study-resume').textContent,/optional material/);
 await new Promise(resolve=>{p.w.addEventListener('hashchange',()=>p.w.setTimeout(resolve,0),{once:true});p.d.querySelector('#study-resume button').click();});
 assert.equal(p.d.getElementById('slide-container').dataset.slideId,'proof-optimum');assert.equal(p.run('seminarState.extensions'),true);assert.equal(JSON.parse(storage.getItem('pom-study-v1')).phd.last,'proof-optimum');assert.deepEqual(p.errors,[]);p.close();
});
test('browser Back, Find and OS shortcuts do not change slides or open fullscreen',async()=>{
 for(const [file,query] of [['present.html','?s=2#slide-8'],['phd-newsvendor/present.html','#critical-ratio']]){
  const p=await page(file,query),before=p.run('currentSlide');p.run('var fullscreenCalls=0;toggleFullscreen=()=>fullscreenCalls++');
  for(const opts of [{key:'ArrowLeft',altKey:true},{key:'ArrowRight',altKey:true},{key:'f',ctrlKey:true},{key:'f',metaKey:true},{key:'g',metaKey:true},{key:'Home',ctrlKey:true},{key:'ArrowRight',isComposing:true}]){
   const e=new p.w.KeyboardEvent('keydown',{...opts,bubbles:true,cancelable:true});p.d.body.dispatchEvent(e);assert.equal(e.defaultPrevented,false);assert.equal(p.run('currentSlide'),before);assert.equal(p.run('fullscreenCalls'),0);
  }
  p.d.body.dispatchEvent(new p.w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));assert.equal(p.run('currentSlide'),before+1);assert.deepEqual(p.errors,[]);p.close();
 }
});
test('workspace Back and Forward restore topics and case steps in every session',async()=>{
 for(const c of courses){
  const p=await page(workspace(c),'?s='+c),first=p.run(`POM_STUDY['${c}'].topics[0]`),second=p.run(`POM_STUDY['${c}'].topics[1]`);
  p.d.querySelector(`[data-topic="${second}"]`).click();await history(p,'back');assert.equal(p.d.querySelector('[aria-current="step"]').dataset.topic,first,c);
  await history(p,'forward');assert.equal(p.d.querySelector('[aria-current="step"]').dataset.topic,second);
  p.d.querySelector('[data-study-mode="case"]').click();p.d.querySelector('[data-case-step="1"]').click();assert.match(p.w.location.search,/step=2/);
  await history(p,'back');assert.equal(p.d.querySelector('.case-step-nav [aria-current]').dataset.caseStep,'0');
  await history(p,'forward');assert.equal(p.d.querySelector('.case-step-nav [aria-current]').dataset.caseStep,'1');
  p.d.querySelector('[data-case-topic]').click();assert.ok(p.d.getElementById('return-case'));
  await history(p,'back');assert.equal(p.d.getElementById('case-work').hidden,false);assert.equal(p.d.querySelector('.case-step-nav [aria-current]').dataset.caseStep,'1');
  assert.deepEqual(p.errors,[]);p.close();
 }
});
test('the same practice question, draft and feedback survive theory detours and reloads',async()=>{
 for(const c of courses){
  const storage=sharedStorage(),file=workspace(c);let p=await page(file,'?s='+c,storage);
  // Revision starts with a conceptual topic; choose its first numeric topic.
  const t=p.run(`POM_STUDY['${c}'].topics.find(t=>POMFresh.make(t,0))`);p.d.querySelector(`[data-topic="${t}"]`).click();
  const question=p.d.querySelector('#fresh-problem>p').textContent;type(p,'fresh-answer','123.45');submit(p,'fresh-form');const feedback=p.d.getElementById('fresh-feedback').textContent;
  const query=p.w.location.search;p.close();p=await page(file,query,storage);
  assert.equal(p.d.querySelector('#fresh-problem>p').textContent,question);assert.equal(p.d.getElementById('fresh-answer').value,'123.45');assert.equal(p.d.getElementById('fresh-feedback').textContent,feedback);
  const other=p.run(`POM_STUDY['${c}'].topics.find(t=>t!=='${t}')`);p.d.querySelector(`[data-topic="${other}"]`).click();p.d.querySelector(`[data-topic="${t}"]`).click();assert.equal(p.d.getElementById('fresh-answer').value,'123.45');assert.equal(p.d.querySelector('#fresh-problem>p').textContent,question);
  type(p,'fresh-answer','123');assert.equal(p.d.getElementById('fresh-feedback').textContent,'');assert.match(p.run('POMStudy.exportText()'),/Entered answer: 123 /);
  p.d.getElementById('new-variant').click();assert.notEqual(p.d.querySelector('#fresh-problem>p').textContent,question);assert.equal(p.d.getElementById('fresh-answer').value,'');assert.equal(p.d.getElementById('fresh-feedback').textContent,'');assert.deepEqual(p.errors,[]);p.close();
 }
});
test('practice variants and answers remain atomic across tabs, separate from topic notes',async()=>{
 const storage=sharedStorage(),a=await page('study.html','?s=1',storage),b=await page('study.html','?s=1',storage);
 type(a,'fresh-answer','7.5');submit(a,'fresh-form');b.d.getElementById('new-variant').click();
 type(a,'study-note','Keep my original units');let saved=JSON.parse(storage.getItem('pom-reflections-v1'));assert.equal(saved['practice:1:capacity'].raw,'');assert.equal(saved['practice:1:capacity'].attempted,false);
 // A's still-visible question and draft are a single attempt if A checks again.
 const original=a.d.querySelector('#fresh-problem>p').textContent;submit(a,'fresh-form');
 const c=await page('study.html','?s=1',storage);assert.equal(c.d.querySelector('#fresh-problem>p').textContent,original);assert.equal(c.d.getElementById('fresh-answer').value,'7.5');assert.equal(c.d.getElementById('study-note').value,'Keep my original units');
 for(const p of [a,b,c]){assert.deepEqual(p.errors,[]);p.close();}
});
test('practice stays available for the page visit and export when storage writes fail',async()=>{
 const storage=sharedStorage();storage.setItem=()=>{throw Error('Storage quota');};const p=await page('study.html','?s=1',storage);
 const question=p.d.querySelector('#fresh-problem>p').textContent;type(p,'fresh-answer','7.5');submit(p,'fresh-form');
 p.d.querySelector('[data-topic="flow"]').click();p.d.querySelector('[data-topic="capacity"]').click();assert.equal(p.d.querySelector('#fresh-problem>p').textContent,question);assert.equal(p.d.getElementById('fresh-answer').value,'7.5');assert.match(p.run('POMStudy.exportText()'),/Entered answer: 7.5 items\/hour/);assert.match(p.d.getElementById('study-storage').textContent,/unavailable/);assert.deepEqual(p.errors,[]);p.close();
});
test('mini-case topic explanations count as support for all six case summaries',async()=>{
 for(const c of courses){
  const p=await page(workspace(c),'?s='+c+'&mode=case');
  for(let i=0;i<4;i++){
   p.d.querySelector(`[data-case-step="${i}"]`).click();p.d.querySelector('[data-case-topic]').click();assert.equal(p.d.getElementById('topic-explanation').open,true);p.d.getElementById('return-case').click();
   const q=p.run(`POM_CASES['${c}'].steps[${i}]`);if(q.options)p.d.querySelector(`[name="case-choice"][value="${q.answer}"]`).click();else type(p,'case-answer',q.answer.toFixed(2));
   submit(p,'case-form');assert.equal(p.d.getElementById('case-step-status').textContent,'Answered with support');
  }
  p.d.querySelector('[data-case-step="4"]').click();assert.doesNotMatch(p.d.querySelector('.case-review').textContent,/without opening support/);assert.equal(p.d.querySelectorAll('.case-review [data-case-topic]').length>0,true);assert.deepEqual(p.errors,[]);p.close();
 }
});

test('jumping back several history entries or reopening a detour retains its originating case step',async()=>{
 const p=await page('study.html','?s=2&mode=case');p.d.querySelector('[data-case-step="1"]').click();p.d.querySelector('[data-case-topic]').click();
 const detour=p.w.location.search;assert.match(detour,/step=2/);p.d.getElementById('return-case').click();p.d.querySelector('[data-case-step="2"]').click();
 await new Promise(resolve=>{p.w.addEventListener('popstate',()=>p.w.setTimeout(resolve,0),{once:true});p.w.history.go(-2);});
 assert.match(p.d.getElementById('return-case').textContent,/Step 2/);p.d.getElementById('return-case').click();assert.equal(p.d.querySelector('.case-step-nav [aria-current]').dataset.caseStep,'1');
 p.d.querySelector('[data-case-step="3"]').click();const q=await page('study.html',detour,p.storage);assert.match(q.d.getElementById('return-case').textContent,/Step 2/);q.d.getElementById('return-case').click();assert.equal(q.d.querySelector('.case-step-nav [aria-current]').dataset.caseStep,'1');
 for(const page of [p,q]){assert.deepEqual(page.errors,[]);page.close();}
});
test('review-screen explanations support unfinished matching steps without relabeling earlier independent answers',async()=>{
 const p=await page('study.html','?s=1&mode=case');type(p,'case-answer','10');submit(p,'case-form');assert.equal(p.d.getElementById('case-step-status').textContent,'Answered');
 p.d.querySelector('[data-case-step="4"]').click();p.d.querySelector('[data-case-topic="capacity"]').click();p.d.getElementById('return-case').click();
 const state=JSON.parse(p.storage.getItem('pom-reflections-v1'))['case:1'];assert.equal(state.steps[0].reviewed,undefined);assert.equal(state.steps[3].reviewed,true);
 p.d.querySelector('[data-case-step="3"]').click();const answer=p.run('POM_CASES[1].steps[3].answer');p.d.querySelector(`[name="case-choice"][value="${answer}"]`).click();submit(p,'case-form');assert.equal(p.d.getElementById('case-step-status').textContent,'Answered with support');assert.deepEqual(p.errors,[]);p.close();
});
test('the public game and newsvendor study paths connect without requiring MBA access',async()=>{
 const p=await page('newsvendor-game.html');for(const selector of ['#game-intro a[href*="study.html"]','#game-debrief a[href*="study.html"]']){
  const link=p.d.querySelector(selector);assert.ok(link);const url=new URL(link.href),q=await page(url.pathname.slice(1),url.search);assert.equal(q.d.body.dataset.access,'public');assert.equal(q.d.getElementById('topic-title').textContent,q.run('POM_PRACTICE.newsvendor.title'));q.close();
 }
 for(const c of ['3','phd']){const q=await page(workspace(c),'?s='+c),last=q.run(`POM_STUDY['${c}'].topics.at(-1)`);q.d.querySelector(`[data-topic="${last}"]`).click();assert.equal(new URL(q.d.querySelector('.study-next a[href*="newsvendor-game"]').href).pathname,'/newsvendor-game.html');q.close();}
 assert.deepEqual(p.errors,[]);p.close();
});
