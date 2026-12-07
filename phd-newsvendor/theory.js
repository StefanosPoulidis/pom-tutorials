/* Newsvendor foundations and the two worked decision settings. */
'use strict';
const takeaway = text => `<p class="takeaway">${text}</p>`;
const columns = (left,right) => `<div class="concept-grid"><section>${left}</section><section>${right}</section></div>`;
const bullets = items => '<ul class="slide-bullets">'+items.map(x=>`<li>${x}</li>`).join('')+'</ul>';

function decisionFlow(){return `<div class="decision-flow" role="group" aria-label="Choose the order before demand is known; demand then arrives; finally observe sales, leftover and shortage">
 <section><span class="flow-number">1</span><svg viewBox="0 0 100 70" aria-hidden="true"><rect x="27" y="12" width="44" height="49" rx="3"/><path d="M36 24h26M36 34h26M36 44h15"/></svg><h3>Commit</h3><p>Choose Q</p><span>Demand unknown</span></section>
 <div class="flow-arrow" aria-hidden="true">→</div>
 <section><span class="flow-number">2</span><svg viewBox="0 0 100 70" aria-hidden="true"><circle cx="50" cy="18" r="9"/><path d="M34 60V43a16 16 0 0 1 32 0v17M19 59V45a12 12 0 0 1 12-12M81 59V45a12 12 0 0 0-12-12"/><circle cx="22" cy="22" r="7"/><circle cx="78" cy="22" r="7"/></svg><h3>Observe</h3><p>Demand D arrives</p><span>No replenishment</span></section>
 <div class="flow-arrow" aria-hidden="true">→</div>
 <section><span class="flow-number">3</span><svg viewBox="0 0 100 70" aria-hidden="true"><path d="M15 59h72M22 55V35h14v20M44 55V16h14v39M66 55V43h14v12"/></svg><h3>Evaluate</h3><p>Sales and mismatch</p><span>Leftover or shortage</span></section>
 </div>`;}

function mismatchDays(){
 const day=(label,d,left,short)=>`<section><h3>${label}</h3><p>Demand ${d} · Order 15</p><svg viewBox="0 0 280 95" role="img" aria-label="${label}: ${Math.min(d,15)} served, ${left} left over, ${short} unmet"><rect x="20" y="22" width="${Math.min(d,15)*10}" height="30" fill="#006eb7"/>${left?`<rect x="${20+d*10}" y="22" width="${left*10}" height="30" fill="#087d72"/>`:''}${short?`<rect x="170" y="22" width="${short*10}" height="30" fill="#b86116"/>`:''}<line x1="170" y1="8" x2="170" y2="62" stroke="#102b52" stroke-width="2" stroke-dasharray="4 3"/><text x="170" y="84" text-anchor="middle">Q = 15</text></svg><strong class="${left?'leftover-label':short?'shortage-label':'match-label'}">${left?left+' left over':short?short+' unmet':'Exact match'}</strong></section>`;
 return '<div class="mismatch-days">'+day('Day 1',6,9,0)+day('Day 2',21,0,6)+day('Day 3',15,0,0)+'</div><div class="chart-legend"><span><i class="served-key"></i>Served</span><span><i class="leftover-key"></i>Leftover</span><span><i class="shortage-key"></i>Unmet</span></div>';
}

function normalDiagram(){
  const width=360,left=36,right=324,top=32,bottom=172;
  const x=z=>left+(z+3.5)/7*(right-left);
  const points=(fn,scale)=>Array.from({length:141},(_,i)=>{const z=-3.5+i*.05;return `${x(z).toFixed(2)},${(bottom-fn(z)*scale).toFixed(2)}`;}).join(' ');
  const panel=(label,fn,scale,color)=>`<svg viewBox="0 0 ${width} 220" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><text x="180" y="20" text-anchor="middle">${label}</text><line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="currentColor"/><line x1="${x(0)}" y1="${top}" x2="${x(0)}" y2="${bottom}" stroke="currentColor" opacity=".3" stroke-dasharray="4 4"/><polyline points="${points(fn,scale)}" fill="none" stroke="${color}" stroke-width="3"/><text x="${x(-3)}" y="196" text-anchor="middle">−3</text><text x="${x(0)}" y="196" text-anchor="middle">0</text><text x="${x(3)}" y="196" text-anchor="middle">3</text><text x="332" y="196">z</text>${label.startsWith('CDF')?`<text x="8" y="${bottom+4}">0</text><text x="3" y="${bottom-scale*.5+4}">.5</text><text x="8" y="${bottom-scale+4}">1</text>`:''}</svg>`;
  return `<div class="normal-diagrams">${panel('Density φ(z)',M.density,330,'#006eb7')}${panel('CDF Φ(z)',M.cdf,140,'#102b52')}</div>`;
}

