/* Page-local adapter for the existing POM slide engine. MBA authentication is untouched. */
'use strict';
const seminarState={extensions:false,notes:false};
const sharedRenderSlide=renderSlide;
isAuthenticated=()=>true;
showApp=()=>{document.getElementById('app-content').style.display='block';};
function requestedSlide() {
  const slug=location.hash.slice(1);
  const all=[...PHD_SLIDES,...PHD_EXTENSIONS];
  const numeric=slug.match(/^slide-(\d+)$/);
  return numeric?all[Number(numeric[1])-1]:all.find(s=>s.id===slug);
}
initPresenter=function(){
  const requested=requestedSlide();
  seminarState.extensions=!!requested && PHD_EXTENSIONS.includes(requested);
  session={teachingSlides:seminarState.extensions?[...PHD_SLIDES,...PHD_EXTENSIONS]:PHD_SLIDES.slice()};
  totalSlides=session.teachingSlides.length;
  currentSlide=Math.max(0,session.teachingSlides.indexOf(requested));
  renderSlide(currentSlide);
  setupKeyboardNav();setupButtonNav();setupTouchNav();updateFullscreenButton();
  new ResizeObserver(entries=>{const h=entries[0].target.getBoundingClientRect().height;document.querySelector(".presenter").style.setProperty("--phd-nav-height",`${h+8}px`);}).observe(document.querySelector(".presenter-nav"));
  document.getElementById('extensions-btn').addEventListener('click',()=>setExtensions(!seminarState.extensions));
  document.getElementById('notes-btn').addEventListener('click',()=>{seminarState.notes=!seminarState.notes;updateNotes();requestAnimationFrame(updateScrollCue);});
  document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable=true]') || (e.key===' ' && e.target.closest('summary,button,a')))e.stopImmediatePropagation();},true);
  window.addEventListener('hashchange',()=>{
    const target=requestedSlide();if(!target)return;
    if(PHD_EXTENSIONS.includes(target) && !seminarState.extensions)setExtensions(true);
    jumpToSlide(session.teachingSlides.indexOf(target));
  });
};
renderSlide=function(index){
  sharedRenderSlide(index);
  const s=session.teachingSlides[index],extra=index>=PHD_SLIDES.length;
  document.getElementById('slide-container').dataset.slideId=s.id;
  const counter=document.getElementById('slide-counter');
  counter.textContent=extra?`Extra ${index-PHD_SLIDES.length+1} / ${PHD_EXTENSIONS.length}`:`${index+1} / ${PHD_SLIDES.length}`;
  counter.setAttribute('aria-label',`${counter.textContent}. Open slide navigator`);
  const start=PHD_SLIDES.slice(0,index).reduce((a,s)=>a+s.minutes,0);
  document.getElementById('pacing').textContent=extra?'Optional exercise':`${s.section} · ${start}–${start+s.minutes} min`;
  const btn=document.getElementById('extensions-btn');btn.textContent=seminarState.extensions?'Hide extra exercises':'Extra exercises';btn.setAttribute('aria-pressed',String(seminarState.extensions));
  history.replaceState(null,'',`#${s.id}`);
  if(s.source){const p=document.createElement('p');p.className='source case-source';p.textContent=sourceLabel(s.source);document.getElementById('slide-container').append(p);}
  document.querySelectorAll('.solution-reveal').forEach(d=>d.addEventListener('toggle',()=>requestAnimationFrame(updateScrollCue)));
  updateNotes();requestAnimationFrame(updateScrollCue);
};
function updateNotes(){
  const box=document.getElementById('teaching-notes');box.hidden=!seminarState.notes;
  const h=document.createElement('h3');h.textContent='Teaching notes';
  const p=document.createElement('p');p.textContent=session.teachingSlides[currentSlide].notes;
  box.replaceChildren(h,p);
  document.getElementById('notes-btn').setAttribute('aria-expanded',String(seminarState.notes));
}
function setExtensions(value){
  seminarState.extensions=value;
  session.teachingSlides=value?[...PHD_SLIDES,...PHD_EXTENSIONS]:PHD_SLIDES.slice();
  totalSlides=session.teachingSlides.length;currentSlide=Math.min(currentSlide,totalSlides-1);renderSlide(currentSlide);
}
