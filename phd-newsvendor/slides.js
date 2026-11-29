/* PhD Session: source cases from Sessions 3–4, checked solutions, small PhD additions. */
'use strict';
const M = SeminarModel;
const n = (x,d=2) => x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const math = s => `<div class="formula-box">${s}</div>`;
const prompt = s => `<div class="slide-question">${s}</div>`;
const reveal = (label,body) => `<details class="solution-reveal"><summary>${label}</summary><div class="solution-content">${body}</div></details>`;
const table = (heads,rows) => `<div class="table-scroll"><table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const caseById = id => PHD_SOURCE.cases.find(c=>c.id===id);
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

const PROOF_1='<p>Assume nonnegative demand with finite mean, r > c > s, and the expected-profit objective. Define the expected cost of excess and shortage:</p>'+math(String.raw`\(G(Q)=C_o\mathbb E[(Q-D)^+]+C_u\mathbb E[(D-Q)^+]\)`)+math(String.raw`\(\mathbb E[\pi(Q,D)]=(r-c)\mathbb E[D]-G(Q)\)`)+ '<p>The first term does not depend on Q. Maximizing expected profit therefore minimizes G.</p>'+reveal('Differentiate the expected mismatch costs','<p>For continuous demand, the slope of excess is 1 when D < Q; the slope of shortage is −1 when D > Q.</p>'+math(String.raw`\(\frac{d}{dQ}\mathbb E[(Q-D)^+]=F(Q),\quad \frac{d}{dQ}\mathbb E[(D-Q)^+]=-[1-F(Q)]\)`)+ '<p>These slopes are bounded, which justifies differentiating under the expectation.</p>');
const PROOF_2=math(String.raw`\(G'(Q)=(C_u+C_o)F(Q)-C_u\)`)+ '<p>F is nondecreasing, so G′ is nondecreasing and G is convex. An interior zero is a global minimum.</p>'+math(String.raw`\(F(Q^*)=\frac{C_u}{C_u+C_o}\)`)+ '<p>With discrete demand, a minimum satisfies</p>'+math(String.raw`\(F(Q^{*-})\le CR\le F(Q^*)\)`)+ '<p class="small">F(q⁻) = Pr(D < q). At Q = 0, use the one-sided boundary condition. A strictly increasing CDF at the crossing gives a unique continuous optimum; a plateau can give several optima.</p>';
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
const PHD_SLIDES=[
 slide('opening','The Newsvendor Model and Human Decision-Making',.5,'Opening',
 '<p class="eyebrow">PhD Session · POM Tutorials</p><p class="lede">Learn the model. Apply it. Study the decision maker.</p><div class="route"><span>Foundations</span><span>Two original cases</span><span>Behavior &amp; advice</span><span>Research directions</span></div><p>Stefanos Poulidis · INSEAD</p>',
 {type:'title',notes:'Beginner introduction for PhD students. The core is planned at 45.5 minutes of explanation and short worked steps, leaving about 15 minutes for students to attempt and discuss in a one-hour class. These are estimates, not a rehearsed duration. The full proof, Matt’s normal approximation, banking pooling/service targets, contracts and extra problems are optional; do not add them all to a one-hour class.'}),
 ...foundationSlides(),
 slide('matt-setup','Matt Herron must order before Christmas',1,'Matt Herron',
 '<p>Matt buys coats for Investment Clothiers. He orders once, before the Christmas season.</p>'+
 table(['Cost c','Selling price r','Salvage s'],[['$60','$110','$40']])+
 table(['Demand D','100','200','300','400'],[['Probability','0.10','0.40','0.40','0.10']])+
 prompt('Which order would you choose before calculating? Why?'),
 {theme:'p1',source:'matt',notes:'Original Session 3 problem. Students now know the notation and the ordering rule. Full original wording and every part are preserved in the workbook. Let them commit to a quantity privately before calculating.'}),
 slide('matt-payoff','First calculate one realized profit',2,'Matt Herron',
 prompt('Order 300 coats. Demand turns out to be 200. What is the profit?')+
 reveal('Work through this outcome',table(['Sales','Leftover','Purchase cost'],[['200 × $110','100 × $40','300 × $60']])+math(String.raw`\(\pi(300,200)=22{,}000+4{,}000-18{,}000=\$8{,}000\)`))+
 takeaway('Pay for every coat ordered; recover salvage only on leftovers.'),
 {theme:'p1',source:'matt',notes:'This is the first cell needed for part (a), not a new problem. Then ask how the same order performs when demand is 400.'}),
 slide('matt-profit','Compare the orders before demand is known',2,'Matt Herron',
 prompt(caseById('matt').questions[0])+
 reveal('Show the payoff table and expected profits',mattProfitTable+'<p><strong>Q = 300 gives the highest expected profit, $10,800.</strong></p>')+
 '<p>Weight the four demand outcomes by 0.10, 0.40, 0.40 and 0.10.</p>',
 {theme:'p1',source:'matt',notes:'Let students calculate one row, not all sixteen cells. Compare expected profit, not just the payoff at mean demand. The next slides explain why 300 is optimal without enumerating every order.'}),
 slide('matt-costs','Recover the answer using marginal costs',1,'Matt Herron',
 prompt(caseById('matt').questions[1])+
 reveal('Identify the trade-off',math(String.raw`\(C_u=110-60=50,\quad C_o=60-40=20\)`)+math(String.raw`\(CR=\frac{50}{50+20}=0.7143\)`))+
 takeaway('The cost ratio determines the percentile. Demand determines the quantity.'),
 {theme:'p1',source:'matt',notes:'Ask students for both marginal costs before opening the solution. The coat example in the foundations should now make this quick.'}),
 slide('matt-cdf','Find the first CDF crossing',1,'Matt Herron',
 table(['Q','100','200','300','400'],[['F(Q)','0.10','0.50','0.90','1.00']])+
 prompt('Where does F(Q) first reach 0.7143?')+
 reveal('Read the optimal order','<p><strong>Q* = 300.</strong> It gives 90% probability of covering demand.</p>')+
 takeaway('The discrete CDF jumps over 0.7143. Actual coverage is 90%, not 71.43%.'),
 {theme:'p1',source:'matt',notes:'For this example, marginal expected profit is positive between 200 and 300 and negative above 300. Discrete demand does not mean the seller is mechanically restricted to 100-unit order increments.'}),
 reactiveSlide(),
 slide('banking-setup','Banking Crisis uses the same decision structure',1.5,'Banking Crisis',
 '<p>An illiquid hedge fund must cover uncertain redemptions. Demand for funds is normal, with mean <strong>$300M</strong> and standard deviation <strong>$100M</strong>.</p>'+
 table(['Funding source','Annual interest','When chosen'],[['TARP','25%','In advance'],['Overnight credit','40%','After redemptions are known']])+
 prompt('What is Q here? What does “shortage” mean?'),
 {theme:'p2',source:'banking',notes:'Q is funding committed in advance; D is redemptions. Shortage (D−Q)+ is covered with overnight borrowing. This is a stylized classroom case, not a literal description of TARP. Unlimited reliable backup is assumed for parts (a)–(c). All quantities are $M.'}),
 slide('banking-costs','Identify the funding trade-off',1.5,'Banking Crisis',
 prompt('Part (a): what are the underage and overage costs?')+
 reveal('Compare one dollar of funding',table(['Too little committed','Too much committed'],[['40% rather than 25%: Cᵤ = 15%','25% paid on unused funding: Cₒ = 25%']]))+
 math(String.raw`\(C(Q)=0.25Q+0.40\,\mathbb E[(D-Q)^+]\)`),
 {theme:'p2',source:'banking',notes:'C(Q) is annualized expected interest cost in $M. The amount borrowed overnight is a quantity; multiplying it by 40% gives its cost. The backup premium, not the full 40%, is Cu.'}),
 slide('banking-order','Should the commitment exceed the mean?',1,'Banking Crisis',
 prompt('Use Cᵤ = 0.15 and Cₒ = 0.25 to find the advance commitment.')+
 reveal('Find the normal quantile',math(String.raw`\(CR=0.375,\quad z^*=\Phi^{-1}(0.375)\approx-0.31864\)`)+`<p><strong>Q* = $${n(bank.q)}M</strong>, below the $300M mean.</p>`)+
 takeaway('Idle advance funding costs more at the margin than the backup premium.'),
 {theme:'p2',source:'banking',notes:'This contrasts with coats, where underage cost was larger. The direction follows costs, not a rule that every safety stock must be positive.'}),
 slide('banking-performance','Calculate expected annualized cost',1,'Banking Crisis',
 prompt(caseById('banking').questions[1])+
 reveal('Add the two funding costs',table(['Component','Annualized cost ($M)'],[['Advance funding',n(.25*bank.q)],['Expected overnight borrowing cost',n(.40*bank.shortage)],['Total',`<strong>${n(bank.cost)}</strong>`]]))+
 '<p>Compute expected backup quantity with σL(z*), just as we computed lost sales for coats.</p>',
 {theme:'p2',source:'banking',notes:'Expected overnight borrowing is about $57.83M; its annualized interest cost is about $23.13M. Advance interest is $67.03M, total $90.17M. This is the same normal-loss calculation in a different setting.'}),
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
 slide('closing','From a simple model to a research question',.5,'Closing',
 '<ol class="takeaways"><li><strong>Model the timing and the trade-off.</strong> Choose before demand, then pay for shortages or excess.</li><li><strong>Use a quantile, then evaluate performance.</strong> Costs set the percentile; the demand distribution sets Q*.</li><li><strong>Study what the benchmark leaves open.</strong> Learning, incentives, human choices and the design of advice.</li></ol><p><a href="index.html#foundations">Theory reference</a> · <a href="index.html#readings">Research readings</a> · <a href="index.html#extensions">More original exercises</a></p>',
 {notes:'Close with the same two goals as the opening: make a decision and understand the decision maker. The optional material is available for independent study; it need not be taught in this hour.'})
];

const chapterStarts=[
 {id:'foundations',label:'1. Learn the model',start:'big-picture',description:'Timing, notation, marginal costs, quantiles and expected performance.'},
 {id:'matt',label:'2. Order coats',start:'matt-setup',description:'Discrete payoffs and the critical ratio in Matt Herron, parts (a)–(b).' },
 {id:'banking',label:'3. Commit funds',start:'reactive-capacity',description:'Normal demand and backup capacity in Banking Crisis, parts (a)–(b).' },
 {id:'behavior',label:'4. Study decisions',start:'exercises-to-research',description:'The optimal benchmark, human choices, AI advice and further research.'}
];
const PHD_CHAPTERS=chapterStarts.map((c,i)=>{const start=PHD_SLIDES.findIndex(s=>s.id===c.start),end=i+1<chapterStarts.length?PHD_SLIDES.findIndex(s=>s.id===chapterStarts[i+1].start):PHD_SLIDES.length-1;return {...c,minutes:PHD_SLIDES.slice(start,end).reduce((sum,s)=>sum+s.minutes,0)};});
const PHD_DURATION=PHD_SLIDES.reduce((sum,s)=>sum+s.minutes,0);
const PHD_EXTENSIONS=[
 slide('matt-normal','Approximate the same demand with a normal model',0,'Optional Matt extension',
 '<p>From the four original outcomes, μ = 250 and σ = √6500 ≈ 80.623.</p>'+
 prompt('Part (c): use the normal approximation to find Q*.')+
 reveal('Convert the same critical ratio',math(String.raw`\(z^*=\Phi^{-1}(5/7)\approx0.56595\)`)+math(String.raw`\(Q^*=250+80.623(0.56595)\approx295.63\)`))+
 '<p class="small">A new demand approximation can change the answer. For whole coats, compare 295 and 296; 296 is better under the normal model.</p>',
 {theme:'p1',source:'matt',notes:'The full question also asks for performance measures, on the next slide. Compute mean as ΣpD and variance as Σp(D−μ)². The original discrete model still selects 300.'}),
 slide('matt-performance','What performance does that order deliver?',0,'Optional Matt extension',
 '<p>Use the continuous normal optimum Q* ≈ 295.63 and z* ≈ 0.56595.</p>'+
 reveal('Calculate shortage, sales, leftover and profit',performanceTable(matt,'$'))+
 takeaway('Use σL(z*) for expected shortage, then the inventory identities for the other measures.'),
 {theme:'p1',source:'matt',notes:'Expected shortage ≈14.37, sales ≈235.63, leftover ≈60.00 and profit ≈$10,581.72. Both shortages and leftovers have positive averages across different demand outcomes. Recalculate z if using 296 whole coats.'}),
 {...poolingSlide(),minutes:0,section:'Optional banking extension'},
 slide('banking-pooling','What changes when the funds merge?',0,'Optional banking extension',
 prompt('Part (c): merge two identical funds with independent redemptions. Does expected cost fall?')+
 reveal('Compare the two policies',table(['','Separate','Pooled'],[['Mean redemptions ($M)',600,600],['Total advance commitment ($M)',n(2*bank.q),n(pooled.q)],['Annualized expected cost ($M)',n(2*bank.cost),n(pooled.cost)]])+`<p><strong>Annualized saving ≈ $${n(2*bank.cost-pooled.cost)}M.</strong></p>`)+
 takeaway('Here pooling increases cheap advance funding and reduces expensive backup use.'),
 {theme:'p2',source:'banking',notes:'Pooled σ=100√2. The marginal costs and CR stay fixed. For equal σ and correlation ρ, pooled σ=100√(2+2ρ); at ρ=1 the diversification gain disappears. Assume unchanged rates and no merger costs.'}),
 slide('banking-service','A service target is a different objective',0,'Optional banking extension',
 '<p>Part (d): overnight markets freeze. The fund now needs at least a 95% chance of covering redemptions.</p>'+
 math(String.raw`\(\Pr(D\le Q)\ge0.95\)`)+reveal('Meet the target',math(String.raw`\(Q\ge300+100\Phi^{-1}(0.95)\approx464.49\)`)+ '<p>Minimum $464.49M continuously, or $465M in whole millions.</p>')+
 takeaway('The 95% target is imposed by the decision maker. It is not derived from the earlier cost ratio.'),
 {theme:'p2',source:'banking',notes:'Backup availability and the objective both change. Do not interpret the difference from $268.14M as a pure causal value of backup. Probability of covering all redemptions is not the fraction of redemption dollars covered.'}),
 slide('proof-loss','A short proof of the critical ratio',0,'Optional proof',PROOF_1,{theme:'p3',notes:'Expand the derivative step if useful. Finite first moment makes the mismatch cost finite; the bounded pointwise derivatives justify taking expectations.'}),
 slide('proof-optimum','Convexity and the discrete quantile',0,'Optional proof',PROOF_2,{theme:'p3',notes:'For atoms, the left and right derivatives straddle zero when F(Q−)≤CR≤F(Q). At a nonnegative boundary use the one-sided condition. Unique solutions require more than convexity.'}),
 ...contractSlides(),
 ...['eloise','electricity','energy'].flatMap(id=>[
  slide(id+'-setup',caseById(id).title,0,'Extra exercise',caseContext(id)+prompt(caseById(id).questions.join('<br><br>')),{theme:'p3',source:id,notes:'Optional original exercise, outside the core timing. Choose only if there is additional time.'}),
  slide(id+'-solutions',caseById(id).title+': worked solution',0,'Extra exercise',PHD_SOLUTIONS[id].map((s,i)=>reveal(caseById(id).questions[i],s)).join(''),{theme:'p3',source:id,notes:'Open only the selected part. Full original questions and solutions are also in the workbook.'})
 ])
];