function foundationSlides(){return [
 slide('big-picture','What will we learn?',.5,'Foundations',
 columns('<h3>Make a decision</h3>'+bullets(['Choose before demand is known','Balance too much against too little']),
 '<h3>Understand the decision maker</h3>'+bullets(['Compare human choices with the optimum','Ask how information and advice change choices']))+
 takeaway('Learn the model → use it to ask research questions'),{}),
 slide('newsvendor-problem','One order, uncertain demand',1,'Foundations',
 '<p>A newspaper seller orders before knowing how many customers will arrive</p>'+decisionFlow()+
 '<p class="small">One product · One selling period · Fixed prices · Known demand distribution</p>'+
 takeaway('Too much → costly leftover &nbsp; · &nbsp; Too little → missed margin'),
 {}),
 slide('notation','Step 1: collect the demand inputs',1,'Foundations',
 table(['Symbol','Meaning'],[['Q','Order quantity, chosen before demand'],['D','Uncertain demand in the selling period'],['Q*','An order that maximizes expected profit'],['μ, σ','Mean and standard deviation of demand']])+
 '<p><strong>Units</strong> Q, D, μ and σ are quantities of product.</p>'+takeaway('We choose Q. We do not choose D.'),
 {}),
 slide('unit-economics','Step 1: collect the product inputs',1,'Foundations',
 '<p>Relay Studio orders cycling jerseys for race day and clears any leftovers after the event</p>'+
 table(['Symbol','Meaning','Per jersey'],[['c','Purchase cost per ordered jersey','$54'],['r','Race-day selling price','$90'],['s','Clearance value per unsold jersey','$30']])+
 math(String.raw`\(r>c>s\)`)+takeaway('Pay c on every ordered unit, including units that remain unsold.'),
 {}),
 slide('sales-leftover-shortage','What happens after demand arrives?',1.5,'Foundations',
 '<p>Relay orders Q = 160 jerseys and 120 customers each want one. How many sell at the race?</p>'+
 table(['Outcome','Definition','This outcome'],[['Sales',String.raw`\(\min(D,Q)\)`,'120'],['Leftover',String.raw`\(\max(0,Q-D)\)`,'40'],['Unmet demand',String.raw`\(\max(0,D-Q)\)`,'0']])+
 '<p class="small">Taking max with zero keeps leftover and unmet demand nonnegative</p>',
 {}),
 slide('profit-objective','Which order should we choose?',1.5,'Foundations',
 math(String.raw`\(\pi(Q,D)=r\min(D,Q)+s\max(0,Q-D)-cQ\)`)+
 '<div class="term-key"><span>Sales revenue</span><span>Salvage revenue</span><span>Purchase cost</span></div>'+
 '<p>π(Q, D) is profit for one realized demand outcome.</p>'+math(String.raw`\(\max_{Q\ge0}\;\mathbb E[\pi(Q,D)]\)`)+
 '<p>Choose Q to maximize the <strong>probability-weighted average profit</strong>. This is the risk-neutral objective.</p>',
 {}),
 slide('demand-cdf','Describe the possible demand outcomes',1.5,'Foundations',
 columns('<h3>Discrete demand</h3>'+bullets(['Listed quantities and probabilities','Example: demand for 80, 120, 160 or 200 jerseys']),
 '<h3>Continuous demand</h3>'+bullets(['A range of possible quantities','Example: a normal approximation']))+
 math(String.raw`\(F(q)=\Pr(D\le q)\)`)+takeaway('The cumulative distribution function (CDF) gives the probability that q units cover all demand.'),
 {}),
 slide('underage-overage','Step 2: underage and overage costs',2,'Foundations',
 columns('<h3>One unit too few</h3><p>Lose the margin that unit could have earned.</p>'+math(String.raw`\(C_u=r-c\)`)+ '<p>Jerseys: $90 − $54 = <strong>$36</strong>.</p>',
 '<h3>One unit too many</h3><p>Pay for a unit but recover only its salvage value.</p>'+math(String.raw`\(C_o=c-s\)`)+ '<p>Jerseys: $54 − $30 = <strong>$24</strong>.</p>')+
 takeaway('Underage and overage are marginal losses relative to having the right inventory.'),
 {}),
 slide('critical-ratio','Step 3: the critical ratio',2,'Foundations',
 table(['The next unit…','Probability','Marginal payoff'],[['Sells',String.raw`\(1-F(Q)\)`,String.raw`\(+C_u\)`],['Remains unsold',String.raw`\(F(Q)\)`,String.raw`\(-C_o\)`]])+
 math(String.raw`\(C_u[1-F(Q^*)]=C_oF(Q^*)\)`)+math(String.raw`\(CR=\frac{C_u}{C_u+C_o},\qquad F(Q^*)=CR\)`)+
 '<p class="small">The equality applies at an interior optimum with continuous demand. We handle discrete demand next. <a href="present.html#proof-loss">Optional short proof</a></p>',
 {}),
 slide('discrete-rule','Step 4: order with discrete demand',1,'Foundations',
 '<ol><li>Compute the cumulative probabilities F(q).</li><li>Scan from small quantities to large quantities.</li><li>Choose the first quantity where F(q) ≥ CR.</li></ol>'+
 math(String.raw`\(Q^*=\inf\{q\ge0:F(q)\ge CR\}\)`)+takeaway('A jump in the CDF can put coverage above the target. Do not interpolate across the jump.'),
 {}),
 slide('normal-distribution','A normal approximation to demand',1.5,'Foundations',
 math(String.raw`\(D\sim N(\mu,\sigma^2),\qquad Z=\frac{D-\mu}{\sigma}\sim N(0,1)\)`)+normalDiagram()+
 '<p><strong>Density φ</strong> describes the curve; area gives probability. <strong>CDF Φ</strong> gives the accumulated probability to the left.</p>',
 {}),
 slide('normal-quantile','Step 4: order with normal demand',1.5,'Foundations',
 math(String.raw`\(z^*=\Phi^{-1}(CR),\qquad Q^*=\mu+\sigma z^*\)`)+
 bullets(['Find CR in Table 1 and read the corresponding z*','Add σz* to the mean to obtain the order'])+
 table(['CR','z*','Order'],[['0.50','0','μ'],['0.8413','≈ 1','≈ μ + σ'],['0.1587','≈ −1','≈ μ − σ']])+
 takeaway('Φ⁻¹ means “find the z whose cumulative probability is CR.”'),
 {}),
 slide('normal-table','How to read the normal table',1,'Foundations',
 '<p>Find CR among the <strong>probability entries</strong> of a CDF table, then read the corresponding z.</p>'+
 table(['z','Φ(z)'],[[.25,n(M.cdf(.25),4)],[.26,n(M.cdf(.26),4)]])+
 '<p>Relay’s CR is 36/(36 + 24) = 0.60. Its z is between 0.25 and 0.26. Using the inverse CDF gives z ≈ 0.25335.</p>'+
 reveal('More common normal-table values',table(['z','Φ(z)'],[-1,-.25,0,.25,.5,.84,1,1.28,1.645,1.96,2].map(z=>[z,n(M.cdf(z),4)])))+
 takeaway('Keep unrounded values for calculations; round the final answer.'),
 {}),
 slide('critical-ratio-meaning','A target percentile, not generally the mean',1,'Foundations',
 math(String.raw`\(\Phi(0)=\tfrac12,\qquad Q^*-\mu=\sigma z^*,\quad \sigma>0\)`)+
 table(['Marginal costs','CR','Normal z*','Unconstrained Normal order'],[[String.raw`\(C_u>C_o\)`,'> 0.5','> 0','Q* > μ'],[String.raw`\(C_u=C_o\)`,'= 0.5','= 0','Q* = μ'],[String.raw`\(C_u\lt C_o\)`,'< 0.5','< 0','Q* < μ']])+
 takeaway('Normal demand: median = mean. For skewed demand, they can differ')+'<p class="small">For a nonnegative order, use Q*=max(0, μ+σz*); the boundary can bind at low quantiles</p>',
 {}),
 slide('expected-performance','Step 5: calculate performance',2,'Foundations',
 '<p>E[·] denotes the probability-weighted average across demand outcomes.</p>'+
 table(['Measure','Expected quantity'],[['Unmet demand',String.raw`\(\mathbb E[\max(0,D-Q)]\)`],['Sales',String.raw`\(\mu-\mathbb E[\max(0,D-Q)]\)`],['Leftover',String.raw`\(Q-\mathbb E[\min(D,Q)]\)`]])+
 '<p class="small">Since Q = sales + leftover, collecting terms in the profit formula gives</p>'+
 math(String.raw`\(\mathbb E[\pi]=C_u\,\mathbb E[\text{sales}]-C_o\,\mathbb E[\text{leftover}]\)`)+
 reveal('See how purchase cost is included',math(String.raw`\(\pi=r\,\text{sales}+s\,\text{leftover}-c(\text{sales}+\text{leftover})\)`)+math(String.raw`\(\pi=(r-c)\,\text{sales}-(c-s)\,\text{leftover}\)`)),
 {}),
 slide('normal-loss','Expected shortage under normal demand',1.5,'Foundations',
 '<p>The standard normal loss function measures <strong>expected unmet demand</strong> in standard-deviation units.</p>'+
 math(String.raw`\(z=\frac{Q-\mu}{\sigma},\qquad L(z)=\mathbb E[\max(0,Z-z)]\)`)+
 math(String.raw`\(\mathbb E[\max(0,D-Q)]=\sigma L(z)\)`)+
 '<p>At Q = μ, z = 0 and L(0) ≈ 0.3989. Expected unmet demand is about 0.3989σ.</p>'+
 reveal('Formula and reference values',math(String.raw`\(L(z)=\phi(z)-z[1-\Phi(z)]\)`)+table(['z','L(z)'],[-1,-.5,-.25,0,.25,.5,1,1.28,1.65,1.96,2].map(z=>[z,n(M.loss(z),4)]))+ '<p>For positive z, L(−z) = L(z) + z.</p>')+
 takeaway('Φ(z) is a probability. σL(z) is a quantity.'),
 {}),
 slide('service-probability','Step 5: in-stock and stock-out probability',.5,'Foundations',
 math(String.raw`\(\Pr(\text{no shortage})=F(Q)\)`)+math(String.raw`\(\Pr(\text{shortage})=1-F(Q)\)`)+
 '<p>In-stock probability is the chance that <strong>every customer</strong> can be served during the selling period.</p>'+takeaway('A probability is not an expected number of units.'),
 {}),
 slide('averages','Can average shortage and leftover both be positive?',1,'Foundations',
 mismatchDays()+
 '<div class="mismatch-averages"><p class="leftover-label">Average leftover: <strong>9 ÷ 3 = 3</strong></p><p class="shortage-label">Average unmet: <strong>6 ÷ 3 = 2</strong></p></div>'+
 takeaway('Different days create different mismatches → both averages can be positive')+
 reveal('See the three-day table',table(['','Day 1','Day 2','Day 3','Average'],[['Demand',6,21,15,14],['Order',15,15,15,15],['Lost sales',0,6,0,2],['Leftover',9,0,0,3]])),
 {}),
 slide('recipe','A recipe we can now apply',.5,'Foundations',
 '<ol class="takeaways"><li><strong>Collect inputs:</strong> c, r, s and the demand distribution.</li><li><strong>Calculate marginal costs:</strong> Cᵤ and Cₒ.</li><li><strong>Find the critical ratio:</strong> Cᵤ/(Cᵤ + Cₒ).</li><li><strong>Find the order:</strong> the corresponding demand quantile.</li><li><strong>Evaluate performance:</strong> sales, shortage, leftover, profit.</li></ol>',
 {})
];}

