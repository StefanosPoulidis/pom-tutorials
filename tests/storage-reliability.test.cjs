const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {JSDOM,VirtualConsole}=require(process.env.POM_JSDOM_PATH||'jsdom');
const root=path.join(__dirname,'..');
function sharedStorage(){const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};}
async function page(file,query,storage){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e));
 const dom=new JSDOM(fs.readFileSync(path.join(root,file),'utf8'),{url:'https://example.test/'+file+query,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;await new Promise(r=>w.addEventListener('load',r,{once:true}));
 Object.defineProperty(w,'localStorage',{value:storage});w.sessionStorage.setItem('pom_auth','true');w.requestAnimationFrame=()=>0;w.matchMedia=()=>({matches:true});w.ResizeObserver=class{observe(){}};w.HTMLElement.prototype.scrollIntoView=function(){};
 const c=dom.getInternalVMContext();for(const tag of w.document.querySelectorAll('script')){const src=tag.getAttribute('src')?.split('?')[0];if(src?.endsWith('config.js'))continue;vm.runInContext(src?fs.readFileSync(path.resolve(root,path.dirname(file),src),'utf8'):tag.textContent,c);}
 w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
 return {w,d:w.document,errors,run:s=>vm.runInContext(s,c),close:()=>w.close()};
}
function input(p,id,value){const el=p.d.getElementById(id);el.value=value;el.dispatchEvent(new p.w.Event('input',{bubbles:true}));}
test('separate study tabs preserve each other’s notes, assessments and mini-case steps',async()=>{
 const storage=sharedStorage(),a=await page('study.html','?s=1',storage),b=await page('study.html','?s=2',storage);
 input(a,'study-note','Capacity is output per hour');input(b,'study-note','Waiting excludes service');
 let saved=JSON.parse(storage.getItem('pom-reflections-v1'));
 assert.equal(saved['mba:capacity'].note,'Capacity is output per hour');assert.equal(saved['mba:queue'].note,'Waiting excludes service');
 const c=await page('study.html','?s=1',storage);input(a,'study-note','Use the bottleneck rate');c.d.querySelector('[name="topic-status"][value="review"]').click();
 saved=JSON.parse(storage.getItem('pom-reflections-v1'));assert.equal(saved['mba:capacity'].note,'Use the bottleneck rate');assert.equal(saved['mba:capacity'].status,'review');
 for(const p of [a,c])p.d.querySelector('[data-study-mode="case"]').click();
 input(a,'case-answer','10');c.d.querySelector('.case-step-nav [data-case-step="1"]').click();input(c,'case-answer','8');
 saved=JSON.parse(storage.getItem('pom-reflections-v1'));assert.equal(saved['case:1'].steps[0].raw,'10');assert.equal(saved['case:1'].steps[1].raw,'8');
 for(const p of [a,b,c]){assert.deepEqual(p.errors,[]);p.close();}
});
test('old tabs cannot restore deleted notes or reset case answers when saving another field',async()=>{
 const storage=sharedStorage(),a=await page('study.html','?s=1',storage);input(a,'study-note','Old note');a.d.querySelector('[data-study-mode="case"]').click();input(a,'case-answer','10');
 const b=await page('study.html','?s=1&mode=case',storage);
 a.d.querySelector('.case-step-nav [data-case-step="4"]').click();a.w.confirm=()=>true;a.d.getElementById('case-restart').click();
 b.d.querySelector('.case-step-nav [data-case-step="1"]').click();input(b,'case-answer','8');
 let saved=JSON.parse(storage.getItem('pom-reflections-v1'));assert.equal(saved['case:1'].steps[0]?.raw,undefined);assert.equal(saved['case:1'].steps[1].raw,'8');
 a.d.getElementById('clear-study').click();b.d.querySelector('[data-study-mode="topics"]').click();b.d.querySelector('[name="topic-status"][value="ready"]').click();
 saved=JSON.parse(storage.getItem('pom-reflections-v1'));assert.equal(saved['mba:capacity'].note,undefined);assert.equal(saved['case:1'],undefined);assert.equal(saved['mba:capacity'].status,'ready');
 for(const p of [a,b]){assert.deepEqual(p.errors,[]);p.close();}
});
test('bookmarks from multiple slide tabs accumulate and toggle against the latest saved list',async()=>{
 const storage=sharedStorage(),a=await page('present.html','?s=1#slide-4',storage),b=await page('present.html','?s=2#slide-5',storage),c=await page('present.html','?s=1#slide-6',storage);
 for(const p of [a,b,c])p.d.getElementById('save-slide-btn').click();
 let saved=JSON.parse(storage.getItem('pom-study-v1'));assert.deepEqual(saved['session-1'].saved,['slide-4','slide-6']);assert.deepEqual(saved['session-2'].saved,['slide-5']);
 a.d.getElementById('save-slide-btn').click();saved=JSON.parse(storage.getItem('pom-study-v1'));assert.deepEqual(saved['session-1'].saved,['slide-6']);assert.deepEqual(saved['session-2'].saved,['slide-5']);
 for(const p of [a,b,c]){assert.deepEqual(p.errors,[]);p.close();}
});
test('text backup includes recent notes from other tabs and actual mini-case draft answers',async()=>{
 const storage=sharedStorage(),a=await page('study.html','?s=1&mode=case',storage),b=await page('study.html','?s=2',storage);
 input(a,'case-answer','9.5');input(b,'study-note','Check the time unit');
 a.d.querySelector('.case-step-nav [data-case-step="3"]').click();a.d.querySelector('[name="case-choice"][value="1"]').click();
 const text=a.run('POMStudy.exportText()');assert.match(text,/Check the time unit/);assert.match(text,/Entered answer: 9.5/);assert.ok(text.includes(a.run('POM_CASES[1].steps[3].options[1]')));assert.match(text,/Status: Not tried/);
 for(const p of [a,b]){assert.deepEqual(p.errors,[]);p.close();}
});
test('editing an invalid mini-case answer clears stale validation and feedback',async()=>{
 const p=await page('study.html','?s=1&mode=case',sharedStorage());input(p,'case-answer','oops');p.d.getElementById('case-form').dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));
 assert.equal(p.d.getElementById('case-answer').getAttribute('aria-invalid'),'true');input(p,'case-answer','10');
 assert.equal(p.d.getElementById('case-answer').hasAttribute('aria-invalid'),false);assert.equal(p.d.getElementById('case-feedback').dataset.result,undefined);assert.equal(p.d.getElementById('case-feedback').textContent,'');assert.deepEqual(p.errors,[]);p.close();
});
test('Save for later in an older tab does not remove a bookmark another tab just added',async()=>{
 const storage=sharedStorage(),a=await page('present.html','?s=1#slide-4',storage),b=await page('present.html','?s=1#slide-4',storage);
 a.d.getElementById('save-slide-btn').click();assert.equal(b.d.getElementById('save-slide-btn').getAttribute('aria-pressed'),'false');b.d.getElementById('save-slide-btn').click();
 assert.deepEqual(JSON.parse(storage.getItem('pom-study-v1'))['session-1'].saved,['slide-4']);assert.equal(b.d.getElementById('save-slide-btn').getAttribute('aria-pressed'),'true');
 for(const p of [a,b]){assert.deepEqual(p.errors,[]);p.close();}
});
test('write-only storage failures preserve in-memory notes and case drafts through navigation and export',async()=>{
 const storage=sharedStorage(),setItem=storage.setItem;storage.setItem=()=>{throw Error('Quota exceeded');};
 const p=await page('study.html','?s=1',storage);input(p,'study-note','My unsaved explanation');
 assert.match(p.d.getElementById('note-status').textContent,/page visit only/);assert.match(p.run('POMStudy.exportText()'),/My unsaved explanation/);
 p.d.querySelector('[data-topic="flow"]').click();input(p,'study-note','Another unsaved explanation');p.d.querySelector('[data-topic="capacity"]').click();assert.equal(p.d.getElementById('study-note').value,'My unsaved explanation');
 p.d.querySelector('[data-study-mode="case"]').click();input(p,'case-answer','9.5');p.d.querySelector('[data-case-topic]').click();p.d.getElementById('return-case').click();assert.equal(p.d.getElementById('case-answer').value,'9.5');
 const text=p.run('POMStudy.exportText()');assert.match(text,/My unsaved explanation/);assert.match(text,/Another unsaved explanation/);assert.match(text,/Entered answer: 9.5/);
 assert.equal(storage.getItem('pom-reflections-v1'),null);
 storage.setItem=setItem;input(p,'case-answer','10');const saved=JSON.parse(storage.getItem('pom-reflections-v1'));assert.equal(saved['mba:capacity'].note,'My unsaved explanation');assert.equal(saved['mba:flow'].note,'Another unsaved explanation');assert.equal(saved['case:1'].steps[0].raw,'10');assert.match(p.d.getElementById('study-storage').textContent,/stay in this browser/);
 assert.deepEqual(p.errors,[]);p.close();
});
test('same-step edits keep answer text and assessment together across tabs, while hints remain independent',async()=>{
 const storage=sharedStorage(),a=await page('study.html','?s=1&mode=case',storage),b=await page('study.html','?s=1&mode=case',storage);
 const submit=p=>p.d.getElementById('case-form').dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));
 const saved=()=>JSON.parse(storage.getItem('pom-reflections-v1'))['case:1'].steps[0];
 input(a,'case-answer','10');submit(a);input(b,'case-answer','8');assert.equal(saved().raw,'8');assert.equal(saved().correct,null);assert.equal(saved().attempted,false);assert.equal(b.d.getElementById('case-step-status').textContent,'Not tried');
 input(b,'case-answer','10');const c=await page('study.html','?s=1&mode=case',storage);
 submit(a);input(c,'case-answer','9');assert.equal(saved().correct,null);assert.equal(saved().raw,'9');
 // B's visible draft is still 10, even though another tab changed the stored answer.
 submit(b);assert.equal(saved().raw,'10');assert.equal(saved().correct,true);assert.equal(saved().attempted,true);
 const hint=c.d.getElementById('case-hint');hint.open=true;hint.dispatchEvent(new c.w.Event('toggle'));
 assert.equal(saved().raw,'10');assert.equal(saved().correct,true);assert.equal(saved().hint,true);
 for(const p of [a,b,c]){assert.deepEqual(p.errors,[]);p.close();}
});
test('failed persistent deletion is reported rather than claiming browser notes were removed',async()=>{
 const storage=sharedStorage(),p=await page('study.html','?s=1',storage);input(p,'study-note','Previously saved note');
 storage.setItem=()=>{throw Error('Storage write blocked');};p.w.confirm=()=>true;p.d.getElementById('clear-study').click();
 assert.match(p.d.getElementById('study-action-status').textContent,/browser copy could not be removed/);assert.doesNotMatch(p.run('POMStudy.exportText()'),/Previously saved note/);
 assert.equal(JSON.parse(storage.getItem('pom-reflections-v1'))['mba:capacity'].note,'Previously saved note');assert.deepEqual(p.errors,[]);p.close();
});
