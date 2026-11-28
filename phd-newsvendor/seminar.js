/* Page-local integration with the unchanged POM presentation engine.
 * This page never loads config.js/content.js and never reads or writes pom_auth.
 * Function replacements exist only in this document's JavaScript realm. */
'use strict';
const seminarState = { order:null, draw:null, revealed:false, sigma:20, price:12, qa:false, notes:false };
const money = n => new Intl.NumberFormat('en-SG', {style:'currency',currency:'SGD',currencyDisplay:'narrowSymbol',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const sharedRenderSlide = renderSlide;

// The shared engine's DOMContentLoaded handler calls these entry points.
// No MBA gate exists in this public document and no MBA authentication is granted.
isAuthenticated = () => true;
showApp = () => { document.getElementById('app-content').style.display='block'; };
initPresenter = function () {
  session = { teachingSlides:PHD_SLIDES.filter(s => s.group !== 'qa') };
  totalSlides = session.teachingSlides.length;
  const match = location.hash.match(/^#slide-(\d+)$/);
  const requested = match ? Number(match[1])-1 : 0;
  if (requested >= 18 && requested < PHD_SLIDES.length) {
    seminarState.qa = true;
    session.teachingSlides = PHD_SLIDES.slice();
    totalSlides = session.teachingSlides.length;
  }
  currentSlide = requested >= 0 && requested < totalSlides ? requested : 0;
  renderSlide(currentSlide);
  setupKeyboardNav();
  setupButtonNav();
  setupTouchNav();
  updateFullscreenButton();
  document.getElementById('qa-btn').addEventListener('click', toggleQA);
  document.getElementById('notes-btn').addEventListener('click', () => {
    seminarState.notes = !seminarState.notes;
    updateNotes();
    if (seminarState.notes) document.getElementById('teaching-notes').scrollIntoView({block:'nearest'});
    requestAnimationFrame(updateScrollCue);
  });
  document.getElementById('exit-btn').addEventListener('click', e => { e.preventDefault(); jumpToSlide(0); });
  // Inputs retain their native arrow/space behavior instead of changing slides.
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select,[contenteditable=true]')) e.stopImmediatePropagation();
  }, true);
  // A swipe on a range control edits that control, rather than changing slides.
  const viewport = document.getElementById('slide-viewport');
  ['touchstart','touchend'].forEach(type => viewport.addEventListener(type, e => {
    if (e.target.closest('input,textarea,select')) e.stopPropagation();
  }, {passive:true}));
  window.addEventListener('hashchange', () => {
    const hash = location.hash.match(/^#slide-(\d+)$/);
    if (!hash) return;
    const index = Number(hash[1])-1;
    if (index >= 18 && index < PHD_SLIDES.length && !seminarState.qa) toggleQA();
    if (index >= 0 && index < totalSlides) jumpToSlide(index);
  });
};

renderSlide = function (index) {
  sharedRenderSlide(index);
  const slide = session.teachingSlides[index];
  document.getElementById('slide-container').dataset.slideId = slide.id;
  const label = slide.group === 'qa' ? `A${index-17} / 7 · Q&A` : slide.group === 'discussion' ? 'Discussion · 10 min' : `${index+1} / 17 · Core`;
  const counter = document.getElementById('slide-counter');
  counter.textContent = label;
  counter.setAttribute('aria-label', `${label}. Open slide navigator`);
  let pacing;
  if (!slide.group) {
    const start = PHD_SLIDES.slice(0,index).reduce((sum,s) => sum+s.minutes,0);
    pacing = `${slide.section} · ${slide.minutes} min · ${start}–${start+slide.minutes}`;
  } else pacing = `${slide.section} · ${slide.minutes} min`;
  document.getElementById('pacing').textContent = pacing;
  document.getElementById('qa-btn').textContent = seminarState.qa ? 'Hide Q&A appendix' : 'Enable Q&A appendix';
  document.getElementById('qa-btn').setAttribute('aria-pressed', String(seminarState.qa));
  history.replaceState(null,'',`#slide-${index+1}`);
  updateNotes();
  if (slide.id === 'order') setupOrder();
  if (slide.id === 'debrief') setupDebrief();
  if (slide.id === 'normal') setupNormal();
  requestAnimationFrame(updateScrollCue);
};

function updateNotes() {
  const notes = document.getElementById('teaching-notes');
  notes.hidden = !seminarState.notes;
  notes.replaceChildren();
  const heading = document.createElement('h3');
  heading.textContent = 'Teaching notes';
  const body = document.createElement('p');
  body.textContent = session.teachingSlides[currentSlide].notes;
  notes.append(heading,body);
  document.getElementById('notes-btn').setAttribute('aria-expanded',String(seminarState.notes));
}

function toggleQA() {
  seminarState.qa = !seminarState.qa;
  session.teachingSlides = PHD_SLIDES.filter(s => seminarState.qa || s.group !== 'qa');
  totalSlides = session.teachingSlides.length;
  currentSlide = Math.min(currentSlide,totalSlides-1);
  renderSlide(currentSlide);
}

function setupOrder() {
  const input = document.getElementById('order-q');
  const button = document.getElementById('commit-order');
  const result = document.getElementById('order-result');
  function showResult() {
    input.value = seminarState.order;
    input.disabled = true;
    button.disabled = true;
    button.textContent = 'Order committed';
    result.textContent = `Demand was ${seminarState.draw} boxes. Your realized profit is ${money(SeminarModel.profit(seminarState.order,seminarState.draw))}. Would you make the same choice again?`;
  }
  if (seminarState.order !== null) showResult();
  document.getElementById('order-form').addEventListener('submit', e => {
    e.preventDefault();
    if (seminarState.order !== null || !input.reportValidity()) return;
    const q = Number(input.value);
    if (!Number.isInteger(q) || q < 0 || q > 140) return;
    seminarState.order = q;
    seminarState.draw = SeminarModel.demand[Math.floor(Math.random()*SeminarModel.demand.length)];
    showResult();
  });
}

function setupDebrief() {
  const q = seminarState.order;
  const recap = document.getElementById('decision-recap');
  recap.textContent = q === null ? 'No order has been committed in this browser. Return to slide 2 to try the activity, or compare the mean-demand policy with the optimum below.' : `You ordered ${q}; demand was ${seminarState.draw}. Realized profit was ${money(SeminarModel.profit(q,seminarState.draw))}.`;
  const button = document.getElementById('reveal-benchmark');
  function reveal() {
    seminarState.revealed = true;
    button.hidden = true;
    const entries = [...(q === null ? [] : [['Your order',q]]), ['Mean order',60],['Optimal order',80]];
    document.getElementById('benchmark-result').innerHTML = entries.map(([label,quantity]) => {
      const expected = SeminarModel.expected(quantity);
      return `<div class="bar-row"><span>${label}<br>Q=${quantity}</span><span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${Math.max(0,expected)/296*100}%"></span></span><strong>${money(expected)}</strong></div>`;
    }).join('') + (q === null ? '' : `<p class="small">Your expected-profit gap from the optimum is ${money(296-SeminarModel.expected(q))} per event.</p>`);
    requestAnimationFrame(updateScrollCue);
  }
  button.addEventListener('click',reveal);
  if (seminarState.revealed) reveal();
}

function setupNormal() {
  const sigmaInput = document.getElementById('normal-sigma');
  const priceInput = document.getElementById('normal-price');
  sigmaInput.value = seminarState.sigma;
  priceInput.value = seminarState.price;
  function update() {
    if (!priceInput.validity.valid || priceInput.value === '') return;
    seminarState.sigma = Number(sigmaInput.value);
    seminarState.price = Number(priceInput.value);
    document.getElementById('sigma-label').textContent = seminarState.sigma;
    const cr = (seminarState.price-5)/(seminarState.price-1);
    const z = SeminarModel.quantile(cr);
    const q = 100+seminarState.sigma*z;
    const performance = SeminarModel.normal(q,100,seminarState.sigma,seminarState.price);
    const points = Array.from({length:121},(_,i) => {
      const d = i*200/120;
      return `${20+d*1.8},${145-120*Math.exp(-.5*((d-100)/seminarState.sigma)**2)}`;
    }).join(' ');
    const x = 20+q*1.8;
    document.getElementById('normal-output').innerHTML = `<div class="metrics"><div class="metric"><strong>${cr.toFixed(3)}</strong><span>Critical ratio</span></div><div class="metric"><strong>${q.toFixed(2)}</strong><span>Continuous Q*</span></div></div><svg class="distribution" viewBox="0 0 400 185" role="img" aria-label="Normal demand curve with mean 100 boxes and optimal order ${q.toFixed(2)} boxes. The orange line marks the optimal quantity."><line x1="20" y1="145" x2="380" y2="145" stroke="#85aab4"/><polyline points="${points}" fill="none" stroke="#5eead4" stroke-width="3"/><line x1="${x}" y1="10" x2="${x}" y2="148" stroke="#ffb26b" stroke-width="3"/><text x="20" y="175" fill="#c6e0e6" font-size="16">0</text><text x="183" y="175" fill="#c6e0e6" font-size="16">100</text><text x="350" y="175" fill="#c6e0e6" font-size="16">200</text></svg><p class="small">z*=${z.toFixed(3)} · E[profit]=${money(performance.profit)}<br>Illustrative density · horizontal axis in boxes</p>`;
    requestAnimationFrame(updateScrollCue);
  }
  sigmaInput.addEventListener('input',update);
  priceInput.addEventListener('input',update);
  update();
}