function reactiveSlide(){return slide('reactive-capacity','What if we can buy more after demand arrives?',1,'HarborFresh',
 columns('<h3>Commit now</h3><p>Cheap capacity, paid for whether used or not.</p>', '<h3>Respond later</h3><p>Expensive backup, paid for only when needed.</p>')+
 math(String.raw`\(C_u=\text{backup unit cost}-\text{advance unit cost}\)`)+math(String.raw`\(C_o=\text{advance unit cost}\)`)+
 takeaway('The same trade-off chooses the advance commitment. Shortage now means backup use.'),
 {});}

function poolingSlide(){return slide('risk-pooling','Why pooling can reduce mismatch',1.5,'HarborFresh',
 '<p>Combine two independent demands, each with mean μ and standard deviation σ.</p>'+
 math(String.raw`\(\mu_{\rm pool}=2\mu,\qquad \sigma_{\rm pool}=\sqrt{\sigma^2+\sigma^2}=\sigma\sqrt2\)`)+
 table(['','Separate demand','Combined demand'],[['Mean','μ','2μ'],['Standard deviation','σ','1.414σ'],['Relative variability','σ/μ','(σ/μ)/√2']])+
 takeaway('Variances add under independence. The combined demand is less variable relative to its mean.'),
 {});}

function contractSlides(){return [
 slide('double-marginalization','Whose costs determine the order?',0,'Optional theory',
 '<p>A retailer pays wholesale price w. The whole supply chain incurs manufacturing cost cₘ. Assume r > w > cₘ > s.</p>'+
 math(String.raw`\(CR_{\rm retailer}=\frac{r-w}{r-s}<\frac{r-c_m}{r-s}=CR_{\rm chain}\)`)+
 takeaway('A higher perceived unit cost lowers the retailer’s target quantile. Its order can be too small for the whole chain.'),
 {}),
 slide('supply-chain-contracts','Contracts can change the marginal trade-off',0,'Optional theory',
 table(['Contract','What changes'],[['Buyback','A manufacturer pays b for leftovers; retailer overage cost becomes w − b.'],['Revenue sharing','A lower wholesale price is paired with a share of sales revenue.'],['Quantity discount','The price paid depends on the order quantity.']])+
 '<p>Contract parameters must be chosen to align the retailer’s incentives with the chain’s objective.</p>'+takeaway('Changing incentives can matter as much as calculating a better forecast.'),
 {})
];}
