/* Contextual practice and private, device-local study bookmarks. No tracking. */
'use strict';
const POMLearning = (() => {
  const storageKey = 'pom-study-v1';
  let state;
  let storageAvailable = true;
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}');
    state = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) { state = {}; storageAvailable = false; }
  const seen = new Set();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const keyFor = s => s.number ? `session-${s.number}` : 'phd';
  const idFor = (s, i) => s.teachingSlides[i].id || `slide-${i + 1}`;
  const storeFor = s => {
    const key = keyFor(s);
    if (!state[key] || typeof state[key] !== 'object' || Array.isArray(state[key])) state[key] = {};
    if (!Array.isArray(state[key].saved)) state[key].saved = [];
    return state[key];
  };
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch (_) { storageAvailable = false; }
  }
  function topicFor(s, index) {
    if (!s.number) return POM_PHD_SUPPORT[s.teachingSlides[index].id];
    return (POM_SUPPORT_RANGES[s.number] || []).find(([a,b]) => index + 1 >= a && index + 1 <= b)?.[2];
  }
  function explorerHTML(id, prefix) {
    if (id === 'queue') return `<details class="practice-explorer"><summary>Explore: utilization and waiting</summary>
      <p>Predict the wait at 90% utilization, then move the slider. This is an M/M/1 queue: one server, exponential independent arrivals and service, mean service time 6 minutes</p>
      <label for="${prefix}-rho">Utilization <output id="${prefix}-rho-label">80%</output></label>
      <input id="${prefix}-rho" type="range" min="10" max="98" value="80" step="1" data-explorer="queue" aria-describedby="${prefix}-result">
      <output id="${prefix}-result" class="explorer-result" aria-live="polite">24.0 minutes waiting · 30.0 minutes total</output>
      <p>The curve is nonlinear: spare capacity acts as a buffer against variability</p></details>`;
    if (id === 'quantile') return `<details class="practice-explorer"><summary>Explore: cost and the order decision</summary>
      <p>Price $10, salvage $2. Demand 10, 20 or 30 with probabilities .2, .5, .3. Predict the effect of a higher purchase cost before moving the slider</p>
      <label for="${prefix}-cost">Purchase cost <output id="${prefix}-cost-label">$6</output></label>
      <input id="${prefix}-cost" type="range" min="3" max="9" value="6" step=".2" data-explorer="quantile" aria-describedby="${prefix}-result">
      <output id="${prefix}-result" class="explorer-result" aria-live="polite">CR = 0.50 · smallest optimal order = 20</output>
      <p>The order changes in steps because demand is discrete. At a CDF boundary, more than one quantity can be optimal</p></details>`;
    return '';
  }
  function explainHTML(id, prefix, showTitle=true) {
    const p = POM_PRACTICE[id];
    return `<div class="practice-content">${showTitle ? `<h3>${p.title}</h3>` : ''}<ol>${p.steps.map(x => `<li>${x}</li>`).join('')}</ol>
      <details><summary>A small worked example</summary><p>${p.example}</p></details>
      <p class="practice-caution"><strong>Watch for:</strong> ${p.trap}</p>${explorerHTML(p.explorer, prefix)}</div>`;
  }
  function practiceHTML(id, prefix, showTitle=true) {
    const p = POM_PRACTICE[id], q = p.check;
    return `<div class="practice-content">${showTitle ? `<h3>${p.title}</h3>` : ''}
      <fieldset class="quick-check" data-quickcheck="${id}"><legend>Quick check: ${q[0]}</legend>
        ${q[1].map((a,i) => `<label><input type="radio" name="${prefix}-check" value="${i}"><span>${a}</span></label>`).join('')}
        <p class="check-feedback" role="status" aria-live="polite"></p></fieldset>
      <div class="stretch-question"><h4>Take it further</h4><p>${p.challenge}</p>
        <details><summary>A hint</summary><p>${p.hint}</p></details>
        <details><summary>Reasoning and answer</summary><p>${p.answer}</p></details>
      </div></div>`;
  }
  function hints(s, index) {
    const slide = s.teachingSlides[index], original = slide.hints || [], id = topicFor(s,index);
    if (!id) return original;
    return original.concat([
      {label:'Step-by-step', icon:'', content:explainHTML(id, `slide-${id}`)},
      {label:'Check & challenge', icon:'', content:practiceHTML(id, `slide-${id}`)}
    ]);
  }
  function renderSession(s) {
    const ids = POM_SESSION_PRACTICE[s.number] || [];
    return `<section id="practice-lab" class="section practice-lab"><h2>Practice at your own pace</h2>
      <p>Choose a topic. Review a worked example, try a quick check, or go straight to a challenge. Answers stay closed until you want them</p>
      <div class="practice-topics">${ids.map(id => `<details class="practice-topic"><summary>${POM_PRACTICE[id].title}</summary>
        ${explainHTML(id, `session-${id}`,false)}${practiceHTML(id, `session-${id}`,false)}</details>`).join('')}</div>
      <p class="study-privacy">Slides let you save items to revisit and resume where you left off. Saved slides stay in this browser; they are not sent to your instructor</p></section>`;
  }
  function isSaved(s, i) { return storeFor(s).saved.includes(idFor(s,i)); }
  function updateSaveButton(s, i) {
    const button = document.getElementById('save-slide-btn');
    if (!button) return;
    const saved = isSaved(s,i);
    button.textContent = saved ? 'Saved ✓' : 'Save for later';
    button.setAttribute('aria-pressed', String(saved));
    button.title = 'Find saved slides in the slide navigator';
  }
  function decorate(s, i) {
    let button = document.getElementById('save-slide-btn');
    if (!button) {
      button = document.createElement('button');
      button.type = 'button'; button.id = 'save-slide-btn'; button.className = 'presenter-btn';
      document.querySelector('.presenter-actions')?.prepend(button);
      button.addEventListener('click', () => {
        const entry = storeFor(session), id = idFor(session,currentSlide);
        entry.saved = isSaved(session,currentSlide) ? entry.saved.filter(x => x !== id) : entry.saved.concat(id);
        persist(); updateSaveButton(session,currentSlide);
        const status = document.getElementById('study-save-status');
        status.textContent = storageAvailable ? (isSaved(session,currentSlide) ? 'Slide saved in this browser' : 'Slide removed from saved list') : 'Browser storage unavailable; saved slides will last for this page visit only';
      });
      const status = document.createElement('span'); status.id = 'study-save-status'; status.className = 'sr-only'; status.setAttribute('role','status');
      button.after(status);
    }
    updateSaveButton(s,i);
    document.getElementById('study-resume')?.remove();
    const entry = storeFor(s), key = keyFor(s), previous = entry.last;
    if (!seen.has(key) && i === 0 && !location.hash && previous) {
      const at = s.teachingSlides.findIndex((slide,j) => idFor(s,j) === previous);
      if (at > 0) {
        const banner = document.createElement('aside'); banner.id = 'study-resume'; banner.className = 'study-resume';
        banner.innerHTML = `<span>Continue from slide ${at + 1}: ${esc(s.teachingSlides[at].title)}</span><button type="button">Resume</button><button type="button">Start here</button>`;
        banner.querySelectorAll('button')[0].onclick = () => jumpToSlide(at);
        banner.querySelectorAll('button')[1].onclick = () => banner.remove();
        document.getElementById('slide-container').before(banner);
      }
    }
    seen.add(key); entry.last = idFor(s,i); persist();
    if (typeof POMStudy !== "undefined") POMStudy.decorate(s,i);
  }
  function resumeLink(s) {
    const last = storeFor(s).last;
    const at = s.teachingSlides.findIndex((_,i) => idFor(s,i) === last);
    return at > 0 ? `<a class="study-resume-link" href="present.html?s=${s.number}#slide-${at + 1}">Continue from slide ${at + 1}</a>` : '';
  }
  function filterNavigator() {
    const input = document.getElementById('slide-search'), saved = document.getElementById('saved-only');
    if (!input) return;
    const term = input.value.toLocaleLowerCase().trim(); let count = 0;
    document.querySelectorAll('.sj-item').forEach(item => {
      const show = item.dataset.search.includes(term) && (!saved.checked || item.dataset.saved === 'true');
      item.hidden = !show; if(show) count++;
    });
    document.getElementById('slide-search-count').textContent = `${count} ${count === 1 ? 'slide' : 'slides'}${count ? '' : ' · Try another search or turn off Saved only'}`;
  }
  function navigatorTools(s) {
    const count = s.teachingSlides.filter((_,i) => isSaved(s,i)).length;
    return `<div class="slide-search-tools"><label for="slide-search">Find a slide</label><input type="search" id="slide-search" placeholder="Topic, title or slide number" autocomplete="off">
      <label class="saved-filter"><input type="checkbox" id="saved-only">Saved only (${count})</label><p id="slide-search-count" role="status" aria-live="polite"></p>
      <p class="study-privacy">Saved slides are private to this browser${storageAvailable ? '' : ' · Browser storage is unavailable; this visit only'}</p></div>`;
  }
  function trapOverlayKey(event, overlay) {
    if (event.key !== 'Tab') return;
    const focusable = [...overlay.querySelectorAll('button,input,a[href],[tabindex="0"]')].filter(el => !el.disabled && !el.hidden && !el.closest('[hidden]'));
    if (!focusable.length) { event.preventDefault(); return; }
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === overlay)) { last.focus(); event.preventDefault(); }
    else if (!event.shiftKey && document.activeElement === last) { first.focus(); event.preventDefault(); }
  }
  function queueMetrics(rho) {
    if (!(rho >= 0 && rho < 1)) throw new RangeError('Utilization must be below one');
    const wait = 6 * rho / (1 - rho); return {wait, total:wait + 6};
  }
  function orderMetrics(cost) {
    if (!(cost > 2 && cost < 10)) throw new RangeError('Cost must lie between salvage and price');
    const cr = (10-cost)/8;
    return {cr, q:cr <= .2 + 1e-12 ? 10 : cr <= .7 + 1e-12 ? 20 : 30};
  }
  document.addEventListener('change', event => {
    const field = event.target.closest('[data-quickcheck]'); if (!field || event.target.type !== 'radio') return;
    const q = POM_PRACTICE[field.dataset.quickcheck].check;
    const right = Number(event.target.value) === q[2];
    const feedback = field.querySelector('.check-feedback');
    feedback.textContent = (right ? 'Yes. ' : 'Revisit the reasoning: ') + q[3];
    feedback.dataset.correct = String(right);
    if (typeof updateScrollCue === 'function') requestAnimationFrame(updateScrollCue);
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'slide-search') filterNavigator();
    const input = event.target; if (!input.dataset.explorer) return;
    const label = document.getElementById(input.id+'-label');
    const result = input.parentElement.querySelector('.explorer-result');
    if (input.dataset.explorer === 'queue') {
      const v = queueMetrics(Number(input.value)/100); label.textContent = `${input.value}%`;
      result.textContent = `${v.wait.toFixed(1)} minutes waiting · ${v.total.toFixed(1)} minutes total`;
    } else {
      const v = orderMetrics(Number(input.value)); label.textContent = `$${Number(input.value).toFixed(2)}`;
      result.textContent = `CR = ${v.cr.toFixed(2)} · smallest optimal order = ${v.q}`;
    }
  });
  document.addEventListener('change', e => { if(e.target.id === 'saved-only') filterNavigator(); });
  document.addEventListener('toggle', () => { if(typeof updateScrollCue === 'function') requestAnimationFrame(updateScrollCue); }, true);
  return {hints,topicFor,renderSession,explainHTML,practiceHTML,decorate,isSaved,navigatorTools,filterNavigator,trapOverlayKey,resumeLink,esc,queueMetrics,orderMetrics};
})();
