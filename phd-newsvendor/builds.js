/* Point-by-point builds, scoped to the PhD presentation. Workbook content stays complete. */
'use strict';
const PHD_BUILDS={
 'big-picture':'.concept-grid li, .takeaway',
 'newsvendor-problem':'.decision-flow > section, .takeaway',
 'sales-leftover-shortage':'tbody tr',
 'profit-objective':'.slide-body > .formula-box, .slide-body > p',
 'demand-cdf':'.concept-grid li, .slide-body > .formula-box, .takeaway',
 'critical-ratio-meaning':'.slide-body > .formula-box, tbody tr, .takeaway',
 'normal-quantile':'.slide-body > .formula-box, .slide-bullets li, tbody tr, .takeaway',
 'expected-performance':'.slide-body > p:first-child, tbody tr, .slide-body > .formula-box, .solution-reveal',
 'normal-loss':'.slide-body > p:first-child, .slide-body > .formula-box, .slide-body > p:not(.takeaway):not(:first-child), .takeaway',
 'averages':'.mismatch-days > section, .mismatch-averages, .takeaway',
 'exercises-to-research':'.concept-grid li, .takeaway, .slide-body > p:last-child',
 'behavior':'.slide-body > p:first-child, tbody tr, .takeaway, .slide-body > p.small',
 'action-attention':'.slide-body > p:first-child, .concept-grid li, .takeaway, .slide-body > p.small',
 'research-question':'.slide-body > p:first-child, .concept-grid > section, .slide-bullets li, .takeaway, .slide-body > p.small',
 'research-frontier':'.reading-grid > section, .takeaway',
 'takeaways':'.takeaways > li',
 'proof-loss':'.formal-proof > p, .formal-proof > .formula-box',
 'proof-optimum':'.formal-proof > p, .formal-proof > .formula-box',
 'proof-discrete':'.formal-proof > p, .formal-proof > .formula-box'
};
let buildState={nodes:[],shown:0};
function configureBuilds(slide){
 const selector=PHD_BUILDS[slide.id];
 const nodes=selector?[...document.querySelector('#slide-container').querySelectorAll(selector)]:[];
 buildState={nodes,shown:nodes.length?1:0};
 nodes.forEach((el,i)=>{el.classList.add('build-step');el.dataset.buildStep=String(i+1);});
 applyBuildState(false);
}
function applyBuildState(animate=true){
 const {nodes,shown}=buildState;
 nodes.forEach((el,i)=>{
  const concealed=i>=shown,wasConcealed=el.classList.contains('build-hidden');
  el.classList.toggle('build-hidden',concealed);el.classList.remove('build-enter');
  if(concealed){el.setAttribute('aria-hidden','true');el.setAttribute('inert','');}
  else{el.removeAttribute('aria-hidden');el.removeAttribute('inert');if(animate&&wasConcealed)el.classList.add('build-enter');}
 });
 const button=document.getElementById('builds-btn'),status=document.getElementById('build-status');
 button.hidden=nodes.length<2;status.hidden=nodes.length<2;
 button.textContent=shown<nodes.length?'Show all points':'Replay points';
 status.textContent=nodes.length?`Point ${shown} / ${nodes.length}`:'';
 const next=document.getElementById('next-btn'),label=shown<nodes.length?'Next point':'Next';
 next.textContent=label;next.setAttribute('aria-label',shown<nodes.length?'Next point':'Next slide');
 requestAnimationFrame(updateScrollCue);
}
function advanceBuild(){
 if(buildState.shown>=buildState.nodes.length)return false;
 buildState.shown++;applyBuildState();
 buildState.nodes[buildState.shown-1]?.scrollIntoView({block:'nearest',behavior:prefersReducedMotion()?'auto':'smooth'});
 return true;
}
function retreatBuild(){
 if(buildState.shown<=1)return false;
 buildState.shown--;applyBuildState(false);return true;
}
function revealAllPoints(){buildState.shown=buildState.nodes.length;applyBuildState(false);}
function toggleAllPoints(){
 if(buildState.shown<buildState.nodes.length)revealAllPoints();
 else{buildState.shown=1;applyBuildState(false);resetSlideScroll();}
}
