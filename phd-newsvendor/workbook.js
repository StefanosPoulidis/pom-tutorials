'use strict';
function exercise(id,optional=false) {
  const c=caseById(id);
  const body=`<p class="case-origin">Session ${c.session} · Problem ${c.problem}</p><div class="case-context">${caseContext(id)}</div>`+
    c.questions.map((q,i)=>`<section class="exercise-part"><h4>${q}</h4>${reveal('Show worked solution',PHD_SOLUTIONS[id][i])}</section>`).join('')+
    `<p class="case-links"><a href="present.html#${id==='matt'?'matt-setup':id+'-setup'}">Open slides for this case</a> · <a href="${encodeURI(c.pdf)}" target="_blank" rel="noopener">Original session slides</a></p>`;
  return optional?`<details class="case-card optional-case" id="case-${id}"><summary>${c.title}</summary><div class="case-inner">${body}</div></details>`:
    `<article class="case-card" id="case-${id}"><h3>${c.title}</h3>${body}</article>`;
}
document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('sequence').innerHTML=PHD_CHAPTERS.map(c=>`<a class="sequence-card" href="present.html#${c.start}"><h3>${c.label}</h3><p>${c.description}</p></a>`).join('');
  document.getElementById('theory-reference').innerHTML=[...foundationSlides().slice(1),reactiveSlide(),poolingSlide(),...contractSlides()].map(s=>reveal(s.title,s.content+`<p class="case-links"><a href="present.html#${s.id}">Open this slide</a></p>`)).join('');
  document.getElementById('core-cases').innerHTML=exercise('matt')+exercise('banking');
  document.getElementById('extra-cases').innerHTML=['eloise','electricity','energy'].map(id=>exercise(id,true)).join('');
  document.getElementById('additions').innerHTML=
    reveal('Proof of the critical ratio',PROOF_1+PROOF_2+'<h3>Discrete demand and the quantile condition</h3>'+PROOF_3)+
    reveal('Schweitzer–Cachon: behavioral ordering',BEHAVIOR)+
    reveal('Action vs. Attention: connection to decision support',RESEARCH+PHD_SLIDES.find(s=>s.id==='research-question').content);
  document.getElementById('research-readings').innerHTML=readingList();
  document.getElementById('learning-explanations').innerHTML=[...PHD_SLIDES,...PHD_EXTENSIONS].filter(s=>(PHD_LEARNING[s.id]||[]).length).map(s=>reveal(s.title,learningDetails(s.id)+`<p class="case-links"><a href="present.html#${s.id}">Open this slide</a></p>`)).join('');
  if(typeof renderMathInElement==='function')renderMathInElement(document.getElementById('main-content'),{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}],throwOnError:false});
  // Old bookmarked numbered slide URLs continue to open the presentation.
  if(/^#slide-\d+$/.test(location.hash))location.replace('present.html'+location.hash);
});
