/* Study roadmap, fresh practice and private reflection. No accounts or scores. */
'use strict';
const POMStudy = (() => {
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const storageKey='pom-reflections-v1';
  let records={},durable=true,course,topic,problem,version=Math.floor(Math.random()*12),reviewOnly=false,mode='topics';
  try { const raw=JSON.parse(localStorage.getItem(storageKey)||'{}');if(raw && typeof raw==='object'&&!Array.isArray(raw))records=raw; } catch(_){durable=false;}
  const isPhD=()=>document.body.dataset.study==='phd';
  function entry(key) {
    if(!records[key]||typeof records[key]!=='object'||Array.isArray(records[key]))records[key]={};
    return records[key];
  }
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(records));}catch(_){durable=false;}privacy();}
  function privacy(){const el=document.getElementById('study-storage');if(el)el.textContent=durable?'Your notes, self-assessments and mini-case progress stay in this browser, across sessions. Nothing is sent to your instructor. Export them for a backup.':'Browser storage is unavailable. Notes will last only while this page stays open; export a copy before leaving.';}
  const stateKey=()=>`${isPhD()?'phd':'mba'}:${topic}`;
  function courseKey(){return isPhD()?'phd':String(course);}
  function slideURL(c,t){const data=POM_STUDY[c],i=data.topics.indexOf(t),slide=data.slides[i];return c==='phd'?`present.html#${slide}`:`present.html?s=${c}#slide-${slide}`;}
  function workspaceURL(s,id){return `study.html?s=${s.number||'phd'}${id?'&topic='+id:''}`;}
  function roadmap(s) {
    const c=String(s.number||'phd'),data=POM_STUDY[c];
    return `<section class="section study-roadmap" id="study-path"><h2>Your study path</h2><p>${data.intro}</p><ol>${data.topics.map((id,i)=>`<li><a href="${workspaceURL(s,id)}">${POM_PRACTICE[id].title}</a><span>${POM_TOPIC_GUIDE[id].goal}</span></li>`).join('')}</ol><a class="btn btn-primary" href="${workspaceURL(s)}">Open study workspace</a><a class="btn btn-secondary" href="${workspaceURL(s)}&mode=case">Try the session mini-case</a><p>Fresh practice, hints, personal notes and a connected mini-case</p></section>`;
  }
  function decorate(s,i){
    let a=document.getElementById('study-tools-link');if(!a){a=document.createElement('a');a.id='study-tools-link';a.className='presenter-btn';a.textContent='Study tools';document.querySelector('.presenter-actions')?.prepend(a);}
    a.href=workspaceURL(s,POMLearning.topicFor(s,i));
  }
  function init(){
    if(!document.getElementById('study-root'))return;
    const params=new URLSearchParams(location.search);course=isPhD()?'phd':(['1','2','3','4','5'].includes(params.get('s'))?params.get('s'):'1');
    const data=POM_STUDY[course],requested=params.get('topic');mode=params.get('mode')==='case'?'case':'topics';
    // Contextual slide links can target a related topic outside the core roadmap.
    if(Object.hasOwn(POM_PRACTICE,requested)&&!data.topics.includes(requested)){
      const anchor=isPhD()?Object.entries(POM_PHD_SUPPORT).find(([,id])=>id===requested)?.[0]:(POM_SUPPORT_RANGES[course]||[]).find(([, ,id])=>id===requested)?.[0];
      if(anchor){data.topics=[...data.topics,requested];data.slides=[...data.slides,anchor];}
    }
    topic=data.topics.includes(requested)?requested:data.topics[0];
    document.title=`${data.title} · Study workspace | POM Tutorials`;
    document.getElementById('study-root').innerHTML=`<header class="study-heading"><a href="${isPhD()?'index.html':'session.html?s='+course}">← Back to session</a><p class="study-eyebrow">Study workspace · ${isPhD()?'PhD':'Session '+course}</p><h1>${data.title}</h1><p>${data.intro}</p><div class="study-mode-nav" aria-label="Choose how to study"><button type="button" data-study-mode="topics">Study by topic</button><button type="button" data-study-mode="case">Session mini-case</button></div><a class="study-mobile-jump" id="study-jump" href="#topic-work">Go to the current topic ↓</a></header>
      <div class="study-layout" id="topic-layout"><aside class="study-sidebar" aria-label="Study path">${!isPhD()?`<label for="study-course">Session</label><select id="study-course">${Object.entries(POM_STUDY).filter(([k])=>k!=='phd').map(([k,d])=>`<option value="${k}" ${k==course?'selected':''}>${k}. ${d.title}</option>`).join('')}</select>`:''}<h2>Topic roadmap</h2><label class="study-review-toggle"><input id="review-only" type="checkbox"> Show my review list</label><nav id="topic-path" aria-label="Topics"></nav><p id="review-count" role="status"></p><button type="button" id="mix-practice">Mix the topics</button><p class="study-small">Your own “Review again” choices come first in mixed practice</p><details><summary>Before this session</summary><p>${data.before}</p></details></aside>
      <div id="topic-work" class="study-work"></div></div><div id="case-work" class="study-work study-case-panel" hidden></div>
      <footer class="study-footer"><p id="study-storage"></p><button id="export-study" type="button">Export my notes</button><details><summary>Manage my local notes</summary><p>Delete workspace notes, self-assessments and mini-case progress. Saved slides are kept.</p><button type="button" id="clear-study">Delete workspace notes</button></details><p id="study-action-status" role="status"></p></footer>`;
    document.getElementById('study-course')?.addEventListener('change',e=>location.assign(`study.html?s=${e.target.value}`));
    document.getElementById('review-only').addEventListener('change',e=>{reviewOnly=e.target.checked;renderPath();});
    document.getElementById('mix-practice').addEventListener('click',mix);
    document.getElementById('export-study').addEventListener('click',exportNotes);
    document.getElementById('clear-study').addEventListener('click',()=>{if(!window.confirm('Delete all workspace notes, self-assessments and mini-case progress in this browser?'))return;records={};save();renderTopic();if(mode==='case')openCase();document.getElementById('study-action-status').textContent='Workspace notes deleted';});
    document.querySelectorAll('[data-study-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.studyMode,true));
    renderTopic();setMode(mode);privacy();
  }
  function updateURL(){history.replaceState(null,'',`?s=${course}&topic=${topic}${mode==='case'?'&mode=case':''}`);}
  function openCase(){POMCaseStudy.mount({course:courseKey(),read:()=>entry('case:'+courseKey()),save,onTopic:id=>{
    const data=POM_STUDY[courseKey()];
    if(!data.topics.includes(id))return;
    select(id);
  }});}
  function setMode(value,focus=false){
    mode=value==='case'?'case':'topics';
    document.getElementById('topic-layout').hidden=mode==='case';document.getElementById('case-work').hidden=mode!=='case';
    document.querySelectorAll('[data-study-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studyMode===mode)));
    const jump=document.getElementById('study-jump');jump.href=mode==='case'?'#case-work':'#topic-work';jump.textContent=mode==='case'?'Go to the mini-case ↓':'Go to the current topic ↓';
    if(mode==='case')openCase();updateURL();
    if(focus)document.getElementById(mode==='case'?'case-title':'topic-title').focus();
  }
  function renderPath(){
    const data=POM_STUDY[courseKey()],prefix=isPhD()?'phd':'mba';
    let count=0;document.getElementById('topic-path').innerHTML=`<ol>${data.topics.map((id,i)=>{
      const status=entry(`${prefix}:${id}`).status,review=status==='review';if(review)count++;
      return `<li ${reviewOnly&&!review?'hidden':''}><button type="button" data-topic="${id}" ${id===topic?'aria-current="step"':''}><span>${i+1}. ${POM_PRACTICE[id].title}</span><small>${review?'Review again':status==='ready'?'Ready to move on':'Not assessed'}</small></button></li>`;
    }).join('')}</ol>`;
    document.getElementById('review-count').textContent=count?`${count} ${count===1?'topic':'topics'} on your review list`:(reviewOnly?'Your review list is empty. Turn off the filter to see all topics.':'Mark any topic “Review again” to build your own list');
    document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>select(b.dataset.topic));
  }
  function select(id){topic=id;version++;mode='topics';renderTopic();setMode('topics');document.getElementById('topic-title').focus();}
  function renderTopic(){
    const data=POM_STUDY[courseKey()],i=data.topics.indexOf(topic),p=POM_PRACTICE[topic],g=POM_TOPIC_GUIDE[topic],record=entry(stateKey());
    updateURL();
    document.getElementById('topic-work').innerHTML=`<h2 id="topic-title" tabindex="-1">${p.title}</h2><p class="study-goal">${g.goal}</p>
      <div class="study-prerequisite"><strong>Start with:</strong> ${g.prerequisite}<div class="study-links"><a href="${slideURL(courseKey(),topic)}">Learn in the slides →</a>${!isPhD()&&g.origin&&g.origin[0]!=course?`<a href="present.html?s=${g.origin[0]}#slide-${g.origin[1]}">Earlier explanation (Session ${g.origin[0]}) →</a>`:''}</div></div>
      <details class="study-reference"><summary>Formula, assumptions and a use case</summary>${POMLearning.guideHTML(topic)}</details>
      ${topic==='quantile'?normalBridge():topic==='waiting'?cvBridge():''}
      <section class="study-practice" aria-labelledby="fresh-title"><h3 id="fresh-title">Try a fresh problem</h3><div id="fresh-problem"></div></section>
      <details class="study-explanation"><summary>Review the explanation and worked example</summary>${POMLearning.explainHTML(topic,'workspace')}</details>
      <details class="study-explanation"><summary>Concept check and further challenge</summary>${POMLearning.practiceHTML(topic,'workspace')}</details>
      ${topic==='modelchoice'?qualitativeRoute():''}
      ${topic==='behavior'?`<div class="study-prerequisite"><h3>Extend the benchmark</h3><p>Change one model assumption, state a behavioral prediction and describe the evidence that could distinguish it from an alternative explanation</p><a href="present.html#research-question">Explore a research question →</a></div>`:''}
      <section class="study-reflection" aria-labelledby="reflection-title"><h3 id="reflection-title">What would you want to remember?</h3><label for="study-note">A question, a mistake to avoid, or the reasoning in your own words</label><textarea id="study-note" rows="3" maxlength="8000" placeholder="For example: I used the service rate instead of the arrival rate in Little’s law…">${esc(typeof record.note==='string'?record.note:'')}</textarea><p id="note-status" role="status"></p>
      <fieldset><legend>My self-assessment</legend>${[['review','Review again'],['ready','Ready to move on'],['','Not assessed']].map(([v,l])=>`<label><input type="radio" name="topic-status" value="${v}" ${(record.status||'')===v?'checked':''}> ${l}</label>`).join('')}</fieldset><p class="study-small">A personal reminder, not a grade or a claim of mastery</p></section>
      <div class="study-next">${i+1<data.topics.length?`<button type="button" id="next-topic">Next: ${POM_PRACTICE[data.topics[i+1]].title} →</button>`:`<a href="${isPhD()?'index.html#practice':'session.html?s='+course+'#problems'}">Apply this to the original exercises →</a>${data.next?`<a href="study.html?s=${data.next}">Next session →</a>`:''}`}</div>`;
    document.getElementById('study-note').addEventListener('input',e=>{entry(stateKey()).note=e.target.value;save();document.getElementById('note-status').textContent=durable?'Saved in this browser':'Kept for this page visit only';});
    document.querySelectorAll('[name="topic-status"]').forEach(r=>r.onchange=()=>{entry(stateKey()).status=r.value;save();renderPath();});
    document.getElementById('next-topic')?.addEventListener('click',()=>select(data.topics[i+1]));
    document.querySelectorAll('[data-cv-check]').forEach(b=>b.onclick=()=>{document.getElementById('cv-feedback').textContent=b.dataset.cvCheck==='lower'?'Yes. The variability multiplier falls while utilization stays unchanged. Under the approximation, waiting falls.':'The mean service time and arrival rate stay fixed, so utilization does not change. The variability multiplier falls.';});
    renderProblem();renderPath();
  }
  function renderProblem(){
    problem=POMFresh.make(topic,version);const target=document.getElementById('fresh-problem');
    if(!problem){target.innerHTML='<p>This topic is best explored by explaining and comparing assumptions. Open the concept check and further challenge below, then write your reasoning in your notes.</p>';return;}
    target.innerHTML=`<p>${problem.question}</p><form id="fresh-form" novalidate><label for="fresh-answer">Your answer (${problem.unit})</label><div class="study-answer-row"><input id="fresh-answer" type="text" inputmode="decimal" autocomplete="off" aria-describedby="rounding-note fresh-feedback"><button type="submit">Check answer</button></div><p id="rounding-note" class="study-small">${problem.tolerance===0?'Enter the exact quantity':'Use at least two decimal places when needed; answers within 0.01 are accepted'}</p><p id="fresh-feedback" role="status" aria-live="polite"></p></form>
      <details class="fresh-hints"><summary>Hint 1: choose the method</summary><p>${problem.hints[0]}</p><details><summary>Hint 2: set up the calculation</summary><p>${problem.hints[1]}</p></details></details>
      <details class="fresh-solution"><summary>Worked reasoning</summary><p>${problem.reason}</p><p><strong>Answer: ${POMFresh.fmt(problem.answer)} ${problem.unit}</strong></p><p>Before moving on, explain which assumption made this calculation possible</p></details><button type="button" id="new-variant">Try new numbers</button>`;
    document.getElementById('fresh-form').onsubmit=e=>{e.preventDefault();const result=POMFresh.check(problem,document.getElementById('fresh-answer').value),feedback=document.getElementById('fresh-feedback');feedback.textContent=result.message;feedback.dataset.result=result.valid?(result.correct?'correct':'retry'):'invalid';document.getElementById('fresh-answer').setAttribute('aria-invalid',String(!result.valid));};
    document.getElementById('new-variant').onclick=()=>{version++;renderProblem();document.getElementById('fresh-answer').focus();};
  }
  function normalBridge(){const root=isPhD()?'present.html#':'present.html?s=3#slide-';return `<details class="study-bridge"><summary>Need the Normal-distribution steps first?</summary><ol><li>A CDF is F(x) = P(D ≤ x), the probability of demand at or below x</li><li>Standardize: z = (Q−μ)/σ, where σ is the standard deviation</li><li>Find z with Φ(z) = CR, then set Q = max(0, μ+σz)</li><li>If quantities must be integers, compare adjacent feasible integer quantities around the continuous optimum</li><li>For expected shortage, use the loss function L(z), not Φ(z)</li></ol><p>Here N(μ, σ²) means a Normal distribution with mean μ and variance σ²</p><div class="study-links"><a href="${root+(isPhD()?'demand-cdf':'10')}">CDF meaning</a><a href="${root+(isPhD()?'normal-table':'11')}">Normal table</a><a href="${root+(isPhD()?'normal-loss':'12')}">Loss function</a></div></details>`;}
  function cvBridge(){return `<details class="study-bridge"><summary>Before the general waiting formula: variability</summary><p>Mean service time 6 minutes, SD 3 minutes gives CV = 3/6 = 0.5. With Poisson arrivals, the variability factor is (1² + 0.5²)/2 = 0.625</p><p>If service SD falls but the mean and arrival rate stay the same, what changes?</p><button type="button" data-cv-check="lower">Waiting falls; utilization stays the same</button> <button type="button" data-cv-check="utilization">Utilization falls</button><p id="cv-feedback" role="status"></p><p>The M/M/1 problem below assumes exponential service (CV = 1). Do not use it as the exact formula for other service distributions.</p></details>`;}
  function qualitativeRoute(){return `<details class="study-bridge"><summary>Prepare for the qualitative exam questions too</summary><p>Numeric practice is only part of exam preparation. For marketplace, incentives and contract-design questions, write a short argument using:</p><ol><li>Who makes the decision?</li><li>What is the incentive or information problem?</li><li>What operational outcome does it affect?</li><li>What change would help, and why?</li><li>What trade-off or assumption could reverse the recommendation?</li></ol><a href="session.html?s=5#practice-exams">Open the original exam materials and solutions →</a></details>`;}
  function mix(){const ids=POM_STUDY[courseKey()].topics,prefix=isPhD()?'phd':'mba',review=ids.filter(id=>entry(`${prefix}:${id}`).status==='review'),pool=review.length?review:ids;const candidates=pool.filter(id=>id!==topic);select((candidates.length?candidates:pool)[Math.floor(Math.random()*(candidates.length||pool.length))]);}
  function exportText(){return '# My POM study notes\n\n'+Object.entries(records).filter(([k,r])=>/^(mba|phd):/.test(k)&&r&&typeof r==='object'&&(r.note||r.status)).map(([key,r])=>`## ${key.startsWith('phd:')?'PhD':'MBA'} · ${POM_PRACTICE[key.split(':')[1]]?.title||key}\nSelf-assessment: ${r.status==='review'?'Review again':r.status==='ready'?'Ready to move on':'Not assessed'}\n\n${typeof r.note==='string'?r.note:''}\n`).join('\n')+Object.entries(records).filter(([key,r])=>r&&typeof r==='object'&&key.startsWith('case:')&&Object.hasOwn(POM_CASES,key.slice(5))).map(([key,r])=>{const data=POM_CASES[key.slice(5)];return '\n## Mini-case: '+data.title+'\n'+data.steps.map((q,i)=>'Step '+(i+1)+': '+POMCaseStudy.label(r.steps?.[i]||{})).join('\n')+'\n';}).join('');}
  function exportNotes(){const blob=new Blob([exportText()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='POM-study-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.getElementById('study-action-status').textContent='Notes exported';}
  return {init,roadmap,decorate,workspaceURL,slideURL,exportText};
})();
