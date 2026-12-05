const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {JSDOM, VirtualConsole} = require(process.env.POM_JSDOM_PATH || 'jsdom');
const base = path.join(__dirname,'..');
async function page(file, query='', {auth=true, saved=null, storageFails=false}={}) {
  const errors=[];
  const vc = new VirtualConsole(); vc.on('jsdomError', e=>errors.push(e));
  const dom=new JSDOM(fs.readFileSync(path.join(base,file),'utf8'), {url:`https://example.test/${file}${query}`,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
  const w=dom.window;
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  w.requestAnimationFrame=()=>0;
  w.matchMedia=()=>({matches:true});
  w.ResizeObserver=class {observe(){} disconnect(){}};
  w.HTMLElement.prototype.scrollIntoView=function(){};
  w.HTMLElement.prototype.scrollBy=function(){};
  if(auth)w.sessionStorage.setItem('pom_auth','true');
  if(saved)w.localStorage.setItem('pom-study-v1',JSON.stringify(saved));
  if(storageFails)Object.defineProperty(w,'localStorage',{get(){throw Error('Storage blocked');}});
  const context=dom.getInternalVMContext();
  for(const script of w.document.querySelectorAll('script[src]')) {
    const src=script.getAttribute('src').split('?')[0];
    if(src.endsWith('/config.js') || src==='js/config.js')continue;
    vm.runInContext(fs.readFileSync(path.resolve(base,path.dirname(file),src),'utf8'),context,{filename:src});
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  return {dom,w,document:w.document,errors,run:code=>vm.runInContext(code,context)};
}
test('all MBA slides render with original hints plus mapped practice; IDs stay unique', async()=>{
  let covered=0,total=0;
  for(let n=1;n<=5;n++) {
    const p=await page('present.html',`?s=${n}`);
    const count=p.run('session.teachingSlides.length');
    for(let i=0;i<count;i++){
      p.run(`currentSlide=${i};renderSlide(currentSlide)`);
      const original=p.run('session.teachingSlides[currentSlide].hints?.length || 0');
      const mapped=p.run('POMLearning.topicFor(session,currentSlide)');
      assert.equal(p.document.querySelectorAll('.hint-panel').length,original+(mapped?2:0));
      if(mapped){covered++;assert.equal(p.document.querySelectorAll('.quick-check').length,1);}
      const ids=[...p.document.querySelectorAll('[id]')].map(x=>x.id);
      assert.equal(new Set(ids).size,ids.length,`duplicate ID at S${n} slide ${i+1}`);
      assert.equal(p.run('location.hash'),`#slide-${i+1}`);total++;
    }
    assert.deepEqual(p.errors,[]);p.dom.window.close();
  }
  assert.equal(total,155);assert.equal(covered,145);
});
test('all PhD slides render; core and optional order, builds and reference tables survive',async()=>{
  const p=await page('phd-newsvendor/present.html');
  assert.equal(p.run('totalSlides'),48);
  p.run('setExtensions(true)');
  assert.equal(p.run('totalSlides'),59);
  const slideIds=p.run('session.teachingSlides.map(s=>s.id)');
  for(const id of p.run('Object.keys(POM_PHD_SUPPORT)'))assert.ok(slideIds.includes(id),`Unknown PhD mapping: ${id}`);
  for(let i=0;i<59;i++){
    p.run(`currentSlide=${i};renderSlide(currentSlide)`);
    assert.ok(p.document.querySelector('.slide-container').textContent.trim());
    const ids=[...p.document.querySelectorAll('[id]')].map(x=>x.id);
    assert.equal(new Set(ids).size,ids.length,`duplicate ID at PhD slide ${i+1}`);
  }
  p.run("jumpToSlide(session.teachingSlides.findIndex(s=>s.id==='big-picture'))");
  assert.equal(p.run('buildState.shown'),1);p.run('nextSlide()');assert.equal(p.run('buildState.shown'),2);
  p.run("jumpToSlide(session.teachingSlides.findIndex(s=>s.id==='normal-table'))");
  assert.match(p.document.querySelector('.hint-bar').textContent,/Table 1/);
  assert.deepEqual(p.errors,[]);p.dom.window.close();
});
test('quick-check feedback, progressive disclosures and explorer outputs work',async()=>{
  const p=await page('present.html','?s=3#slide-7');
  const field=p.document.querySelector('[data-quickcheck="marginal"]');
  const radios=field.querySelectorAll('input');
  radios[0].click();assert.equal(field.querySelector('.check-feedback').dataset.correct,'false');
  radios[1].click();assert.equal(field.querySelector('.check-feedback').dataset.correct,'true');
  assert.equal(field.parentElement.querySelector('details').open,false);
  const slider=p.document.querySelector('[data-explorer="quantile"]');
  slider.value='3';slider.dispatchEvent(new p.w.Event('input',{bubbles:true}));
  assert.match(p.document.querySelector('.explorer-result').textContent,/0.88.*30/);
  const before=p.run('currentSlide');
  slider.dispatchEvent(new p.w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true}));
  assert.equal(p.run('currentSlide'),before);
  radios[0].dispatchEvent(new p.w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true,cancelable:true}));
  assert.equal(p.run('currentSlide'),before);
  assert.deepEqual(p.errors,[]);p.dom.window.close();
});
test('saved filters, empty search, focus trap and Escape work in MBA and PhD',async()=>{
  for(const [file,query] of [['present.html','?s=1#slide-6'],['phd-newsvendor/present.html','#critical-ratio']]){
    const p=await page(file,query);
    p.document.getElementById('save-slide-btn').click();
    assert.equal(p.document.getElementById('save-slide-btn').getAttribute('aria-pressed'),'true');
    p.document.getElementById('slide-counter').focus();p.run('openSlideJump()');
    assert.equal(p.document.activeElement.id,'slide-search');
    assert.ok(p.document.getElementById('slide-viewport').hasAttribute('inert'));
    p.document.getElementById('saved-only').click();
    assert.equal(p.document.querySelectorAll('.sj-item:not([hidden])').length,1);
    const input=p.document.getElementById('slide-search'); input.value='impossible query';input.dispatchEvent(new p.w.Event('input',{bubbles:true}));
    assert.equal(p.document.querySelectorAll('.sj-item:not([hidden])').length,0);
    assert.match(p.document.getElementById('slide-search-count').textContent,/Try another/);
    const close=p.document.querySelector('.slide-jump-header button');close.focus();
    close.dispatchEvent(new p.w.KeyboardEvent('keydown',{key:'Tab',shiftKey:true,bubbles:true,cancelable:true}));
    assert.equal(p.document.activeElement.id,'saved-only');
    input.focus();input.dispatchEvent(new p.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    assert.equal(p.document.getElementById('slide-jump-overlay'),null);
    assert.equal(p.document.activeElement.id,'slide-counter');
    assert.equal(p.document.getElementById('slide-viewport').hasAttribute('inert'),false);
    assert.deepEqual(p.errors,[]);p.dom.window.close();
  }
});
test('resume, direct links, corrupt/blocked storage and authentication boundaries',async()=>{
  const saved={'session-2':{last:'slide-8',saved:['slide-8']}};
  let p=await page('present.html','?s=2',{saved});
  assert.match(p.document.getElementById('study-resume').textContent,/slide 8/);
  p.document.querySelector('#study-resume button').click();assert.equal(p.run('currentSlide'),7);p.dom.window.close();
  p=await page('present.html','?s=2#slide-999',{saved});assert.equal(p.run('currentSlide'),33);p.dom.window.close();
  p=await page('present.html','?s=2',{saved:{'session-2':{last:99,saved:'bad'}}});p.document.getElementById('save-slide-btn').click();assert.deepEqual(p.errors,[]);p.dom.window.close();
  p=await page('present.html','?s=2',{storageFails:true});p.document.getElementById('save-slide-btn').click();assert.match(p.document.getElementById('study-save-status').textContent,/unavailable/);assert.deepEqual(p.errors,[]);p.dom.window.close();
  for(const file of ['present.html','session.html','index.html']){
    p=await page(file,'?s=1',{auth:false});assert.equal(p.document.getElementById('app-content').style.display,'none');p.dom.window.close();
  }
  p=await page('phd-newsvendor/present.html','',{auth:false});assert.equal(p.run('totalSlides'),48);assert.ok(![...p.document.scripts].some(s=>s.src.endsWith('/js/content.js')));p.dom.window.close();
});
test('each session workbook has a working practice lab and every check has one valid answer',async()=>{
  for(let n=1;n<=5;n++){
    const p=await page('session.html',`?s=${n}`);
    assert.ok(p.document.querySelectorAll('.practice-topic').length>=4);
    for(const id of p.run(`POM_SESSION_PRACTICE[${n}]`)){
      const field=p.document.querySelector(`[data-quickcheck="${id}"]`),correct=p.run(`POM_PRACTICE['${id}'].check[2]`);
      field.querySelectorAll('input')[correct].click();assert.equal(field.querySelector('.check-feedback').dataset.correct,'true');
    }
    const ids=[...p.document.querySelectorAll('[id]')].map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
    assert.deepEqual(p.errors,[]);p.dom.window.close();
  }
});
test('interactive models agree with exhaustive expected-profit and queue formulas',async()=>{
  const p=await page('session.html','?s=3');
  for(let cost=3;cost<=9.00001;cost+=.2){
    const m=p.run(`POMLearning.orderMetrics(${cost})`);
    const profit=q=>[10,20,30].reduce((sum,d,i)=>sum+[.2,.5,.3][i]*(10*Math.min(q,d)+2*Math.max(0,q-d)-cost*q),0);
    for(let q=0;q<=40;q++)assert.ok(profit(m.q)>=profit(q)-1e-8);
  }
  for(let v=10;v<=98;v++){
    const m=p.run(`POMLearning.queueMetrics(${v}/100)`);
    const lambda=v/10,mu=10;
    assert.ok(Math.abs(m.total-60/(mu-lambda))<1e-8);
  }
  assert.throws(()=>p.run('POMLearning.queueMetrics(1)'));p.dom.window.close();
});
test('topic mappings respect recycling versus direct recovery, and capacity substitution',async()=>{
  const p=await page('present.html','?s=1');
  assert.equal(p.run('POMLearning.topicFor(session,29)'),'yields');
  assert.equal(p.run('POMLearning.topicFor(session,33)'),'rework');
  assert.equal(p.run('POMLearning.topicFor(SESSIONS[2],30)'),'marginal');
  for(const [n,ranges] of Object.entries(p.run('POM_SUPPORT_RANGES'))){
    const used=new Set();
    for(const [a,b,id] of ranges){
      assert.ok(p.run(`Boolean(POM_PRACTICE['${id}'])`));
      for(let i=a;i<=b;i++){assert.ok(!used.has(i));used.add(i);assert.ok(i<=p.run(`SESSIONS[${n}-1].teachingSlides.length`));}
    }
  }
  p.dom.window.close();
});
