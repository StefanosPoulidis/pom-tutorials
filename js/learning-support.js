/* Contextual practice and private, device-local study bookmarks. No tracking. */
'use strict';
const POMLearning = (() => {
  const storageKey = 'pom-study-v1';
  const storage = POMLocalState.open(storageKey);
  let state = storage.read(), storageAvailable = storage.available;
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
    state = storage.save(state); storageAvailable = storage.available;
  }
  function topicFor(s, index) {
    if (!s.number) return POM_PHD_SUPPORT[s.teachingSlides[index].id];
    return (POM_SUPPORT_RANGES[s.number] || []).find(([a,b]) => index + 1 >= a && index + 1 <= b)?.[2];
  }
  function explorerHTML(id, prefix) {
    if (id === 'queue') return `<details class="practice-explorer"><summary>Explore: utilization and waiting</summary>
      <p>Predict the wait at 90% utilization, then move the slider. This is an M/M/1 queue: one server, Poisson arrivals and independent exponential service times, mean service time 6 minutes</p>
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
    if (id === 'pooling') return `<details class="practice-explorer" data-pooling-explorer><summary>Explore: correlation and pooling</summary>
      <p>Two jointly Normal demands each have mean 100 and SD 20. Stock is transferable, unit economics are identical, and nonnegative-order bounds do not bind. The tiny negative demand tail is ignored in this Normal approximation</p>
      <label for="${prefix}-correlation">Correlation <output id="${prefix}-correlation-label">0.00</output></label><input id="${prefix}-correlation" type="range" min="-1" max="1" step="0.1" value="0" data-explorer="pooling" aria-describedby="${prefix}-pool-result">
      <label for="${prefix}-target">Critical ratio</label><select id="${prefix}-target" data-explorer="pooling"><option value="0.8">80%: underage is more costly</option><option value="0.5">50%: equal marginal costs</option><option value="0.2">20%: overage is more costly</option></select>
      <output id="${prefix}-pool-result" class="explorer-result" aria-live="polite">Pooled SD = 28.28 · separate orders total 233.66 · pooled order 223.80 · pooling lowers commitment by 9.86</output>
      <div class="pooling-bars" aria-hidden="true"><div class="pooling-bar-row"><span>Separate orders, total</span><div class="pooling-track"><i data-pool-separate style="width:93.46%"></i></div></div><div class="pooling-bar-row"><span>Pooled order</span><div class="pooling-track"><i data-pool-combined style="width:89.52%"></i></div></div></div>
      <p>Predict the direction, then switch to a 20% target. Pooling reduces aggregate uncertainty relative to separate buffers; it does not always reduce the committed quantity</p></details>`;
    return '';
  }
  function guideHTML(id) {
    if(typeof POM_FIELD_GUIDE==='undefined'||!POM_FIELD_GUIDE[id])return '';
    const g=POM_FIELD_GUIDE[id];
    return `<div class="practice-content formula-context"><p class="reference-formula">${esc(g.formula)}</p><dl><dt>Units and notation</dt><dd>${esc(g.units)}</dd><dt>When to use it</dt><dd>${esc(g.when)}</dd><dt>Check the assumptions</dt><dd>${esc(g.assume)}</dd><dt>In practice</dt><dd>${esc(g.transfer)}</dd></dl><p><strong>Try transferring it:</strong> ${esc(g.ask)}</p></div>`;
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
      {label:'Check & challenge', icon:'', content:practiceHTML(id, `slide-${id}`)},
      ...(typeof POM_FIELD_GUIDE!=='undefined'&&POM_FIELD_GUIDE[id]?[{label:'Formula & context',icon:'',content:guideHTML(id)}]:[])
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
        const remove = button.getAttribute('aria-pressed') === 'true';
        state = storage.sync(state);
        const entry = storeFor(session), id = idFor(session,currentSlide);
        entry.saved = remove ? entry.saved.filter(x => x !== id) : [...new Set(entry.saved.concat(id))];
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
    let awaitingResume = false;
    const openingHash = '#' + idFor(s,0);
    if (!seen.has(key) && i === 0 && (!location.hash || location.hash === openingHash) && previous) {
      const at = s.teachingSlides.findIndex((slide,j) => idFor(s,j) === previous);
      const optional = at < 0 && !s.number && typeof seminarSlides === 'function' ? seminarSlides(true).find(slide => slide.id === previous) : null;
      if (at > 0 || optional) {
        const banner = document.createElement('aside'); banner.id = 'study-resume'; banner.className = 'study-resume';
        awaitingResume = true;
        banner.innerHTML = `<span>${optional?'Continue with optional material:':'Continue from slide '+(at+1)+':'} ${esc((optional||s.teachingSlides[at]).title)}</span><button type="button">Resume</button><button type="button">Start here</button>`;
        banner.querySelectorAll('button')[0].onclick = () => {if(optional)location.hash=previous;else jumpToSlide(at);};
        banner.querySelectorAll('button')[1].onclick = () => {storeFor(s).last = idFor(s,0); persist(); banner.remove();};
        document.getElementById('slide-container').before(banner);
      }
    }
    seen.add(key);
    // Seeing the opening slide is not a decision to discard the saved position.
    if (!awaitingResume) {entry.last = idFor(s,i); persist();}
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
    const terms = searchText(input.value).split(/\s+/).filter(Boolean); let count = 0;
    document.querySelectorAll('.sj-item').forEach(item => {
      const show = terms.every(term=>item.dataset.search.includes(term)) && (!saved.checked || item.dataset.saved === 'true');
      item.hidden = !show; if(show) count++;
    });
    document.getElementById('slide-search-count').textContent = `${count} ${count === 1 ? 'slide' : 'slides'}${count ? '' : ' · Try another search or turn off Saved only'}`;
  }
  function searchText(value){return String(value).toLocaleLowerCase().replace(/['’‘]/g,'').replace(/[‐‑–—-]/g,' ').replace(/\s+/g,' ').trim();}
  function slideSearch(s,i){
    const slide=s.teachingSlides[i],scratch=document.createElement('template');
    // Index the teaching slide itself, not every answer hidden in its hint panels.
    scratch.innerHTML=String(slide.content||'').replace(/<[^>]*>/g,' ');
    const topic=topicFor(s,i);
    return searchText(`${i+1} ${slide.title} ${scratch.content.textContent} ${topic?POM_PRACTICE[topic].title:''}`);
  }
  function navigatorTools(s) {
    state = storage.sync(state);
    const count = s.teachingSlides.filter((_,i) => isSaved(s,i)).length;
    const hiddenOptional=!s.number&&typeof seminarSlides==='function'?seminarSlides(true).filter(slide=>storeFor(s).saved.includes(slide.id)&&!s.teachingSlides.some(visible=>visible.id===slide.id)).length:0;
    return `<div class="slide-search-tools"><label for="slide-search">Find a slide</label><input type="search" id="slide-search" placeholder="Topic, title or slide number" autocomplete="off">
      <label class="saved-filter"><input type="checkbox" id="saved-only">Saved only (${count}${hiddenOptional?' shown · '+hiddenOptional+' optional':''})</label><p id="slide-search-count" role="status" aria-live="polite"></p>
      ${hiddenOptional?`<p class="study-privacy">${hiddenOptional} saved ${hiddenOptional===1?'slide is':'slides are'} in the hidden optional material. <button type="button" class="saved-optional-button" id="show-saved-optional">Show saved optional slides</button></p>`:''}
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
  function poolingMetrics(rho,cr) {
    if(!Number.isFinite(rho)||rho < -1||rho > 1||![.2,.5,.8].includes(cr))throw new RangeError('Choose a valid correlation and target');
    const z=cr===.5?0:(cr===.8?1:-1)*.8416212335729143;
    const sd=20*Math.sqrt(2+2*rho),separate=200+40*z,pooled=200+sd*z;
    return {sd,separate,pooled,delta:pooled-separate};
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
    } else if(input.dataset.explorer==='quantile') {
      const v = orderMetrics(Number(input.value)); label.textContent = `$${Number(input.value).toFixed(2)}`;
      result.textContent = `CR = ${v.cr.toFixed(2)} · smallest optimal order = ${v.q}`;
    } else if(input.dataset.explorer==='pooling') {
      const panel=input.closest('[data-pooling-explorer]'),slider=panel.querySelector('input'),target=panel.querySelector('select');
      const v=poolingMetrics(Number(slider.value),Number(target.value));
      panel.querySelector('label output').textContent=Number(slider.value).toFixed(2);
      panel.querySelector('.explorer-result').textContent=`Pooled SD = ${v.sd.toFixed(2)} · separate orders total ${v.separate.toFixed(2)} · pooled order ${v.pooled.toFixed(2)} · ${Math.abs(v.delta)<1e-9?'commitment is unchanged':`pooling ${v.delta<0?'lowers':'raises'} commitment by ${Math.abs(v.delta).toFixed(2)}`}`;
      panel.querySelector('[data-pool-separate]').style.width=(100*v.separate/250)+'%';panel.querySelector('[data-pool-combined]').style.width=(100*v.pooled/250)+'%';
    }
  });
  document.addEventListener('change', e => { if(e.target.id === 'saved-only') filterNavigator(); });
  document.addEventListener('toggle', () => { if(typeof updateScrollCue === 'function') requestAnimationFrame(updateScrollCue); }, true);
  return {hints,topicFor,renderSession,explainHTML,practiceHTML,guideHTML,poolingMetrics,decorate,isSaved,navigatorTools,filterNavigator,trapOverlayKey,resumeLink,esc,queueMetrics,orderMetrics,slideSearch};
})();
