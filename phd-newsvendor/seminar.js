/* Page-local adapter for the existing POM slide engine. MBA authentication is untouched. */
'use strict';
const seminarState={extensions:false};
const sharedRenderSlide=renderSlide;
const sharedCloseHint=closeHint;
const sharedNextSlide=nextSlide,sharedPrevSlide=prevSlide;
nextSlide=function(){if(!advanceBuild())sharedNextSlide();};
prevSlide=function(){if(!retreatBuild()){sharedPrevSlide();revealAllPoints();}};
isAuthenticated=()=>true;
showApp=()=>{document.getElementById('app-content').style.display='block';};
// Student support stays inline, with a visible way back to the slide.
renderHints=function(hints){
  if(!hints || !hints.length)return '';
  return '<div class="hint-bar" aria-label="Examples and explanations">'+hints.map((h,i)=>`<button type="button" class="hint-btn" id="hint-button-${i}" onclick="toggleHint(this,${i})" aria-expanded="false" aria-controls="hint-panel-${i}">${h.label}</button>`).join('')+'</div><div class="hint-panels">'+hints.map((h,i)=>`<section class="hint-panel" id="hint-panel-${i}" role="region" aria-labelledby="hint-button-${i}" hidden><div class="hint-panel-header"><span>${h.label}</span><button type="button" class="hint-close" onclick="closeHint(${i})">Close explanation</button></div><div class="hint-panel-body">${h.content}</div></section>`).join('')+'</div>';
};
closeHint=function(index){sharedCloseHint(index);requestAnimationFrame(()=>document.getElementById('hint-button-'+index)?.scrollIntoView({block:'nearest'}));};
// Keep the shared presenter unchanged for MBA sessions; omit its Help control here.
openPresenterHelp=function(){};
setupButtonNav=function(){
  document.getElementById('prev-btn').addEventListener('click',prevSlide);
  document.getElementById('next-btn').addEventListener('click',nextSlide);
  document.getElementById('fullscreen-btn').addEventListener('click',toggleFullscreen);
  document.getElementById('slide-counter').addEventListener('click',openSlideJump);
  document.getElementById('slide-counter').title='Choose a slide';
  document.getElementById('builds-btn').addEventListener('click',toggleAllPoints);
  document.getElementById('slide-viewport').addEventListener('scroll',updateScrollCue,{passive:true});
  window.addEventListener('resize',updateScrollCue);
  document.addEventListener('fullscreenchange',updateFullscreenButton);
};
function requestedSlide() {
  const slug=location.hash.slice(1);
  const all=seminarSlides(true);
  const numeric=slug.match(/^slide-(\d+)$/);
  return numeric?all[Number(numeric[1])-1]:all.find(s=>s.id===slug || publicSlideId(s.id)===slug);
}
initPresenter=function(){
  const requested=requestedSlide();
  seminarState.extensions=!!requested && PHD_EXTENSIONS.includes(requested);
  session={teachingSlides:seminarSlides(seminarState.extensions)};
  totalSlides=session.teachingSlides.length;
  currentSlide=Math.max(0,session.teachingSlides.indexOf(requested));
  renderSlide(currentSlide);
  setupKeyboardNav();setupButtonNav();setupTouchNav();updateFullscreenButton();
  new ResizeObserver(entries=>{const h=entries[0].target.getBoundingClientRect().height;document.querySelector(".presenter").style.setProperty("--phd-nav-height",`${h+8}px`);}).observe(document.querySelector(".presenter-nav"));
  document.getElementById('extensions-btn').addEventListener('click',()=>setExtensions(!seminarState.extensions));
  window.addEventListener('hashchange',()=>{
    const target=requestedSlide();if(!target)return;
    if(PHD_EXTENSIONS.includes(target) && !seminarState.extensions)setExtensions(true);
    jumpToSlide(session.teachingSlides.indexOf(target));
  });
};
renderSlide=function(index){
  sharedRenderSlide(index);
  const s=session.teachingSlides[index];
  document.getElementById('slide-container').dataset.slideId=s.id;
  document.getElementById('section-label').textContent=s.section;
  document.querySelector('.seminar-strip').hidden=s.id==='opening';
  const btn=document.getElementById('extensions-btn');btn.textContent=seminarState.extensions?'Hide optional material':'Optional material';btn.setAttribute('aria-pressed',String(seminarState.extensions));
  history.replaceState(null,'',`#${publicSlideId(s.id)}`);
  document.querySelectorAll('.solution-reveal').forEach(d=>d.addEventListener('toggle',()=>requestAnimationFrame(updateScrollCue)));
  addReferenceButtons(s.id);
  configureBuilds(s);
  requestAnimationFrame(updateScrollCue);
};
function setExtensions(value){
  const selected=session.teachingSlides[currentSlide];
  seminarState.extensions=value;
  session.teachingSlides=seminarSlides(value);
  totalSlides=session.teachingSlides.length;
  const next=session.teachingSlides.indexOf(selected);
  currentSlide=next>=0?next:totalSlides-1;
  renderSlide(currentSlide);
}
document.addEventListener('click',event=>{
  if(!event.target.closest('#show-saved-optional'))return;
  const query=document.getElementById('slide-search').value;
  closeSlideJump(false);setExtensions(true);openSlideJump();
  lastOverlayTrigger=document.getElementById('slide-counter');
  document.getElementById('slide-search').value=query;
  document.getElementById('saved-only').checked=true;
  POMLearning.filterNavigator();
});
