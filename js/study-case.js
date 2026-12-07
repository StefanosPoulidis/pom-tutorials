/* A connected, ungraded mini-case with optional support and local progress. */
'use strict';
const POMCaseStudy = (() => {
  let course, read, save, onTopic, onNavigate;
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function record(){const r=read();if(!r.steps||typeof r.steps!=='object'||Array.isArray(r.steps))r.steps={};return r;}
  function state(i){const r=record();if(!r.steps[i]||typeof r.steps[i]!=='object'||Array.isArray(r.steps[i]))r.steps[i]={};return r.steps[i];}
  function label(r){return r.correct===true?(r.revealed||r.hint||r.reviewed?'Answered with support':'Answered'):r.revealed?'Reasoning opened':r.attempted?'Revisit this step':'Not tried';}
  function mount(options){({course,read,save,onTopic,onNavigate}=options);render();}
  function render(focus=false){
    const data=POM_CASES[course],r=record(),i=Number.isInteger(r.index)&&r.index>=0&&r.index<=data.steps.length?r.index:0;
    r.index=i;
    const root=document.getElementById('case-work');
    root.innerHTML=`<h2 id="case-title" tabindex="-1">${data.title}</h2><p>${data.intro}</p><p class="study-small">Ungraded practice. You can revisit any step.</p>
      <nav class="case-step-nav" aria-label="Mini-case steps">${data.steps.map((s,j)=>`<button type="button" data-case-step="${j}" ${i===j?'aria-current="step"':''}>${j+1}<span class="sr-only">. ${esc(label(state(j)))}</span></button>`).join('')}<button type="button" data-case-step="${data.steps.length}" ${i===data.steps.length?'aria-current="step"':''}>Review</button></nav>
      ${i<data.steps.length?stepHTML(data.steps[i],i):reviewHTML(data)}
      <p class="study-small">Progress is saved alongside your private workspace notes when browser storage is available</p>`;
    root.querySelectorAll('[data-case-step]').forEach(b=>b.onclick=()=>{record().index=Number(b.dataset.caseStep);save();render(true);onNavigate?.();});
    root.querySelectorAll('[data-case-topic]').forEach(b=>b.onclick=()=>{
      if(i<data.steps.length)state(i).reviewed=true;
      else data.steps.forEach((q,j)=>{if(q.topic===b.dataset.caseTopic&&state(j).correct!==true)state(j).reviewed=true;});
      save();onTopic(b.dataset.caseTopic);
    });
    const reset=root.querySelector('#case-restart');if(reset)reset.onclick=()=>{if(!window.confirm('Start this mini-case again? Its progress will be cleared; your topic notes stay.'))return;const r=record();r.steps={};r.index=0;save(true);render(true);onNavigate?.();};
    if(i<data.steps.length)bindStep(data.steps[i],i);
    if(focus)document.getElementById(i < data.steps.length ? 'case-question-title' : 'case-review-title').focus();
  }
  function stepHTML(q,i){const r=state(i);return `<section class="case-question" aria-labelledby="case-question-title"><p class="study-eyebrow">Step ${i+1} of ${POM_CASES[course].steps.length}</p><h3 id="case-question-title" tabindex="-1">${q.question}</h3><form id="case-form" novalidate>
    ${q.options?`<fieldset class="case-options"><legend class="sr-only">Choose an answer</legend>${q.options.map((s,j)=>`<label><input type="radio" name="case-choice" value="${j}" ${r.raw===String(j)?'checked':''}> <span>${s}</span></label>`).join('')}</fieldset>`:`<label for="case-answer">Your answer (${q.unit})</label><input id="case-answer" type="text" inputmode="decimal" autocomplete="off" maxlength="80" value="${esc(r.raw||'')}" aria-describedby="case-rounding case-feedback"><p id="case-rounding" class="study-small">${q.tolerance===0?'Enter the exact quantity':'Two decimal places when needed; answers within 0.01 are accepted'}</p>`}
    <button type="submit">Check this step</button><p id="case-feedback" role="status" aria-live="polite"></p></form>
    <details id="case-hint"><summary>Hint 1: choose the method</summary><p>${q.hint}</p><details><summary>Hint 2: ${q.options?'think it through':'set up the calculation'}</summary><p>${q.hint2}</p></details></details><details id="case-reasoning"><summary>Worked reasoning</summary>${POMFresh.solutionHTML(q)}${!q.options?`<p><strong>Answer: ${POMFresh.fmt(q.answer)} ${q.unit}</strong></p>`:''}</details>
    <div class="study-links"><button type="button" data-case-topic="${q.topic}">Review this topic</button><button type="button" data-case-step="${i+1}">${i+1===POM_CASES[course].steps.length?'Review the whole case':'Next step →'}</button></div><p class="study-small" id="case-step-status">${label(r)}</p></section>`;}
  function bindStep(q,i){
    const form=document.getElementById('case-form');
    form.addEventListener('input',()=>{const raw=q.options?form.querySelector('[name="case-choice"]:checked')?.value:document.getElementById('case-answer').value;if(raw===undefined)return;const r=state(i);if(r.raw!==String(raw)){r.raw=String(raw).slice(0,80);r.correct=null;r.attempted=false;const feedback=document.getElementById('case-feedback');feedback.textContent='';delete feedback.dataset.result;document.getElementById('case-answer')?.removeAttribute('aria-invalid');save({answer:i});updateLabel(i);}});
    form.onsubmit=e=>{e.preventDefault();const raw=q.options?form.querySelector('[name="case-choice"]:checked')?.value:document.getElementById('case-answer').value;
      let valid,correct,message;
      if(q.options){valid=raw!==undefined&&q.options[Number(raw)]!==undefined;correct=valid&&Number(raw)===q.answer;message=valid?q.feedback[Number(raw)]:'Choose an option first';}
      else {const result=POMFresh.check({...q,tolerance:q.tolerance??.01},raw??'');({valid,correct,message}=result);if(valid&&correct)message='That matches the model. '+q.reason;}
      const feedback=document.getElementById('case-feedback');feedback.textContent=message;feedback.dataset.result=valid?(correct?'correct':'retry'):'invalid';
      document.getElementById('case-answer')?.setAttribute('aria-invalid',String(!valid));
      if(valid){Object.assign(state(i),{raw:String(raw).slice(0,80),correct:!!correct,attempted:true});save({answer:i});updateLabel(i);}
    };
    for(const [id,key] of [['case-hint','hint'],['case-reasoning','revealed']])document.getElementById(id).addEventListener('toggle',e=>{if(e.target.open){state(i)[key]=true;save();updateLabel(i);}});
  }
  function updateLabel(i){const el=document.getElementById('case-step-status');if(el)el.textContent=label(state(i));const nav=document.querySelector(`.case-step-nav [data-case-step="${i}"] .sr-only`);if(nav)nav.textContent='. '+label(state(i));}
  function reviewHTML(data){const revisit=[...new Set(data.steps.filter((q,i)=>{const r=state(i);return r.correct!==true||r.hint||r.revealed||r.reviewed;}).map(q=>q.topic))];return `<section class="case-review"><h3 id="case-review-title" tabindex="-1">Connect the steps</h3><ol>${data.steps.map((q,i)=>`<li><strong>${label(state(i))}</strong> · ${q.question} <button type="button" data-case-step="${i}">Reopen step ${i+1}</button></li>`).join('')}</ol><p>${revisit.length?'You can revisit these topics, especially steps where you used support or have not yet matched the answer:':'You matched every answer without opening support. Try explaining why each model assumption mattered, or take the extension below.'}</p><div class="study-links">${revisit.map(id=>`<button type="button" data-case-topic="${id}">${POM_PRACTICE[id].title}</button>`).join('')}</div><details><summary>Take the case further</summary><p>${data.stretch}</p><details><summary>A hint</summary><p>${data.stretchHint}</p></details><details><summary>Reasoning</summary><p>${data.stretchAnswer}</p></details></details><p>These are reminders for your own study, not a measure of mastery</p><button type="button" id="case-restart">Start the case again</button></section>`;}
  return {mount,label};
})();
