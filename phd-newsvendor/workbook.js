'use strict';
function exercise(id,optional=false) {
  const c=caseById(id);
  const body=`<div class="case-context">${caseContext(id)}</div>`+
    c.questions.map((q,i)=>`<section class="exercise-part"><h4>${q}</h4>${reveal('Show worked solution',PHD_SOLUTIONS[id][i])}</section>`).join('')+
    `<p class="case-links"><a href="present.html#${publicSlideId(id+'-setup')}">Open slides for this case</a></p>`;
  return optional?`<details class="case-card optional-case" id="case-${id}"><summary>${c.title}</summary><div class="case-inner">${body}</div></details>`:
    `<article class="case-card" id="case-${id}"><h3>${c.title}</h3>${body}</article>`;
}

function groupedExplanations() {
  const labels = {
    Foundations: 'How the newsvendor model works',
    'Relay Studio': 'Race-day jerseys',
    HarborFresh: 'Cold-storage reservations',
    'Behavior & advice': 'Human decisions and advice',
    'Research directions': 'Human decisions and advice',
    Closing: 'Human decisions and advice',
    'Optional proof': 'Proofs and supply-chain contracts',
    'Optional theory': 'Proofs and supply-chain contracts',
    'Extra exercise': 'Extra cases'
  };
  const groups = new Map();
  for (const slide of [...PHD_SLIDES, ...PHD_EXTENSIONS]) {
    if (!PHD_LEARNING[slide.id]?.length) continue;
    const topic = labels[slide.section] || slide.section;
    if (!groups.has(topic)) groups.set(topic, []);
    const link = `<p class="case-links"><a href="present.html#${publicSlideId(slide.id)}">Open this slide</a></p>`;
    groups.get(topic).push(reveal(slide.title, learningDetails(slide.id) + link));
  }
  return Array.from(groups, ([topic, explanations]) => reveal(topic, explanations.join(''))).join('');
}

function setupWorkbookMenu() {
  const menu = document.querySelector('.workbook-menu');
  const links = document.getElementById('workbook-links');
  const nav = menu.closest('nav');
  const close = () => menu.setAttribute('aria-expanded', 'false');

  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      close();
      menu.focus();
    }
  });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) close();
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) close();
  });
  links.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || menu.getAttribute('aria-expanded') !== 'true') return;
    close();
    if (link.getAttribute('href').startsWith('#')) {
      const section = document.getElementById(link.hash.slice(1));
      section.tabIndex = -1;
      section.focus({preventScroll: true});
    }
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  setupWorkbookMenu();
  document.getElementById('sequence').innerHTML=PHD_CHAPTERS.map(c=>`<a class="sequence-card" href="present.html#${publicSlideId(c.start)}"><h3>${c.label}</h3><p>${c.description}</p></a>`).join('');
  document.getElementById('theory-reference').innerHTML=[...foundationSlides().slice(1),reactiveSlide(),poolingSlide(),...contractSlides()].map(s=>reveal(s.title,s.content+`<p class="case-links"><a href="present.html#${publicSlideId(s.id)}">Open this slide</a></p>`)).join('');
  document.getElementById('core-cases').innerHTML=exercise('matt')+exercise('banking');
  document.getElementById('extra-cases').innerHTML=['eloise','electricity','energy'].map(id=>exercise(id,true)).join('');
  document.getElementById('additions').innerHTML=
    reveal('Proof of the critical ratio',PROOF_1+PROOF_2+'<h3>Discrete demand and the quantile condition</h3>'+PROOF_3)+
    reveal('Schweitzer–Cachon: behavioral ordering',BEHAVIOR)+
    reveal('Action vs. Attention: connection to decision support',RESEARCH+PHD_SLIDES.find(s=>s.id==='research-question').content);
  document.getElementById('research-readings').innerHTML=readingList();
  document.getElementById('learning-explanations').innerHTML=groupedExplanations();
  if(typeof renderMathInElement==='function')renderMathInElement(document.getElementById('main-content'),{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}],throwOnError:false});
  // Old bookmarked numbered slide URLs continue to open the presentation.
  if(/^#slide-\d+$/.test(location.hash))location.replace('present.html'+location.hash);
});
