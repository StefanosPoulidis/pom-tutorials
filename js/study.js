/* Study roadmap, fresh practice and private reflection. No accounts or scores. */
'use strict';
const POMStudy = (() => {
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const storageKey='pom-reflections-v1';
  const storage=POMLocalState.open(storageKey);
  let records=storage.read(),durable=storage.available,course,topic,problem,version,reviewOnly=false,mode='topics',returnToCase=false,fromSlide='',routeSearch='',restoringRoute=false;
  const isPhD=()=>document.body.dataset.study==='phd';
  function entry(key) {
    if(!records[key]||typeof records[key]!=='object'||Array.isArray(records[key]))records[key]={};
    return records[key];
  }
  function save(options){records=storage.save(records,options);durable=storage.available;privacy();}
  function privacy(){const el=document.getElementById('study-storage');if(el)el.textContent=durable?'Your notes, self-assessments, current numeric practice attempts and mini-case progress stay in this browser, across sessions. Nothing is sent to your instructor. Export them for a backup.':'Browser storage is unavailable. Notes and practice will last only while this page stays open; export a copy before leaving.';}
  const stateKey=()=>`${isPhD()?'phd':'mba'}:${topic}`;
  function courseKey(){return isPhD()?'phd':String(course);}
  const practiceKey=()=>`practice:${courseKey()}:${topic}`;
  function savePractice(raw,attempted=false){
    // Variant, answer and assessment belong together, even with several tabs open.
    records[practiceKey()]={version,raw:String(raw).slice(0,80),attempted};
    save({replace:[[practiceKey()]]});
  }
  function slideURL(c,t){const data=POM_STUDY[c],i=data.topics.indexOf(t),slide=data.slides[i];return c==='phd'?`present.html#${slide}`:`present.html?s=${c}#slide-${slide}`;}
  function learningLinks(){
    const c=courseKey(),g=POM_TOPIC_GUIDE[topic],application=typeof POM_STUDY_APPLICATIONS!=='undefined'?POM_STUDY_APPLICATIONS[c]?.[topic]:undefined;
    const rawURL=(k,slide)=>k==='phd'?`present.html#${slide}`:`present.html?s=${k}#slide-${slide}`;
    if(c==='5'&&g.origin&&g.origin[0]!==5)return `<a href="${rawURL(String(g.origin[0]),g.origin[1])}">Learn the foundations (Session ${g.origin[0]}) →</a><a href="${slideURL(c,topic)}">This session’s revision example →</a><a href="session.html?s=5#problems">Full exam questions and inputs →</a>`;
    return `<a href="${slideURL(c,topic)}">${application&&c!=='phd'?'Start with the case setup in slides':'Learn in the slides'} →</a>${application?`<a href="${rawURL(c,application)}">Worked application →</a>`:''}${c!=='phd'&&g.origin&&g.origin[0]!=c?`<a href="${rawURL(String(g.origin[0]),g.origin[1])}">Earlier explanation (Session ${g.origin[0]}) →</a>`:''}`;
  }
  function workspaceURL(s,id){return `study.html?s=${s.number||'phd'}${id?'&topic='+id:''}`;}
  function sessionEntry(s) {
    return `<section class="session-learning-entry" aria-label="Session study options"><div class="study-entry-actions"><a class="btn btn-primary" href="present.html?s=${s.number}">Open slides</a><a class="btn btn-secondary" href="${workspaceURL(s)}">Open study workspace</a><a class="btn btn-secondary" href="${workspaceURL(s)}&mode=case">Try the session mini-case</a></div><p>Learn in the slides, practise one topic with explanations and hints, then connect the ideas in a mini-case</p></section>`;
  }
  function roadmap(s) {
    const c=String(s.number||'phd'),data=POM_STUDY[c];
    return `<section class="section study-roadmap" id="study-path"><h2>Your study path</h2><p>${data.intro}</p><ol>${data.topics.map((id,i)=>`<li><a href="${workspaceURL(s,id)}">${POM_PRACTICE[id].title}</a><span>${POM_TOPIC_GUIDE[id].goal}</span></li>`).join('')}</ol><p>Choose a topic to open its explanation, practice and notes in the study workspace</p></section>`;
  }
  function decorate(s,i){
    let a=document.getElementById('study-tools-link');if(!a){a=document.createElement('a');a.id='study-tools-link';a.className='presenter-btn';a.textContent='Study workspace';document.querySelector('.presenter-actions')?.prepend(a);}
    a.href=workspaceURL(s,POMLearning.topicFor(s,i))+'&from='+encodeURIComponent(s.teachingSlides[i].id||'slide-'+(i+1));
    // A prerequisite may belong to another session. Keep a direct route back to
    // the practice task, rather than requiring the student to reconstruct it.
    const back=practiceReturn(s),exit=document.getElementById('exit-btn');
    if(back&&exit){exit.href=back.href;exit.textContent=`← ${back.label} practice`;exit.setAttribute('aria-label',`Back to my practice (${back.label})`);a.textContent='This slide’s practice';}
  }
  function practiceReturn(s){
    const raw=new URLSearchParams(location.search).get('returnStudy');if(!raw)return null;
    const p=new URLSearchParams(raw),c=p.get('s'),t=p.get('topic');
    // Accept only known course/topic values and reconstruct an internal URL.
    // Public PhD routes never turn into an MBA route (or vice versa).
    if(!Object.hasOwn(POM_STUDY,c)||!Object.hasOwn(POM_PRACTICE,t)||(c==='phd')!==!s.number)return null;
    const allowed=POM_STUDY[c].topics.includes(t)||(c==='phd'?Object.values(POM_PHD_SUPPORT).includes(t):(POM_SUPPORT_RANGES[c]||[]).some(([, ,id])=>id===t));
    if(!allowed)return null;
    const q=new URLSearchParams({s:c,topic:t});
    if(p.get('review')==='1')q.set('review','1');
    if(p.get('mode')==='case')q.set('mode','case');
    else if(p.get('return')==='case')q.set('return','case');
    const step=Number(p.get('step'));if((q.has('mode')||q.has('return'))&&Number.isInteger(step)&&step>=1&&step<=POM_CASES[c].steps.length+1)q.set('step',String(step));
    const from=p.get('from');if(/^[a-z][a-z0-9-]{0,79}$/.test(from||''))q.set('from',from);
    return {href:`study.html?${q}#${q.has('mode')?'case-work':'topic-work'}`,label:c==='phd'?'PhD':'Session '+c};
  }
  function connectSlideDetours(){
    const presenter=new URL('present.html',location.href);
    document.querySelectorAll('#topic-work a[href]').forEach(a=>{
      const url=new URL(a.getAttribute('href'),location.href);
      if(url.origin!==presenter.origin||url.pathname!==presenter.pathname)return;
      url.searchParams.set('returnStudy',currentSearch());a.href=url.pathname+url.search+url.hash;
    });
  }
  function init(){
    if(!document.getElementById('study-root'))return;
    const params=new URLSearchParams(location.search);course=isPhD()?'phd':(['1','2','3','4','5'].includes(params.get('s'))?params.get('s'):'1');
    reviewOnly=params.get('review')==='1';
    const data=POM_STUDY[course],requested=params.get('topic');mode=params.get('mode')==='case'?'case':'topics';returnToCase=params.get('return')==='case'&&mode==='topics';fromSlide=/^[a-z][a-z0-9-]{0,79}$/.test(params.get('from')||'')?params.get('from'):'';
    // Contextual slide links can target a related topic outside the core roadmap.
    if(Object.hasOwn(POM_PRACTICE,requested)&&!data.topics.includes(requested)){
      const anchor=isPhD()?Object.entries(POM_PHD_SUPPORT).find(([,id])=>id===requested)?.[0]:(POM_SUPPORT_RANGES[course]||[]).find(([, ,id])=>id===requested)?.[0];
      if(anchor){data.topics=[...data.topics,requested];data.slides=[...data.slides,anchor];}
    }
    topic=data.topics.includes(requested)?requested:data.topics[0];
    document.title=`${data.title} · Study workspace | POM Tutorials`;
    document.getElementById('study-root').innerHTML=`<header class="study-heading"><a href="${isPhD()?'index.html':'session.html?s='+course}">← Back to session</a>${fromSlide?`<a class="study-return-slide" href="present.html${isPhD()?'':'?s='+course}#${fromSlide}">← Back to the slide I was reading</a>`:''}<p class="study-eyebrow">Study workspace · ${isPhD()?'PhD':'Session '+course}</p><h1>${data.title}</h1><p id="topic-intro">${data.intro}</p><div class="study-mode-nav" aria-label="Choose how to study"><button type="button" data-study-mode="topics">Study by topic</button><button type="button" data-study-mode="case">Session mini-case</button></div><a class="study-mobile-jump" id="study-jump" href="#topic-work">Go to the current topic ↓</a></header>
      <div class="study-layout" id="topic-layout"><aside class="study-sidebar" aria-label="Study path"><details id="topic-picker" open><summary>Choose a topic</summary>${!isPhD()?`<label for="study-course">Session</label><select id="study-course">${Object.entries(POM_STUDY).filter(([k])=>k!=='phd').map(([k,d])=>`<option value="${k}" ${k==course?'selected':''}>${k}. ${d.title}</option>`).join('')}</select>`:''}<label class="study-review-toggle"><input id="review-only" type="checkbox"> Show my review list</label><nav id="topic-path" aria-label="Topics"></nav><p id="review-count" role="status"></p><button type="button" id="mix-practice">Mix the topics</button><p class="study-small">Your own “Review again” choices come first in mixed practice</p><details><summary>Before this session</summary><p>${data.before}</p></details></details></aside>
      <div id="topic-work" class="study-work"></div></div><div id="case-work" class="study-work study-case-panel" hidden></div>
      <footer class="study-footer"><p id="study-storage"></p><button id="export-study" type="button">Export my notes</button><details><summary>Manage my local notes</summary><p>Delete workspace notes, self-assessments, practice attempts and mini-case progress. Saved slides are kept.</p><button type="button" id="clear-study">Delete workspace notes</button></details><p id="study-action-status" role="status"></p></footer>`;
    const picker = document.getElementById('topic-picker');
    const narrowScreen = window.matchMedia?.('(max-width: 800px)');
    picker.open = !narrowScreen?.matches;
    narrowScreen?.addEventListener?.('change', event => { picker.open = !event.matches; });
    document.getElementById('study-course')?.addEventListener('change',e=>location.assign(`study.html?s=${e.target.value}`));
    document.getElementById('review-only').checked=reviewOnly;
    document.getElementById('review-only').addEventListener('change',e=>setReviewFilter(e.target.checked));
    document.getElementById('mix-practice').addEventListener('click',mix);
    document.getElementById('export-study').addEventListener('click',exportNotes);
    document.getElementById('clear-study').addEventListener('click',()=>{if(!window.confirm('Delete all workspace notes, self-assessments, practice attempts and mini-case progress in this browser?'))return;records={};save({replaceAll:true});renderTopic();if(mode==='case')openCase();document.getElementById('study-action-status').textContent=durable?'Workspace notes deleted':'Notes cleared for this page only. The browser copy could not be removed; it may return after reload.';});
    document.querySelectorAll('[data-study-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.studyMode,true));
    restoreCaseStep(params);renderTopic();setMode(mode);privacy();
    window.addEventListener('popstate',()=>{
      if(location.search===routeSearch)return; // A same-page jump needs no rerender.
      const params=new URLSearchParams(location.search),requested=params.get('topic');
      if(!data.topics.includes(requested))return;
      topic=requested;reviewOnly=params.get('review')==='1';document.getElementById('review-only').checked=reviewOnly;mode=params.get('mode')==='case'?'case':'topics';returnToCase=params.get('return')==='case'&&mode==='topics';
      restoringRoute=true;restoreCaseStep(params);renderTopic();setMode(mode,true);restoringRoute=false;routeSearch=location.search;
    });
  }
  function restoreCaseStep(params){
    const step=Number(params.get('step'));
    if((mode==='case'||returnToCase)&&Number.isInteger(step)&&step>=1&&step<=POM_CASES[courseKey()].steps.length+1){entry('case:'+courseKey()).index=step-1;save({replace:[['case:'+courseKey(),'index']]});}
  }
  function currentSearch(){
    const index=records['case:'+courseKey()]?.index;
    const step=mode==='case'||returnToCase?'&step='+((Number.isInteger(index)&&index>=0&&index<=POM_CASES[courseKey()].steps.length?index:0)+1):'';
    return `?s=${course}&topic=${topic}${reviewOnly?'&review=1':''}${mode==='case'?'&mode=case':''}${step}${returnToCase?'&return=case':''}${fromSlide?'&from='+encodeURIComponent(fromSlide):''}`;
  }
  function updateURL(push=false){
    if(restoringRoute)return;
    const search=currentSearch();
    if(search!==location.search)history[push?'pushState':'replaceState'](null,'',search);
    routeSearch=search;
  }
  function saveCase(change){
    const base=['case:'+courseKey(),'steps'];
    const replace=change===true?[base]:Number.isInteger(change?.answer)?['raw','attempted','correct'].map(field=>[...base,String(change.answer),field]):[];
    save(replace.length?{replace}:undefined);
  }
  function openCase(){records=storage.sync(records);POMCaseStudy.mount({course:courseKey(),read:()=>entry('case:'+courseKey()),save:saveCase,onNavigate:()=>updateURL(true),onTopic:id=>{
    const data=POM_STUDY[courseKey()];
    if(!data.topics.includes(id))return;
    returnToCase=true;select(id);
  }});}
  function setMode(value,focus=false){
    const wasCase=mode==='case';
    mode=value==='case'?'case':'topics';
    if(mode==='topics'&&wasCase&&!returnToCase)renderTopic();
    document.getElementById('topic-layout').hidden=mode==='case';document.getElementById('case-work').hidden=mode!=='case';
    document.querySelectorAll('[data-study-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studyMode===mode)));
    document.getElementById('topic-intro').hidden = mode === 'case';
    const jump=document.getElementById('study-jump');jump.classList.toggle('case-skip-link',mode==='case');jump.href=mode==='case'?'#case-work':'#topic-work';jump.textContent=mode==='case'?'Go to the mini-case ↓':'Go to the current topic ↓';
    if(mode==='case'){returnToCase=false;openCase();}updateURL(focus);
    if(focus)document.getElementById(mode==='case'?'case-title':'topic-title').focus();
  }
  function renderPath(){
    const data=POM_STUDY[courseKey()],prefix=isPhD()?'phd':'mba';
    let count=0;document.getElementById('topic-path').innerHTML=`<ol>${data.topics.map((id,i)=>{
      const status=entry(`${prefix}:${id}`).status,review=status==='review';if(review)count++;
      return `<li ${reviewOnly&&!review?'hidden':''}><button type="button" data-topic="${id}" ${id===topic?'aria-current="step"':''}><span>${i+1}. ${POM_PRACTICE[id].title}</span>${review || status==='ready' ? `<small>${review?'Review again':'Ready to move on'}</small>` : ''}</button></li>`;
    }).join('')}</ol>`;
    document.getElementById('review-count').textContent=count?`${count} ${count===1?'topic':'topics'} on your review list`:(reviewOnly?'Your review list is empty. Turn off the filter to see all topics.':'Mark any topic “Review again” to build your own list');
    document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>select(b.dataset.topic));
  }
  function select(id){
    topic=id;
    mode='topics';
    if (window.matchMedia?.('(max-width: 800px)')?.matches) {
      document.getElementById('topic-picker').open = false;
    }
    renderTopic();
    setMode('topics',true);
  }
  function renderTopic(){
    records=storage.sync(records);
    const data=POM_STUDY[courseKey()],i=data.topics.indexOf(topic),p=POM_PRACTICE[topic],g=POM_TOPIC_GUIDE[topic],record=entry(stateKey());
    document.getElementById('topic-work').innerHTML=`<h2 id="topic-title" tabindex="-1">${p.title}</h2><p class="study-goal">${g.goal}</p>${returnToCase?`<button type="button" id="return-case">← Back to the mini-case${Number.isInteger(entry('case:'+courseKey()).index)&&entry('case:'+courseKey()).index<4?' · Step '+(entry('case:'+courseKey()).index+1):''}</button>`:''}
      <div class="study-prerequisite"><strong>Start with:</strong> ${g.prerequisite}<div class="study-links">${learningLinks()}</div></div>
      <details class="study-reference"><summary>Formula, assumptions and a use case</summary>${POMLearning.guideHTML(topic)}</details>
      ${topic==='quantile'?normalBridge():topic==='waiting'?cvBridge():''}
      <details class="study-explanation" id="topic-explanation" ${returnToCase?'open':''}><summary>Understand: explanation and worked example</summary>${POMLearning.explainHTML(topic,'workspace')}</details>
      <section class="study-practice" aria-labelledby="fresh-title"><h3 id="fresh-title">${POMFresh.make(topic,0)?'Try a fresh problem':'Try explaining the decision'}</h3><div id="fresh-problem"></div></section>
      ${POMFresh.make(topic,0)?`<details class="study-explanation"><summary>Concept check and further challenge</summary>${POMLearning.practiceHTML(topic,'workspace')}</details>`:''}
      ${topic==='modelchoice'?qualitativeRoute():''}
      ${topic==='behavior'?`<div class="study-prerequisite"><h3>Extend the benchmark</h3><p>Change one model assumption, state a behavioral prediction and describe the evidence that could distinguish it from an alternative explanation</p><a href="present.html#research-question">Explore a research question →</a></div>`:''}
      <section class="study-reflection" aria-labelledby="reflection-title"><h3 id="reflection-title">What would you want to remember?</h3><label for="study-note">A question, a mistake to avoid, or the reasoning in your own words</label><textarea id="study-note" rows="3" maxlength="8000" placeholder="${isPhD()?'For example, what changes about my order if the cost of a shortage rises?':'For example: I used the service rate instead of the arrival rate in Little’s law…'}">${esc(typeof record.note==='string'?record.note:'')}</textarea><p id="note-status" role="status"></p>
      <fieldset><legend>My self-assessment</legend>${[['review','Review again'],['ready','Ready to move on'],['','Not assessed']].map(([v,l])=>`<label><input type="radio" name="topic-status" value="${v}" ${(record.status||'')===v?'checked':''}> ${l}</label>`).join('')}</fieldset><p class="study-small">A personal reminder, not a grade or a claim of mastery</p></section>
      <div class="study-next" id="study-next"></div>`;
    document.getElementById('study-note').addEventListener('input',e=>{entry(stateKey()).note=e.target.value;save();document.getElementById('note-status').textContent=durable?'Saved in this browser':'Kept for this page visit only';});
    document.querySelectorAll('[name="topic-status"]').forEach(r=>r.onchange=()=>{entry(stateKey()).status=r.value;save();renderPath();renderNext();});
    document.querySelectorAll('[data-cv-check]').forEach(b=>b.onclick=()=>{document.getElementById('cv-feedback').textContent=b.dataset.cvCheck==='lower'?'Yes. The variability multiplier falls while utilization stays unchanged. Under the approximation, waiting falls.':'The mean service time and arrival rate stay fixed, so utilization does not change. The variability multiplier falls.';});
    document.getElementById('return-case')?.addEventListener('click',()=>setMode('case',true));
    renderProblem();renderPath();renderNext();connectSlideDetours();
  }
  function reviewTopics(){const prefix=isPhD()?'phd':'mba';return POM_STUDY[courseKey()].topics.filter(id=>records[`${prefix}:${id}`]?.status==='review');}
  function setReviewFilter(value){
    records=storage.sync(records);reviewOnly=value;document.getElementById('review-only').checked=value;
    const ids=reviewTopics();
    if(value&&ids.length&&!ids.includes(topic))select(ids[0]);
    else {renderPath();renderNext();updateURL(true);connectSlideDetours();}
  }
  function renderNext(){
    const data=POM_STUDY[courseKey()],ids=reviewOnly?reviewTopics():data.topics,i=ids.indexOf(topic),next=ids[i+1];
    const el=document.getElementById('study-next');
    if(reviewOnly){
      el.innerHTML=`<p>${ids.length?(next?'Continue through the topics you marked “Review again”':'You reached the last topic on your review list. Keep a topic marked until you feel ready to move on'):'No topics remain on your review list. You can keep working here or return to all topics'}</p>${next?`<button type="button" id="next-topic">Next review topic: ${POM_PRACTICE[next].title} →</button>`:''}<button type="button" id="show-all-topics">Show all topics</button>`;
      document.getElementById('show-all-topics').onclick=()=>setReviewFilter(false);
    } else {
      el.innerHTML=next?`<button type="button" id="next-topic">Next: ${POM_PRACTICE[next].title} →</button>`:`<button type="button" id="apply-mini-case">Put the ideas together: session mini-case →</button><a href="${isPhD()?'index.html#practice':'session.html?s='+course+'#problems'}">${isPhD()?'Apply this to the jersey and cold-storage cases':'Apply this to the original exercises'} →</a>${['3','phd'].includes(courseKey())?`<a href="${isPhD()?'../':''}newsvendor-game.html">Apply it in the Newsvendor Challenge →</a>`:''}${data.next?`<a href="study.html?s=${data.next}">Next session →</a>`:''}`;
      document.getElementById('apply-mini-case')?.addEventListener('click',()=>setMode('case',true));
    }
    document.getElementById('next-topic')?.addEventListener('click',()=>select(next));
  }
  function renderProblem(){
    const saved=entry(practiceKey());
    version=Number.isInteger(saved.version)&&saved.version>=0&&saved.version<12?saved.version:Math.floor(Math.random()*12);
    problem=POMFresh.make(topic,version);const target=document.getElementById('fresh-problem');
    if(!problem){target.innerHTML='<p>Choose an answer, then explain which assumptions support it. Use your notes below to develop the argument.</p>'+POMLearning.practiceHTML(topic,'workspace');return;}
    target.innerHTML=`${topic==='queuepool'?'<div class="study-prerequisite"><strong>Optional exact M/M/2 exercise</strong><p>The slides use a general waiting-time approximation. This exercise instead uses the exact result for two identical servers, Poisson arrivals and independent exponential service</p><p>With ρ = λ/(2μ), Wq = ρ²/[μ(1−ρ²)]. Rates per hour give Wq in hours</p></div>':''}<p>${problem.question}</p><form id="fresh-form" novalidate><label for="fresh-answer">Your answer (${problem.unit})</label><div class="study-answer-row"><input id="fresh-answer" type="text" inputmode="decimal" autocomplete="off" aria-describedby="rounding-note fresh-feedback"><button type="submit">Check answer</button></div><p id="rounding-note" class="study-small">${problem.tolerance===0?'Enter the exact quantity':'Use at least two decimal places when needed; answers within 0.01 are accepted'}</p><p id="fresh-feedback" role="status" aria-live="polite"></p></form>
      <details class="fresh-hints"><summary>Hint 1: choose the method</summary><p>${problem.hints[0]}</p><details><summary>Hint 2: set up the calculation</summary><p>${problem.hints[1]}</p></details></details>
      <details class="fresh-solution"><summary>Worked reasoning</summary>${POMFresh.solutionHTML(problem)}<p><strong>Answer: ${POMFresh.fmt(problem.answer)} ${problem.unit}</strong></p><p>Before moving on, explain which assumption made this calculation possible</p></details><button type="button" id="new-variant">Try new numbers</button>`;
    const input=document.getElementById('fresh-answer');input.maxLength=80;
    input.value=typeof saved.raw==='string'?saved.raw.slice(0,80):'';
    const showFeedback=()=>{const result=POMFresh.check(problem,input.value),feedback=document.getElementById('fresh-feedback');feedback.textContent=result.message;feedback.dataset.result=result.valid?(result.correct?'correct':'retry'):'invalid';input.setAttribute('aria-invalid',String(!result.valid));};
    if(saved.attempted)showFeedback();
    document.getElementById('fresh-form').onsubmit=e=>{e.preventDefault();showFeedback();savePractice(input.value,true);};
    input.addEventListener('input',()=>{const feedback=document.getElementById('fresh-feedback');feedback.textContent='';delete feedback.dataset.result;input.removeAttribute('aria-invalid');savePractice(input.value);});
    document.getElementById('new-variant').onclick=()=>{version=(version+1)%12;savePractice('');renderProblem();document.getElementById('fresh-answer').focus();};
    // Keep the question stable when the student detours to its slide explanation.
    if(!Number.isInteger(saved.version)||saved.version<0||saved.version>=12)savePractice(input.value);
  }
  function normalBridge(){const root=isPhD()?'present.html#':'present.html?s=3#slide-';return `<details class="study-bridge"><summary>Need the Normal-distribution steps first?</summary><ol><li>A CDF is F(x) = P(D ≤ x), the probability of demand at or below x</li><li>Standardize: z = (Q−μ)/σ, where σ is the standard deviation</li><li>Find z with Φ(z) = CR, then set Q = max(0, μ+σz)</li><li>If quantities must be integers, compare adjacent feasible integer quantities around the continuous optimum</li><li>For expected shortage, use the loss function L(z), not Φ(z)</li></ol><p>Here N(μ, σ²) means a Normal distribution with mean μ and variance σ²</p><div class="study-links"><a href="${root+(isPhD()?'demand-cdf':'10')}">CDF meaning</a><a href="${root+(isPhD()?'normal-table':'11')}">Normal table</a><a href="${root+(isPhD()?'normal-loss':'12')}">Loss function</a></div></details>`;}
  function cvBridge(){return `<details class="study-bridge"><summary>Before the general waiting formula: variability</summary><p>Mean service time 6 minutes, SD 3 minutes gives CV = 3/6 = 0.5. With Poisson arrivals, the variability factor is (1² + 0.5²)/2 = 0.625</p><p>If service SD falls but the mean and arrival rate stay the same, what changes?</p><button type="button" data-cv-check="lower">Waiting falls; utilization stays the same</button> <button type="button" data-cv-check="utilization">Utilization falls</button><p id="cv-feedback" role="status"></p><p>The M/M/1 problem below assumes exponential service (CV = 1). Do not use it as the exact formula for other service distributions.</p></details>`;}
  function qualitativeRoute(){return `<details class="study-bridge" open><summary>Prepare for the qualitative exam questions too</summary><p>Numeric practice is only part of exam preparation. For marketplace, incentives and contract-design questions, write a short argument using:</p><ol><li>Who makes the decision?</li><li>What is the incentive or information problem?</li><li>What operational outcome does it affect?</li><li>What change would help, and why?</li><li>What trade-off or assumption could reverse the recommendation?</li></ol><a href="session.html?s=5#practice-exams">Open the original exam materials and solutions →</a></details>`;}
  function mix(){const ids=POM_STUDY[courseKey()].topics,prefix=isPhD()?'phd':'mba',review=ids.filter(id=>entry(`${prefix}:${id}`).status==='review'),pool=review.length?review:ids;const candidates=pool.filter(id=>id!==topic);select((candidates.length?candidates:pool)[Math.floor(Math.random()*(candidates.length||pool.length))]);}
  function exportText(){
    records=storage.sync(records);
    const notes=Object.entries(records).filter(([k,r])=>/^(mba|phd):/.test(k)&&r&&typeof r==='object'&&(r.note||r.status)).map(([key,r])=>`## ${key.startsWith('phd:')?'PhD':'MBA'} · ${POM_PRACTICE[key.split(':')[1]]?.title||key}\nSelf-assessment: ${r.status==='review'?'Review again':r.status==='ready'?'Ready to move on':'Not assessed'}\n\n${typeof r.note==='string'?r.note:''}\n`).join('\n');
    const cases=Object.entries(records).filter(([key,r])=>r&&typeof r==='object'&&key.startsWith('case:')&&Object.hasOwn(POM_CASES,key.slice(5))).map(([key,r])=>{
      const data=POM_CASES[key.slice(5)];
      return '\n## Mini-case: '+data.title+'\n'+data.steps.map((q,i)=>{
        const step=r.steps?.[i]||{},raw=typeof step.raw==='string'?step.raw:'',answer=q.options?(q.options[Number(raw)]??raw):raw+(raw?' '+q.unit:'');
        return `Step ${i+1}: ${q.question}\nStatus: ${POMCaseStudy.label(step)}\nEntered answer: ${raw?answer:'Not entered'}\n`;
      }).join('\n')+'\n';
    }).join('');
    const attempts=Object.entries(records).filter(([key,r])=>key.startsWith('practice:')&&r&&typeof r.raw==='string'&&r.raw).map(([key,r])=>{
      const [,c,t]=key.split(':'),q=Object.hasOwn(POM_PRACTICE,t)&&Number.isInteger(r.version)&&POMFresh.make(t,r.version);
      if(!q)return '';
      const scratch=document.createElement('div');scratch.innerHTML=q.question;
      return `\n## Practice: ${c==='phd'?'PhD':'Session '+c} · ${POM_PRACTICE[t].title}\n${scratch.textContent}\nEntered answer: ${r.raw} ${q.unit}\n${r.attempted?'Last check: '+POMFresh.check(q,r.raw).message:'Not checked yet'}\n`;
    }).join('');
    return '# My POM study notes\n\n'+notes+cases+attempts;
  }
  function exportNotes(){const blob=new Blob([exportText()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='POM-study-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.getElementById('study-action-status').textContent='Notes exported';}
  return {init,sessionEntry,roadmap,decorate,workspaceURL,slideURL,exportText};
})();
