/* PhD newsvendor seminar, worked cases and research extensions. */
'use strict';
const M = SeminarModel;
const n = (x,d=2) => x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const math = s => `<div class="formula-box">${s}</div>`;
const prompt = s => `<div class="slide-question">${s}</div>`;
const reveal = (label,body) => `<details class="solution-reveal"><summary>${label}</summary><div class="solution-content">${body}</div></details>`;
const table = (heads,rows) => `<div class="table-scroll"><table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const extraCases = phdExtraCases();
const seminarCases = {...PHD_CORE_CASES, ...Object.fromEntries(extraCases.map(c=>[c.id,c]))};
const caseById = id => seminarCases[id];
// Keep study records keyed by their original IDs while giving shared links the new case names.
const publicCaseNames={matt:'relay-studio',banking:'harborfresh',eloise:'tidepool-florals',electricity:'meridian-archive',energy:'cedar-labs'};
function publicSlideId(id){
  if(id==='banking-financing')return 'harborfresh-prices';
  return id.replace(/^[^-]+(?=-)/,prefix=>publicCaseNames[prefix]||prefix);
}
const caseContext = id => caseById(id).context;
const {demand,probabilities,retail,purchase,salvage}=M.jerseys;
const jerseyResults=demand.map(q=>M.discrete(q,demand,probabilities,retail,purchase,salvage));
const jerseyTarget=(retail-purchase)/(retail-salvage);
const matt=M.optimalNormal(jerseyResults[0].mean,jerseyResults[0].sigma,jerseyTarget,retail,purchase,salvage);
const bank=M.reservation(), pooled=M.reservation(2*M.storage.mean,Math.SQRT2*M.storage.sd);
const serviceQ=M.storage.mean+M.storage.sd*M.quantile(M.storage.coverage);
const mattProfitTable=table(['Order Q',...demand.map(d=>'D = '+d),'Expected profit'],
 demand.map((q,i)=>[q,...demand.map(d=>M.profit(q,d,retail,purchase,salvage).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})),
 '<strong>$'+n(jerseyResults[i].profit,0)+'</strong>']));
const performanceTable=(a,currency)=>table(['Quantity / measure','Value'],[
  ['Continuous Q*',n(a.q)],['Expected shortage',n(a.shortage)],['Expected sales',n(a.sales)],['Expected leftover',n(a.leftover)],['Expected profit',currency+n(a.profit)]
]);
const lossFormula=math(String.raw`\(z=(Q-\mu)/\sigma,\qquad L(z)=\phi(z)-z[1-\Phi(z)]\)<br>\(\mathbb E[\max(0,D-Q)]=\sigma L(z)\)`);
const PHD_SOLUTIONS={
 matt:[
  math(String.raw`\(\pi(Q,D)=r\min(D,Q)+s\max(0,Q-D)-cQ\)`)+mattProfitTable+
  '<p>Weight each row by the four demand probabilities. Ordering 120 yields $1,920 when only 80 riders buy and $4,320 otherwise. Expected profit is 0.15 × $1,920 + 0.85 × $4,320 = $3,960. The best order is <strong>160 jerseys</strong>, with expected profit of <strong>$4,200</strong>.</p>',
  math(String.raw`\(C_u=90-54=36,\quad C_o=54-30=24,\quad CR=36/(36+24)=0.60\)`)+table(['Jerseys','80','120','160','200'],[['Cumulative probability','0.15','0.50','<strong>0.85</strong>','1.00']])+
  '<p>The 60th percentile falls at <strong>160 jerseys</strong>. At that order, the shop serves every rider in 85% of races. Coverage jumps from 50% to 85% because demand can equal 160 with positive probability.</p>',
  math(String.raw`\(\mu=140,\quad \sigma=\sqrt{1360}\approx36.88,\quad z^*=\Phi^{-1}(0.60)\approx0.25335\)`)+
  performanceTable(matt,'$')+
  '<p>Under the normal model, 149 jerseys earn $'+n(M.normal(149,140,Math.sqrt(1360),90,54,30).profit)+' and 150 earn $'+n(M.normal(150,140,Math.sqrt(1360),90,54,30).profit)+' in expectation. Choose <strong>149</strong>. The four-outcome forecast recommends 160 at $4,200. If that forecast is right but Relay orders 149, expected profit is $4,134, a $66 loss from using the smoother forecast.</p>'
 ],
 banking:[
  math(String.raw`\(C(Q)=18Q+30\,\mathbb E[\max(0,D-Q)],\qquad CR=\frac{30-18}{(30-18)+18}=0.40\)`)+
  `<p>One unused reservation costs $18, while one missing reservation adds a $12 premium. The 40th percentile is 800 + 120 × (${n(bank.z,5)}) = <strong>${n(bank.q)} slots</strong>. Comparing expected cost at 769 and 770 gives a whole-slot order of <strong>770</strong>.</p>`,
  lossFormula+table(['Weekly component','Expected cost'],[
   ['Reservation: $18 × '+n(bank.q),'$'+n(18*bank.q)],
   ['Spot: $30 × '+n(bank.shortage)+' expected additional slots','$'+n(30*bank.shortage)],
   ['Total (calculated before rounding)','<strong>$'+n(bank.cost)+'</strong>']
  ]),
  math(String.raw`\(\mu_{\rm pool}=1600,\qquad\sigma_{\rm pool}=120\sqrt{2}\approx169.71\)`)+table(['','Two separate reservations','One shared reservation'],[
   ['Slots reserved (continuous)',n(2*bank.q),n(pooled.q)],['Expected weekly cost','$'+n(2*bank.cost),'$'+n(pooled.cost)]
  ])+`<p>Pooling saves <strong>$${n(2*bank.cost-pooled.cost)} per peak week</strong>. Because the target is below the median, pooling moves the reservation up toward total mean demand. A high-demand hub can use space that the other would leave empty.</p>`,
  math(String.raw`\(\Pr(D\le Q)\ge0.975\quad\Longrightarrow\quad Q\ge 800+120\Phi^{-1}(0.975)\)`)+`<p>The continuous threshold is ${n(serviceQ)}. A guarantee requires rounding up to <strong>${n(Math.ceil(serviceQ),0)} slots</strong>. At 1,035 slots coverage is ${n(100*M.cdf(235/120),3)}%, just below 97.5%.</p>`
 ],
 ...Object.fromEntries(extraCases.map(c=>[c.id,c.solutions]))
};

const PROOF_1='<div class="formal-proof">'+
 String.raw`<p class="proof-assumptions"><strong>Assumptions.</strong> \(D\ge0\), \(\mathbb E[D]<\infty\), with continuous density \(f\) and CDF \(F\); \(r>c>s\); \(Q\ge0\).</p>`+
 String.raw`<p><strong>Proof</strong> Using \(\min\{D,Q\}=Q-\max(0,Q-D)\),</p>`+
 math(String.raw`\(\begin{aligned}\pi(Q,D)&=r\min\{D,Q\}+s\max(0,Q-D)-cQ\\&=(r-c)Q-(r-s)\max(0,Q-D).\end{aligned}\qquad (1)\)`)+
 '<p>Taking expectations gives</p>'+
 math(String.raw`\(\begin{aligned}J(Q)&:=\mathbb E[\pi(Q,D)]\\&=(r-c)Q-(r-s)\int_0^Q(Q-d)f(d)\,\mathrm d d.\end{aligned}\qquad (2)\)`)+
 String.raw`<p class="proof-assumptions">We solve \(\displaystyle\max_{Q\ge0}J(Q)\).</p></div>`;
const PROOF_2='<div class="formal-proof">'+
 '<p>By Leibniz’s rule,</p>'+
 math(String.raw`\(\displaystyle\frac{\mathrm d}{\mathrm dQ}\int_0^Q(Q-d)f(d)\,\mathrm d d=(Q-Q)f(Q)+\int_0^Q f(d)\,\mathrm d d=F(Q).\qquad (3)\)`)+
 math(String.raw`\(\begin{aligned}J'(Q)&=(r-c)-(r-s)F(Q),\\J''(Q)&=-(r-s)f(Q)\le0.\end{aligned}\qquad (4)\)`)+
 String.raw`<p class="proof-assumptions">Since \(J'(0)=r-c>0\) and \(\lim_{Q\to\infty}J'(Q)=s-c<0\), a stationary point exists. Concavity makes it a global maximum. Setting \(J'(Q^*)=0\),</p>`+
 math(String.raw`\(\displaystyle\boxed{F(Q^*)=\frac{r-c}{r-s}=\frac{C_u}{C_u+C_o}=CR}.\qquad (5)\)`)+
 String.raw`<p class="proof-assumptions">Here \(C_u=r-c\) and \(C_o=c-s\). Thus \(Q^*=F^{-1}(CR)\), choosing the smallest CDF crossing. \(\square\)</p></div>`;
const PROOF_3='<div class="formal-proof">'+
 String.raw`<p class="proof-assumptions">With atoms in demand, \(J\) remains concave. Let \(F(q^-)=\Pr(D\lt q)\). The one-sided derivatives are</p>`+
 math(String.raw`\(\begin{aligned}J'_-(Q)&=(r-c)-(r-s)F(Q^-),\\J'_+(Q)&=(r-c)-(r-s)F(Q).\end{aligned}\qquad (6)\)`)+
 String.raw`<p class="proof-assumptions">For \(Q^*>0\), concavity gives</p>`+
 math(String.raw`\(\begin{aligned}Q^*\in\arg\max_{Q\ge0}J(Q)&\iff J'_-(Q^*)\ge0\ge J'_+(Q^*)\\&\iff \boxed{F(Q^{*-})\le CR\le F(Q^*)}.\end{aligned}\qquad (7)\)`)+
 String.raw`<p class="proof-assumptions">At \(Q^*=0\), optimality requires \(J'_+(0)\le0\), or \(F(0)\ge CR\). In either case, the smallest optimal quantity is</p>`+
 math(String.raw`\(\displaystyle Q^*=F^{-1}(CR):=\inf\{q\ge0:F(q)\ge CR\}.\qquad (8)\)`)+
 '<p class="proof-assumptions">A CDF plateau at CR can give several optima; strict increase at the crossing gives uniqueness.</p></div>';
const BEHAVIOR='<p>Schweitzer &amp; Cachon (2000) let people order with a <strong>known demand distribution</strong>.</p>'+
 table(['Product margin','Expected-profit benchmark','Observed ordering'],[['High','Above the mean','Below the optimum'],['Low','Below the mean','Above the optimum']])+
 takeaway('Knowing the inputs and the optimal rule does not ensure people choose Q*.')+
 '<p class="small">For the symmetric demand used here, the pattern is called <strong>pull to center</strong>. Anchoring and a desire to reduce realized inventory error are compatible explanations.</p>'+
 '<p class="source"><a href="https://doi.org/10.1287/mnsc.46.3.404.12070" target="_blank" rel="noopener">Schweitzer &amp; Cachon (2000), Management Science</a></p>';
const RESEARCH=columns('<h3>Recommend an action</h3>'+bullets(['Reveal the best chess move','Better advised moves, but weaker subsequent play']),
 '<h3>Direct attention</h3>'+bullets(['Flag the same critical moment without the answer','More deliberation and stronger subsequent play']))+
 takeaway('Evaluate advice beyond the decision on which it is delivered.')+
 '<p class="small">Evidence from chess. Whether these patterns transfer to inventory decisions is an open question.</p>'+
 '<p class="source"><a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5128584" target="_blank" rel="noopener">Poulidis, Ge, H. Bastani &amp; O. Bastani, Action vs. Attention Signals for Human-AI Collaboration</a> · <a href="https://knowledge.insead.edu/operations/should-ai-nudge-you-or-tell-you-what-do" target="_blank" rel="noopener">Author research summary</a></p>';
// Remove sentence-end punctuation from projected blocks, preserving decimals and prose boundaries.
function cleanSlideCopy(html){return html.replace(/\.(?=(?:<\/(?:strong|em|b|i|span)>)*\s*<\/(?:p|li|td|th|h[1-6])>)/g,'');}
function slide(id,title,_minutes,section,content,options={}) {return {id,title,section,type:'concept',content:cleanSlideCopy(content),...options};}
const FEEDBACK_URL='https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=Xu-lWwkxd06Fvc_rDTR-goibBJjQJpdBorUVgDN5V5BUREY5VTY1VUpTNTdWT1pGUkY3MFhFRkdSVi4u&origin=QRCode';
const ATTENDANCE_URL='https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=Xu-lWwkxd06Fvc_rDTR-goibBJjQJpdBorUVgDN5V5BUMFpVS1BXRFk0MzY5OTVGSVUwOUZGWjlMWi4u&origin=QRCode';
function qrCard(label,file,url){return `<a class="qr-card" href="${url}" target="_blank" rel="noopener"><h3>${label}</h3><div class="qr-paper"><div class="qr-crop"><img src="assets/${file}" width="1890" height="1890" alt="QR code for ${label.toLowerCase()}"></div></div><span class="qr-link">Scan or open the form</span></a>`;}
const PHD_SLIDES=[
 slide('opening','The Newsvendor Model and Human Decision-Making',.5,'Opening',
 '<p class="speaker-name">Stefanos Poulidis</p><img class="title-logo" src="assets/insead-logo.png" width="1280" height="581" alt="INSEAD">',
 {type:'title'}),
 ...foundationSlides(),
 ...mattSlides(),
 ...bankingSlides(),
 slide('exercises-to-research','What did the two exercises establish?',1,'Behavior & advice',
 columns('<h3>Race-day jerseys</h3>'+bullets(['Missed margin versus unwanted stock','Choose a demand quantile']),
 '<h3>Cold storage</h3>'+bullets(['Expensive backup versus unused commitments','Use the same quantile logic']))+
 takeaway('An optimal benchmark tells us what to choose, not how people choose')+
 '<p>Next: do people follow the benchmark, and can advice help?</p>',
 {}),
 slide('behavior','Do people choose the optimal order?',2,'Behavior & advice',BEHAVIOR,
 {theme:'p4'}),
 slide('action-attention','If we know the answer, how should we help?',2,'Behavior & advice',
 '<p>Give the answer or guide the reasoning? My work studies this choice in chess</p>'+RESEARCH,
 {theme:'p4'}),
 slide('research-question','Return to the race-day jersey order',2,'Behavior & advice',
 '<p>Imagine repeated one-period orders, with cost changes in selected rounds</p>'+
 columns('<h3>Action recommendation</h3><p>“Order 160 jerseys”</p>',
 '<h3>Attention signal</h3><p>“This round deserves extra attention”</p>')+
 bullets(['Hold signal occasions and demand/cost information fixed','Compare current orders and later adaptation without advice'])+
 takeaway('Can support improve the current order while preserving the ability to adapt?')+
 '<p class="small">A proposed inventory experiment. Compare with a no-advice group; the effects are not known in advance.</p>',
 {theme:'p4'}),
 slide('research-frontier','The newsvendor remains a research platform',1.5,'Research directions',
 '<p>Each paper changes an assumption we used today.</p>'+readingCards()+
 takeaway('Choose an assumption to relax, then ask how the decision or its implementation changes.'),
 {theme:'p4'}),
 slide('takeaways','From a simple model to a research question',.5,'Closing',
 '<ul class="takeaways"><li><strong>Model the timing and trade-off:</strong> choose before demand, then pay for shortages or excess</li><li><strong>Use a quantile, then evaluate:</strong> costs set the percentile; demand sets Q*</li><li><strong>Study what remains open:</strong> learning, incentives, human choices and advice</li></ul><p><a href="index.html#foundations">Theory reference</a> · <a href="index.html#readings">Research readings</a> · <a href="index.html#extensions">More exercises</a></p>',
 {}),
 slide('closing','Thank you',.5,'Closing',
 '<p class="closing-intro">Please scan to record your attendance and share your feedback.</p>'+
 '<div class="qr-grid">'+
 qrCard('Teaching feedback','teaching-feedback.png',FEEDBACK_URL)+
 qrCard('Seminar attendance','seminar-attendance.png',ATTENDANCE_URL)+
 '</div>',
 {})
];

const chapterStarts=[
 {id:'foundations',label:'1. Learn the model',start:'big-picture',description:'Timing, notation, marginal costs, quantiles and expected performance.'},
 {id:'matt',label:'2. Order race-day jerseys',start:'matt-setup',description:'Compare four demand outcomes with a normal forecast for Relay Studio’s print run.' },
 {id:'banking',label:'3. Reserve cold storage',start:'reactive-capacity',description:'Choose how much space HarborFresh reserves, then test what changes with pooling or a service guarantee.' },
 {id:'behavior',label:'4. Study decisions',start:'exercises-to-research',description:'The optimal benchmark, human choices, AI advice and further research.'}
];
const PHD_CHAPTERS=chapterStarts;
const PHD_EXTENSIONS=[
 slide('proof-loss','Proof of the critical ratio (1/2)',0,'Optional proof',PROOF_1,{theme:'p3'}),
 slide('proof-optimum','Proof of the critical ratio (2/2)',0,'Optional proof',PROOF_2,{theme:'p3'}),
 slide('proof-discrete','Discrete demand and the quantile condition',0,'Optional proof',PROOF_3,{theme:'p3'}),
 ...contractSlides(),
 ...['eloise','electricity','energy'].flatMap(id=>[
  slide(id+'-setup',caseById(id).title,0,'Extra exercise',caseContext(id)+prompt(caseById(id).questions.join('<br><br>')),{theme:'p3',source:id}),
  slide(id+'-solutions',caseById(id).title+': worked solution',0,'Extra exercise',PHD_SOLUTIONS[id].map((s,i)=>reveal(caseById(id).questions[i],s)).join(''),{theme:'p3',source:id})
 ])
];

// Keep the thank-you / QR slide last, including in the expanded presentation.
function seminarSlides(includeExtra=false){return includeExtra?[...PHD_SLIDES.slice(0,-1),...PHD_EXTENSIONS,PHD_SLIDES.at(-1)]:PHD_SLIDES.slice();}
