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
test('reading across a wide slide table preserves the slide and leaves the next swipe available',async()=>{
 const p=await page('present.html','?s=3#slide-9');
 const frame=p.d.querySelector('.slide-table-scroll'),cell=frame.querySelector('td');
 assert.ok(cell);
 Object.defineProperties(frame,{scrollWidth:{value:500},clientWidth:{value:290}});
 frame.style.overflowX='auto';frame.tabIndex=0;
 const original=p.run('currentSlide');
 frame.dispatchEvent(new p.w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
 assert.equal(p.run('currentSlide'),original);
 function touch(target,type,x,touches){
  const event=new p.w.Event(type,{bubbles:true});
  Object.defineProperties(event,{changedTouches:{value:[{screenX:x,screenY:60}]},touches:{value:Array(touches).fill({})}});
  target.dispatchEvent(event);
 }
 touch(cell,'touchstart',200,1);touch(cell,'touchend',70,0);
 assert.equal(p.run('currentSlide'),original);
 const title=p.d.querySelector('.slide-heading');
 touch(title,'touchstart',200,1);touch(title,'touchstart',190,2);touch(title,'touchend',70,1);
 assert.equal(p.run('currentSlide'),original);
 touch(title,'touchstart',200,1);touch(title,'touchend',70,0);
 assert.equal(p.run('currentSlide'),original+1);
 assert.deepEqual(p.errors,[]);p.close();
});
test('mini-case navigation focuses the chosen question and its final review',async()=>{
 const p=await page('study.html','?s=2&mode=case');
 assert.equal(p.d.getElementById('topic-intro').hidden,true);
 p.d.querySelector('.case-step-nav [data-case-step="1"]').click();
 assert.equal(p.d.activeElement.id,'case-question-title');
 p.d.querySelector('.case-step-nav button:last-child').click();
 assert.equal(p.d.activeElement.id,'case-review-title');
 p.d.querySelector('[data-study-mode="topics"]').click();
 assert.equal(p.d.getElementById('topic-intro').hidden,false);
 p.close();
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

test('every topic-to-slides detour offers a direct return to the same practice and draft',async()=>{
 for(const c of courses){
  const storage=sharedStorage(),file=workspace(c);const p=await page(file,'?s='+c,storage);
  for(const topic of Array.from(p.run(`POM_STUDY['${c}'].topics`))){
   p.d.querySelector(`[data-topic="${topic}"]`).click();
   if(p.d.getElementById('fresh-answer'))type(p,'fresh-answer','42.5');
   for(const a of p.d.querySelectorAll('#topic-work a[href*="present.html"]')){
    const target=new URL(a.href);assert.ok(target.searchParams.has('returnStudy'),c+' '+topic);
    const slides=await page(target.pathname.slice(1),target.search+target.hash,storage);
    const back=new URL(slides.d.getElementById('exit-btn').href);
    assert.equal(back.pathname,'/'+file);assert.equal(back.searchParams.get('s'),c);assert.equal(back.searchParams.get('topic'),topic);
    assert.match(slides.d.getElementById('exit-btn').textContent,/practice/);
    const returned=await page(file,back.search+back.hash,storage);
    assert.equal(returned.d.querySelector('[aria-current="step"]').dataset.topic,topic);
    if(returned.d.getElementById('fresh-answer'))assert.equal(returned.d.getElementById('fresh-answer').value,'42.5');
    assert.deepEqual(slides.errors,[]);assert.deepEqual(returned.errors,[]);slides.close();returned.close();
   }
  }
  p.close();
 }
});
test('a mini-case theory detour preserves the case step through slides and reload',async()=>{
 for(const c of courses){
  const storage=sharedStorage(),file=workspace(c),p=await page(file,'?s='+c+'&mode=case&step=3',storage);
  p.d.querySelector('[data-case-topic]').click();
  const target=new URL(p.d.querySelector('#topic-work a[href*="present.html"]').href);
  let slides=await page(target.pathname.slice(1),target.search+target.hash,storage);
  slides.run('nextSlide()');const reload=slides.w.location.search+slides.w.location.hash;slides.close();
  slides=await page(target.pathname.slice(1),reload,storage);
  const back=new URL(slides.d.getElementById('exit-btn').href),returned=await page(file,back.search+back.hash,storage);
  assert.equal(back.searchParams.get('return'),'case');assert.equal(back.searchParams.get('step'),'3');
  returned.d.getElementById('return-case').click();assert.equal(returned.d.querySelector('.case-step-nav [aria-current]').dataset.caseStep,'2');
  for(const x of [p,slides,returned]){assert.deepEqual(x.errors,[]);x.close();}
 }
});
test('slide return context rejects unknown and cross-course destinations',async()=>{
 for(const [file,q,context] of [['present.html','?s=1&','s=phd&topic=newsvendor'],['present.html','?s=1&','s=99&topic=capacity'],['present.html','?s=1&','s=1&topic=not-real'],['phd-newsvendor/present.html','?','s=1&topic=capacity'],['present.html','?s=1&','https://other.example/study.html?s=1&topic=capacity']]){
  const p=await page(file,q+'returnStudy='+encodeURIComponent(context));assert.doesNotMatch(p.d.getElementById('exit-btn').getAttribute('href'),/other\.example|topic=|s=99/);p.close();
 }
});
test('slide search finds concepts within slide text and normalizes punctuation and word order',async()=>{
 const examples=[['present.html','?s=1','bottleneck'],['present.html','?s=2',"Little's law"],['present.html','?s=3','critical ratio'],['present.html','?s=4','correlation'],['present.html','?s=5','subsidy'],['phd-newsvendor/present.html','','demand uncertain']];
 for(const [file,q,term] of examples){
  const p=await page(file,q);p.run('openSlideJump()');type(p,'slide-search',term);
  assert.ok(p.d.querySelectorAll('.sj-item:not([hidden])').length,term);
  if(term==="Little's law")assert.ok([...p.d.querySelectorAll('.sj-item:not([hidden]) .sj-num')].some(n=>n.textContent==='10'));
  assert.deepEqual(p.errors,[]);p.close();
 }
});
test('saved optional PhD slides remain discoverable when optional material is hidden',async()=>{
 const storage=sharedStorage(),p=await page('phd-newsvendor/present.html','#proof-loss',storage);
 p.d.getElementById('save-slide-btn').click();p.run('setExtensions(false);openSlideJump()');
 assert.match(p.d.querySelector('.saved-filter').textContent,/0 shown · 1 optional/);
 assert.ok(p.d.getElementById('show-saved-optional'));type(p,'slide-search','proof');p.d.getElementById('show-saved-optional').click();
 assert.equal(p.run('seminarState.extensions'),true);assert.equal(p.d.getElementById('saved-only').checked,true);assert.equal(p.d.getElementById('slide-search').value,'proof');
 const items=p.d.querySelectorAll('.sj-item:not([hidden])');assert.equal(items.length,1);
 const index=Number(items[0].getAttribute('onclick').match(/\d+/)[0]);p.run(`jumpToSlide(${index})`);assert.equal(p.d.getElementById('slide-container').dataset.slideId,'proof-loss');
 assert.deepEqual(p.errors,[]);p.close();
});
test('focused review follows marked topics and survives slide detours, history and an empty list',async()=>{
 for(const c of courses){
  const storage=sharedStorage(),file=workspace(c),p=await page(file,'?s='+c,storage),topics=Array.from(p.run(`POM_STUDY['${c}'].topics`));
  const mark=(id,value)=>{p.d.querySelector(`[data-topic="${id}"]`).click();p.d.querySelector(`[name="topic-status"][value="${value}"]`).click();};
  mark(topics[0],'review');mark(topics[2],'review');p.d.querySelector(`[data-topic="${topics[1]}"]`).click();
  p.d.getElementById('review-only').click();assert.equal(p.d.querySelector('[aria-current="step"]').dataset.topic,topics[0]);
  assert.equal(p.d.querySelectorAll('#topic-path li:not([hidden])').length,2);assert.match(p.w.location.search,/review=1/);
  p.d.getElementById('next-topic').click();assert.equal(p.d.querySelector('[aria-current="step"]').dataset.topic,topics[2]);
  assert.equal(p.d.getElementById('next-topic'),null);assert.ok(p.d.getElementById('show-all-topics'));
  const slideURL=new URL(p.d.querySelector('#topic-work a[href*="present.html"]').href),slides=await page(slideURL.pathname.slice(1),slideURL.search+slideURL.hash,storage),back=new URL(slides.d.getElementById('exit-btn').href);
  const returned=await page(file,back.search+back.hash,storage);assert.equal(returned.d.getElementById('review-only').checked,true);assert.equal(returned.d.querySelector('[aria-current="step"]').dataset.topic,topics[2]);
  p.d.querySelector('[name="topic-status"][value="ready"]').click();p.d.getElementById('next-topic').click();assert.equal(p.d.querySelector('[aria-current="step"]').dataset.topic,topics[0]);
  p.d.querySelector('[name="topic-status"][value="ready"]').click();assert.match(p.d.getElementById('study-next').textContent,/No topics remain/);
  p.d.getElementById('show-all-topics').click();assert.equal(p.d.getElementById('review-only').checked,false);assert.equal(p.d.querySelectorAll('#topic-path li:not([hidden])').length,topics.length);assert.doesNotMatch(new URL(p.d.querySelector('#topic-work a[href*="present.html"]').href).searchParams.get('returnStudy'),/review=1/);
  await history(p,'back');assert.equal(p.d.getElementById('review-only').checked,true);await history(p,'forward');assert.equal(p.d.getElementById('review-only').checked,false);
  for(const x of [p,slides,returned]){assert.deepEqual(x.errors,[]);x.close();}
 }
});

test('review filter updates existing slide links without redrawing the current topic',async()=>{
 const p=await page('study.html','?s=1&topic=capacity');p.d.querySelector('[name="topic-status"][value="review"]').click();p.d.getElementById('review-only').click();
 const context=()=>new URL(p.d.querySelector('#topic-work a[href*="present.html"]').href).searchParams.get('returnStudy');
 assert.match(context(),/review=1/);p.d.getElementById('show-all-topics').click();assert.doesNotMatch(context(),/review=1/);p.close();
});

test('public PhD cases stand alone and every question reveals its corresponding worked answer',async()=>{
 const workbook=await page('phd-newsvendor/index.html');
 const publicCopy=workbook.d.querySelector('main').textContent+' '+workbook.d.querySelector('meta[name="description"]').content;
 const courseLabels=/\b(?:sessions?|problem)\s+[1-5]\b|original session slides|original materials|\(1[abc]\)|POM class|source table|original slides/i;
 assert.doesNotMatch(publicCopy,courseLabels);
 assert.equal(workbook.d.querySelectorAll('a[href*="assets/session"]').length,0);
 const cases=workbook.d.querySelectorAll('.case-card');assert.equal(cases.length,5);
 let parts=0;
 for(const panel of cases)for(const answer of panel.querySelectorAll('.exercise-part .solution-content')){
  assert.ok(answer.textContent.trim().length>20);assert.doesNotMatch(answer.textContent,/undefined/);parts++;
 }
 assert.equal(parts,18);
 assert.match(workbook.d.querySelector('#case-banking .case-context').textContent,/approximately normal/i);
 const energy=Array.from(workbook.d.querySelectorAll('#case-energy .solution-content'),el=>el.textContent);
 for(const [index,match] of [[0,/1,225 daily slots/],[1,/93\.06%/],[2,/\$21,439\.96/],[3,/1,211 daily slots/],[4,/97\.05%/],[5,/\$21,793\.78/],[6,/Choose the referral network/]])assert.match(energy[index],match);
 assert.deepEqual(workbook.errors,[]);workbook.close();
 const slides=await page('phd-newsvendor/present.html','#energy-solutions');
 assert.equal(slides.d.querySelectorAll('#slide-container .solution-reveal').length,7);
 for(let i=0;i<slides.run('totalSlides');i++){
  slides.run('jumpToSlide('+i+')');assert.doesNotMatch(slides.d.querySelector('#slide-container').textContent,courseLabels);
 }
 assert.deepEqual(slides.errors,[]);slides.close();
});

test('PhD case links use the public names and still accept existing bookmarks',async()=>{
 const workbook=await page('phd-newsvendor/index.html');
 const links=Array.from(workbook.d.querySelectorAll('.case-card .case-links a'),a=>a.hash);
 assert.deepEqual(links,['#relay-studio-setup','#harborfresh-setup','#tidepool-florals-setup','#meridian-archive-setup','#cedar-labs-setup']);
 workbook.close();
 for(const [link,expected,internal] of [['#matt-profit','#relay-studio-profit','matt-profit'],['#harborfresh-prices','#harborfresh-prices','banking-financing'],['#cedar-labs-solutions','#cedar-labs-solutions','energy-solutions']]){
  const p=await page('phd-newsvendor/present.html',link);
  assert.equal(p.w.location.hash,expected);assert.equal(p.d.getElementById('slide-container').dataset.slideId,internal);
  assert.deepEqual(p.errors,[]);p.close();
 }
});
