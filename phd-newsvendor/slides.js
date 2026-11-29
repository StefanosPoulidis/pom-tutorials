/* PhD Session: source cases from Sessions 3–4, checked solutions, small PhD additions. */
'use strict';
const M = SeminarModel;
const n = (x,d=2) => x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const math = s => `<div class="formula-box">${s}</div>`;
const prompt = s => `<div class="slide-question">${s}</div>`;
const reveal = (label,body) => `<details class="solution-reveal"><summary>${label}</summary><div class="solution-content">${body}</div></details>`;
const table = (heads,rows) => `<div class="table-scroll"><table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const caseById = id => ({...PHD_SOURCE.cases.find(c=>c.id===id),...(PHD_ORIGINALS[id]||{})});
const sourceLabel = id => {const c=caseById(id);return `Session ${c.session} · ${c.title}`;};
const caseContext = id => {
  let text=caseById(id).context;
  if(id==='banking') text=text.replace('Expected redemptions follow ', '').replace('D ~ N($300M, $100M²)','Redemptions are normal with mean $300M and standard deviation $100M. All quantities below are in $M.');
  return text;
};
const matt = M.optimalNormal(250,Math.sqrt(6500),5/7,110,60,40);
const bank = M.banking(), pooled=M.banking(600,100*Math.SQRT2);
const serviceQ=300+100*M.quantile(.95);
const eloiseDiscrete=M.discrete(300,M.eloiseDemand,M.eloiseProb,4,1.8,1);
const eloise=M.optimalNormal(252.5,73.3,2.2/3,4,1.8,1);
const electricity=M.optimalNormal(1000000,200000,1.5/2.3);
const electricityCapital=2.5*1600000+.8*electricity.q;
const electricityOperating=1.7*electricity.sales+4*electricity.shortage;
const pipeline=M.optimalNormal(600,600,.5,10000,5000,0);
const lng=M.optimalNormal(600,200,1/3,9000,6000,0);
const mattProfitTable=table(['Order Q','D = 100','D = 200','D = 300','D = 400','Expected profit'],[100,200,300,400].map(q=>[q,...M.mattDemand.map(d=>(M.profit(q,d,110,60,40)<0?'−$':'$')+n(Math.abs(M.profit(q,d,110,60,40)),0)),`<strong>$${n(M.discrete(q,M.mattDemand,M.mattProb,110,60,40).profit,0)}</strong>`]));
const performanceTable=(a,currency)=>table(['Quantity / measure','Value'],[
  ['Continuous Q*',n(a.q)],['Expected shortage',n(a.shortage)],['Expected sales',n(a.sales)],['Expected leftover',n(a.leftover)],['Expected profit',currency+n(a.profit)]
]);
const lossFormula=math(String.raw`\(z=(Q-\mu)/\sigma,\qquad L(z)=\phi(z)-z[1-\Phi(z)]\)<br>\(\mathbb E[(D-Q)^+]=\sigma L(z)\)`);
const PHD_SOLUTIONS={
 matt:[
  math(String.raw`\(\pi(Q,D)=r\min(D,Q)+s(Q-D)^+-cQ\)`)+mattProfitTable+'<p><strong>Q = 300 maximizes expected profit at $10,800.</strong> Weight the four demand outcomes by 0.10, 0.40, 0.40, 0.10.</p>',
  math(String.raw`\(C_u=110-60=50,\quad C_o=60-40=20,\quad CR=\frac{50}{70}=0.7143\)`)+table(['Q','F(Q)'],[[100,.10],[200,.50],[300,'<strong>0.90</strong>'],[400,1]])+'<p>The first CDF crossing is at <strong>Q = 300</strong>. Actual coverage is 90%, not 71.43%: the discrete CDF jumps across the target. The generalized quantile gives an optimum; it need not give a unique one when the ratio equals a CDF plateau.</p>',
  math(String.raw`\(\mu=250,\quad \sigma=\sqrt{6500}\approx80.623\)<br>\(z^*=\Phi^{-1}(5/7)\approx0.56595,\quad Q^*\approx295.63\)`)+lossFormula+performanceTable(matt,'$')+'<p>These are continuous-normal approximation values, computed before rounding. For whole coats, compare Q = 295 and Q = 296 under that model; 296 is better. The original discrete model still gives Q = 300.</p>'
 ],
 banking:[
  math(String.raw`\(C(Q)=0.25Q+0.40\,\mathbb E[(D-Q)^+]\)<br>\(C_u=0.40-0.25=0.15,\quad C_o=0.25,\quad CR=0.375\)`)+`<p>Therefore z* = ${n(bank.z,5)} and <strong>Q* = $${n(bank.q)}M</strong>. Commit less than the mean because unused funding costs 25%, while undercommitting costs the 15% backup premium.</p>`,
  lossFormula+table(['Component','Annualized cost ($M)'],[
   [`Committed TARP funding: 0.25 × ${n(bank.q)}`,n(.25*bank.q)],
   [`Expected overnight borrowing: 0.40 × ${n(bank.shortage)}`,n(.40*bank.shortage)],
   ['Total',`<strong>${n(bank.cost)}</strong>`]
  ])+`<p>Expected overnight borrowing is $${n(bank.shortage)}M, a quantity; the overnight interest cost is $${n(.4*bank.shortage)}M per year. Rates use the same annual horizon.</p>`,
  math(String.raw`\(\mu_{\rm pool}=600,\qquad\sigma_{\rm pool}=100\sqrt2\approx141.42\)`)+table(['','Two separate funds','Pooled fund'],[
   ['Total committed ($M)',n(2*bank.q),n(pooled.q)],['Expected annualized cost ($M)',n(2*bank.cost),n(pooled.cost)]
  ])+`<p><strong>Pooling saves about $${n(2*bank.cost-pooled.cost)}M per year</strong>, assuming independent normal redemptions, unchanged rates and no merger costs. Pooling here increases cheap committed funding but reduces expensive backup needs.</p>`+math(String.raw`\(\sigma_{\rm pool}=100\sqrt{2+2\rho}\)`)+ '<p>Positive correlation reduces the benefit; at ρ = 1 there is no diversification gain for identical funds.</p>',
  math(String.raw`\(\Pr(D\le Q)\ge0.95\quad\Rightarrow\quad Q\ge300+100\Phi^{-1}(0.95)\)`)+`<p>The minimum continuous amount is <strong>$${n(serviceQ)}M</strong>, or $465M if commitments must be in whole millions. This is a new service constraint as well as a change in backup availability, so the difference from $${n(bank.q)}M is not by itself a pure valuation of the backup option.</p>`
 ],
 eloise:[
  math(String.raw`\(C_u=2.20,\quad C_o=0.80,\quad CR=2.20/3=0.7333\)`)+table(['Q','100','150','200','250','300','350','400'],[['F(Q)',.05,.15,.35,.60,'<strong>0.85</strong>',.95,1]])+`<p><strong>Q* = 300.</strong> Expected sales = ${n(eloiseDiscrete.sales)}, leftover = ${n(eloiseDiscrete.leftover)}, lost sales = ${n(eloiseDiscrete.shortage)}. Expected profit = <strong>€${n(eloiseDiscrete.profit)}</strong>.</p>`,
  `<p>Using the supplied rounded σ = 73.3, z* = ${n(eloise.z,5)}.</p>`+performanceTable(eloise,'€')+'<p>Keep the unrounded quantile through the calculation. For whole pastries, compare 298 and 299; 298 gives the higher expected profit under the normal approximation. The exact discrete optimum is 300.</p>'
 ],
 electricity:[
  math(String.raw`\(C_u=6.50-5.00=1.50,\quad C_o=3.30-2.50=0.80\)<br>\(CR=1.50/2.30=0.65217\)`)+`<p>z* = ${n(electricity.z,5)}. Build <strong>${n(electricity.q,0)} base-load units</strong> and <strong>${n(1600000-electricity.q,0)} peak-load units</strong> per week. Total installed capacity stays at 1,600,000.</p>`,
  table(['Measure','Course approximation'],[
   ['Expected base-load usage',n(electricity.sales,0)],['Expected peak-load usage',n(electricity.shortage,0)],
   ['Weekly operating cost','€'+n(electricityOperating,0)],['Weekly capital cost','€'+n(electricityCapital,0)],
   ['Weekly total','€'+n(electricityOperating+electricityCapital,0)]
  ])+'<p>The course approximation treats demand above total capacity as negligible (about 0.135% probability). For a strictly capped calculation, subtract E[(D − 1,600,000)⁺] from peak usage and specify how unmet demand is treated. Capital costs must be expressed on the same weekly basis as operating costs.</p>'
 ],
 energy:[
  math(String.raw`\(CR_P=(10000-5000)/10000=0.5\)`)+`<p><strong>Pipeline Q* = ${n(pipeline.q,0)} mcf.</strong> Equal marginal costs place the optimum at the median, which equals the mean in this normal model.</p>`,
  math(String.raw`\(CR_L=(9000-6000)/9000=1/3\)`)+`<p>z* = ${n(lng.z,5)}. <strong>LNG Q* = ${n(lng.q)} mcf.</strong></p>`,
  table(['Measure','Pipeline','LNG'],[['Q*',n(pipeline.q),n(lng.q)],['Expected sales',n(pipeline.sales),n(lng.sales)],['Expected leftover capacity',n(pipeline.leftover),n(lng.leftover)],['Expected profit','$'+n(pipeline.profit,0),'$'+n(lng.profit,0)]])+ '<p><strong>LNG has higher expected profit under the stated approximation.</strong> Treat the capital charges as daily-equivalent costs for this comparison. As in the course case, “mcf” denotes million cubic feet.</p><p><strong>Model check:</strong> the pipeline normal model assigns about 15.9% probability to negative demand. These are the untruncated-normal course calculations; a nonnegative demand model should be specified before interpreting them literally. The two options change both variability and unit economics, so this is not a clean estimate of the effect of pooling alone.</p>'
 ]
};

const PROOF_1='<div class="formal-proof">'+
 String.raw`<p class="proof-assumptions"><strong>Assumptions.</strong> \(D\ge0\), \(\mathbb E[D]<\infty\), with continuous density \(f\) and CDF \(F\); \(r>c>s\); \(Q\ge0\).</p>`+
 String.raw`<p><strong>Proof.</strong> Write \(x^+=\max\{x,0\}\). Using \(\min\{D,Q\}=Q-(Q-D)^+\),</p>`+
 math(String.raw`\(\begin{aligned}\pi(Q,D)&=r\min\{D,Q\}+s(Q-D)^+-cQ\\&=(r-c)Q-(r-s)(Q-D)^+.\end{aligned}\qquad (1)\)`)+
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
const RESEARCH=columns('<h3>Recommend an action</h3><p>Reveal the best chess move.</p><p>Better advised moves, but weaker subsequent play.</p>',
 '<h3>Direct attention</h3><p>Flag the same critical moment without revealing the move.</p><p>More deliberation and stronger subsequent play.</p>')+
 takeaway('Evaluate advice beyond the decision on which it is delivered.')+
 '<p class="small">Evidence from chess. Whether these patterns transfer to inventory decisions is an open question.</p>'+
 '<p class="source"><a href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5128584" target="_blank" rel="noopener">Poulidis, Ge, H. Bastani &amp; O. Bastani, Action vs. Attention Signals for Human-AI Collaboration</a> · <a href="https://knowledge.insead.edu/operations/should-ai-nudge-you-or-tell-you-what-do" target="_blank" rel="noopener">Author research summary</a></p>';
function slide(id,title,minutes,section,content,options={}) {return {id,title,minutes,section,type:'concept',content,notes:'',...options};}
const FEEDBACK_URL='https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=Xu-lWwkxd06Fvc_rDTR-goibBJjQJpdBorUVgDN5V5BUREY5VTY1VUpTNTdWT1pGUkY3MFhFRkdSVi4u&origin=QRCode';
const ATTENDANCE_URL='https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=Xu-lWwkxd06Fvc_rDTR-goibBJjQJpdBorUVgDN5V5BUMFpVS1BXRFk0MzY5OTVGSVUwOUZGWjlMWi4u&origin=QRCode';
function qrCard(label,file,url){return `<a class="qr-card" href="${url}" target="_blank" rel="noopener"><h3>${label}</h3><div class="qr-paper"><div class="qr-crop"><img src="assets/${file}" width="1890" height="1890" alt="QR code for ${label.toLowerCase()}"></div></div><span class="qr-link">Scan or open the form</span></a>`;}
const PHD_SLIDES=[
 slide('opening','The Newsvendor Model and Human Decision-Making',.5,'Opening',
 '<p class="eyebrow">PhD Session · POM Tutorials</p><p class="lede">Learn the model. Apply it. Study the decision maker.</p><div class="route"><span>Foundations</span><span>Two original cases</span><span>Behavior &amp; advice</span><span>Research directions</span></div><p>Stefanos Poulidis · INSEAD</p>',
 {type:'title',notes:'Beginner introduction for PhD students. Both selected cases are complete in the main sequence. For a one-hour class, demonstrate one payoff row and move quickly through repeated arithmetic. Allow longer for discussion or independent student attempts. The formal proof, contracts and other cases remain optional. Timing is an estimate, not a rehearsed duration.'}),
 ...foundationSlides(),
 ...mattSlides(),
 ...bankingSlides(),
 slide('exercises-to-research','What did the two exercises establish?',1,'Behavior & advice',
 columns('<h3>Coats</h3><p>Balance missed margin against unwanted stock.</p><p><strong>Choose a demand quantile.</strong></p>',
 '<h3>Funding</h3><p>Balance expensive backup against unused commitments.</p><p><strong>The same quantile logic applies.</strong></p>')+
 takeaway('We have a benchmark for a good decision. We have not yet explained how people choose.')+
 '<p>Next: do people follow the benchmark, and can advice help?</p>',
 {notes:'This is the explicit bridge missing from the earlier deck. The exercises establish an ex-ante policy and a way to quantify mistakes. The remaining slides study behavior around that policy, rather than introducing an unrelated literature.'}),
 slide('behavior','Do people choose the optimal order?',2,'Behavior & advice',BEHAVIOR,
 {theme:'p4',notes:'Connect to the initial private guesses for Matt Herron. The classic experiment separates known demand from the human ordering decision. Do not diagnose a student from one response. Mechanism explanations are compatible with the evidence, not uniquely identified. A single bad realized outcome does not show Q* was wrong.'}),
 slide('action-attention','If we know the answer, how should we help?',2,'Behavior & advice',
 '<p>Giving Q* is one possible response to ordering bias. Another is to help the person reason. My work studies this design choice in chess.</p>'+RESEARCH,
 {theme:'p4',notes:'Keep this to one research example, not another job talk. Action and attention signals were delivered at the same kinds of critical moments. Separate the advised move from subsequent decisions. Subsequent play is not itself a measure of durable learning. The inventory implication is a proposed research direction, not a finding of this paper.'}),
 slide('research-question','Return to the coat order',2,'Behavior & advice',
 '<p>Imagine a sequence of one-period orders. Flag selected rounds where a cost change makes the order especially consequential.</p>'+
 columns('<h3>Action recommendation</h3><p>“Order 300 coats.”</p>',
 '<h3>Attention signal</h3><p>“This round deserves extra attention.”</p>')+
 '<p>Use the same signal occasions and demand/cost information. Compare current decisions and later orders after advice is removed.</p>'+
 takeaway('Can support improve the current order while preserving the ability to adapt?')+
 '<p class="small">A proposed inventory experiment. Compare with a no-advice group; the effects are not known in advance.</p>',
 {theme:'p4',notes:'This applies the chess question to repeated independent newsvendor decisions. In selected rounds, a cost change makes mistakes more consequential; both intervention groups are signaled in exactly those rounds. All groups see the same demand and cost data. The action message supplies that round’s Q*, illustrated by 300 in the original coat case; the attention signal supplies timing without the answer. Include a no-advice baseline, measure expected-profit loss relative to the correct Q* for each round, and test subsequent adaptation without advice. There is no inventory carryover. A later transfer task differs from long-term skill formation.'}),
 slide('research-frontier','The newsvendor remains a research platform',1.5,'Research directions',
 '<p>Each paper changes an assumption we used today.</p>'+readingCards()+
 takeaway('Choose an assumption to relax, then ask how the decision or its implementation changes.'),
 {theme:'p4',notes:'Selected papers, not a comprehensive literature review. Dates are publication years; Lugosi et al. appeared online in 2023 and in the 2024 issue. The workbook has full titles, venues and descriptions. The ML paper adds a price decision; Feng and Gao is laboratory newsvendor evidence, unlike the chess study.'}),
 slide('takeaways','From a simple model to a research question',.5,'Closing',
 '<ol class="takeaways"><li><strong>Model the timing and the trade-off.</strong> Choose before demand, then pay for shortages or excess.</li><li><strong>Use a quantile, then evaluate performance.</strong> Costs set the percentile; the demand distribution sets Q*.</li><li><strong>Study what the benchmark leaves open.</strong> Learning, incentives, human choices and the design of advice.</li></ol><p><a href="index.html#foundations">Theory reference</a> · <a href="index.html#readings">Research readings</a> · <a href="index.html#extensions">More original exercises</a></p>',
 {notes:'Close with the same two goals as the opening: make a decision and understand the decision maker. The optional material is available for independent study; it need not be taught in this hour.'}),
 slide('closing','Thank you',.5,'Closing',
 '<p class="closing-intro">Please scan to record your attendance and share your feedback.</p>'+
 '<div class="qr-grid">'+
 qrCard('Teaching feedback','teaching-feedback.png',FEEDBACK_URL)+
 qrCard('Seminar attendance','seminar-attendance.png',ATTENDANCE_URL)+
 '</div>',
 {notes:'NUS supplied both QR codes. Images are preserved byte-for-byte; CSS shows only the QR region on white. Each code and its label also link to the corresponding form. Leave this slide up while participants scan.'})
];

const chapterStarts=[
 {id:'foundations',label:'1. Learn the model',start:'big-picture',description:'Timing, notation, marginal costs, quantiles and expected performance.'},
 {id:'matt',label:'2. Order coats',start:'matt-setup',description:'Discrete payoffs and the critical ratio in Matt Herron, parts (a)–(c).' },
 {id:'banking',label:'3. Commit funds',start:'reactive-capacity',description:'Normal demand and backup capacity in Banking Crisis, parts (a)–(d), including pooling and a service target.' },
 {id:'behavior',label:'4. Study decisions',start:'exercises-to-research',description:'The optimal benchmark, human choices, AI advice and further research.'}
];
const PHD_CHAPTERS=chapterStarts.map((c,i)=>{const start=PHD_SLIDES.findIndex(s=>s.id===c.start),end=i+1<chapterStarts.length?PHD_SLIDES.findIndex(s=>s.id===chapterStarts[i+1].start):PHD_SLIDES.length-1;return {...c,minutes:PHD_SLIDES.slice(start,end).reduce((sum,s)=>sum+s.minutes,0)};});
const PHD_DURATION=PHD_SLIDES.reduce((sum,s)=>sum+s.minutes,0);
const PHD_EXTENSIONS=[
 slide('proof-loss','Proof of the critical ratio (1/2)',0,'Optional proof',PROOF_1,{theme:'p3',notes:'Continuous demand with a continuous density. Derive (1) using min(D,Q)=Q−(Q−D)+, then integrate the leftover term over 0≤d≤Q. The optimization variable Q is a nonnegative real quantity.'}),
 slide('proof-optimum','Proof of the critical ratio (2/2)',0,'Optional proof',PROOF_2,{theme:'p3',notes:'Leibniz gives F(Q), since the upper-limit term is zero. The derivative changes from positive to negative and J is concave, so a stationary point exists and is globally optimal. F inverse denotes the generalized quantile; uniqueness is not assumed.'}),
 slide('proof-discrete','Discrete demand and the quantile condition',0,'Optional proof',PROOF_3,{theme:'p3',notes:'For arbitrary nonnegative demand, (Q−D)+ is convex in Q, so J is concave. Its pointwise left and right slopes use indicators D<Q and D≤Q; bounded slopes justify differentiation under the expectation. At zero, only the right derivative is required. A CDF plateau exactly at CR permits an interval of optimal quantities.'}),
 ...contractSlides(),
 ...['eloise','electricity','energy'].flatMap(id=>[
  slide(id+'-setup',caseById(id).title,0,'Extra exercise',caseContext(id)+prompt(caseById(id).questions.join('<br><br>')),{theme:'p3',source:id,notes:'Optional original exercise, outside the core timing. Choose only if there is additional time.'}),
  slide(id+'-solutions',caseById(id).title+': worked solution',0,'Extra exercise',PHD_SOLUTIONS[id].map((s,i)=>reveal(caseById(id).questions[i],s)).join(''),{theme:'p3',source:id,notes:'Open only the selected part. Full original questions and solutions are also in the workbook.'})
 ])
];

// Keep the thank-you / QR slide last, including in the expanded presentation.
function seminarSlides(includeExtra=false){return includeExtra?[...PHD_SLIDES.slice(0,-1),...PHD_EXTENSIONS,PHD_SLIDES.at(-1)]:PHD_SLIDES.slice();}
