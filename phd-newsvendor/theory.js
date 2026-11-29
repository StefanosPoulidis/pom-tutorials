/* Beginner foundations adapted from the theory in POM Sessions 3 and 4. */
'use strict';
const takeaway = text => `<p class="takeaway">${text}</p>`;
const columns = (left,right) => `<div class="concept-grid"><section>${left}</section><section>${right}</section></div>`;

function normalDiagram(){
  const width=360,left=36,right=324,top=32,bottom=172;
  const x=z=>left+(z+3.5)/7*(right-left);
  const points=(fn,scale)=>Array.from({length:141},(_,i)=>{const z=-3.5+i*.05;return `${x(z).toFixed(2)},${(bottom-fn(z)*scale).toFixed(2)}`;}).join(' ');
  const panel=(label,fn,scale,color)=>`<svg viewBox="0 0 ${width} 220" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><text x="180" y="20" text-anchor="middle">${label}</text><line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="currentColor"/><line x1="${x(0)}" y1="${top}" x2="${x(0)}" y2="${bottom}" stroke="currentColor" opacity=".3" stroke-dasharray="4 4"/><polyline points="${points(fn,scale)}" fill="none" stroke="${color}" stroke-width="3"/><text x="${x(-3)}" y="196" text-anchor="middle">−3</text><text x="${x(0)}" y="196" text-anchor="middle">0</text><text x="${x(3)}" y="196" text-anchor="middle">3</text><text x="332" y="196">z</text>${label.startsWith('CDF')?`<text x="8" y="${bottom+4}">0</text><text x="3" y="${bottom-scale*.5+4}">.5</text><text x="8" y="${bottom-scale+4}">1</text>`:''}</svg>`;
  return `<div class="normal-diagrams">${panel('Density φ(z)',M.density,330,'#006eb7')}${panel('CDF Φ(z)',M.cdf,140,'#102b52')}</div>`;
}

function foundationSlides(){return [
 slide('big-picture','What will we learn?',.5,'Foundations',
 columns('<h3>Make a decision</h3><p>Choose an order before demand is known.</p><p>Balance the costs of too much and too little.</p>',
 '<h3>Understand a decision maker</h3><p>Use the optimum as a benchmark for human choices.</p><p>Ask how information and advice change those choices.</p>')+
 takeaway('First learn the model. Then use it to ask research questions.'),{}),
 slide('newsvendor-problem','One order, uncertain demand',1,'Foundations',
 '<p>A newspaper seller buys papers before knowing how many customers will arrive. Unsold papers lose their value after the day ends.</p>'+
 '<ol class="decision-timeline"><li><strong>Before</strong><span>Choose the order</span></li><li><strong>During</strong><span>Demand arrives</span></li><li><strong>After</strong><span>Sell, salvage, or miss sales</span></li></ol>'+
 '<p class="small">One product, one period, fixed prices and a known demand distribution. No replenishment during the period.</p>'+
 takeaway('Too much leaves costly stock. Too little misses profitable sales.'),
 {}),
 slide('notation','Step 1: collect the demand inputs',1,'Foundations',
 table(['Symbol','Meaning'],[['Q','Order quantity, chosen before demand'],['D','Uncertain demand in the selling period'],['Q*','An order that maximizes expected profit'],['μ, σ','Mean and standard deviation of demand']])+
 '<p><strong>Units</strong> Q, D, μ and σ are quantities of product.</p>'+takeaway('We choose Q. We do not choose D.'),
 {}),
 slide('unit-economics','Step 1: collect the product inputs',1,'Foundations',
 table(['Symbol','Meaning','Coat example'],[['c','Purchase cost per ordered unit','$60'],['r','Revenue per unit sold','$110'],['s','Salvage value per unsold unit','$40']])+
 math(String.raw`\(r>c>s\)`)+takeaway('Pay c on every ordered unit, including units that remain unsold.'),
 {}),
 slide('sales-leftover-shortage','What happens after demand arrives?',1.5,'Foundations',
 '<p>Use Q = 300 coats and suppose D = 200 customers want one coat each.</p>'+
 table(['Outcome','Definition','This outcome'],[['Sales',String.raw`\(\min(D,Q)\)`,'200'],['Leftover',String.raw`\((Q-D)^+\)`,'100'],['Unmet demand',String.raw`\((D-Q)^+\)`,'0']])+
 '<p class="small">The positive-part notation x⁺ means max(x, 0).</p>',
 {}),
 slide('profit-objective','Which order should we choose?',1.5,'Foundations',
 math(String.raw`\(\pi(Q,D)=r\min(D,Q)+s(Q-D)^+-cQ\)`)+
 '<div class="term-key"><span>Sales revenue</span><span>Salvage revenue</span><span>Purchase cost</span></div>'+
 '<p>π(Q, D) is profit for one realized demand outcome.</p>'+math(String.raw`\(\max_{Q\ge0}\;\mathbb E[\pi(Q,D)]\)`)+
 '<p>Choose Q to maximize the <strong>probability-weighted average profit</strong>. This is the risk-neutral objective.</p>',
 {}),
 slide('demand-cdf','Describe the possible demand outcomes',1.5,'Foundations',
 columns('<h3>Discrete demand</h3><p>A list of quantities and their probabilities.</p><p>Example: 100, 200, 300 or 400 coats.</p>',
 '<h3>Continuous demand</h3><p>A distribution over a range of quantities.</p><p>Example: a normal approximation.</p>')+
 math(String.raw`\(F(q)=\Pr(D\le q)\)`)+takeaway('The cumulative distribution function (CDF) gives the probability that q units cover all demand.'),
 {}),
 slide('underage-overage','Step 2: underage and overage costs',2,'Foundations',
 columns('<h3>One unit too few</h3><p>Lose the margin that unit could have earned.</p>'+math(String.raw`\(C_u=r-c\)`)+ '<p>Coats: $110 − $60 = <strong>$50</strong>.</p>',
 '<h3>One unit too many</h3><p>Pay for a unit but recover only its salvage value.</p>'+math(String.raw`\(C_o=c-s\)`)+ '<p>Coats: $60 − $40 = <strong>$20</strong>.</p>')+
 takeaway('Underage and overage are marginal losses relative to having the right inventory.'),
 {}),
 slide('critical-ratio','Step 3: the critical ratio',2,'Foundations',
 table(['The next unit…','Probability','Marginal payoff'],[['Sells',String.raw`\(1-F(Q)\)`,String.raw`\(+C_u\)`],['Remains unsold',String.raw`\(F(Q)\)`,String.raw`\(-C_o\)`]])+
 math(String.raw`\(C_u[1-F(Q^*)]=C_oF(Q^*)\)`)+math(String.raw`\(CR=\frac{C_u}{C_u+C_o},\qquad F(Q^*)=CR\)`)+
 '<p class="small">The equality applies at an interior optimum with continuous demand. We handle discrete demand next. <a href="present.html#proof-loss">Optional short proof</a></p>',
 {}),
 slide('critical-ratio-meaning','A target percentile, not generally the mean',1,'Foundations',
 table(['Relative marginal costs','Critical ratio','Target'],[['Underage costs more','Above 0.5','A higher demand percentile'],['Costs are equal','0.5','A median'],['Overage costs more','Below 0.5','A lower demand percentile']])+
 takeaway('For symmetric normal demand, the median equals the mean. For skewed demand, they can differ.'),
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
 '<p>z* is how many standard deviations the order sits above or below the mean.</p>'+
 table(['CR','z*','Order'],[['0.50','0','μ'],['0.8413','≈ 1','≈ μ + σ'],['0.1587','≈ −1','≈ μ − σ']])+
 takeaway('Φ⁻¹ means “find the z whose cumulative probability is CR.”'),
 {}),
 slide('normal-table','How to read the normal table',1,'Foundations',
 '<p>Find CR among the <strong>probability entries</strong> of a CDF table, then read the corresponding z.</p>'+
 table(['z','Φ(z)'],[[.56,n(M.cdf(.56),4)],[.57,n(M.cdf(.57),4)]])+
 '<p>For CR = 0.7143, z is between 0.56 and 0.57. An inverse-CDF calculation gives about 0.56595.</p>'+
 reveal('More common normal-table values',table(['z','Φ(z)'],[0,.26,.40,.57,.63,.84,1,1.28,1.65,2].map(z=>[z,n(M.cdf(z),4)])))+
 takeaway('Keep unrounded values for calculations; round the final answer.'),
 {}),
 slide('expected-performance','Step 5: calculate performance',2,'Foundations',
 '<p>E[·] denotes the probability-weighted average across demand outcomes.</p>'+
 table(['Measure','Expected quantity'],[['Unmet demand',String.raw`\(\mathbb E[(D-Q)^+]\)`],['Sales',String.raw`\(\mu-\mathbb E[(D-Q)^+]\)`],['Leftover',String.raw`\(Q-\mathbb E[\min(D,Q)]\)`]])+
 '<p class="small">Since Q = sales + leftover, collecting terms in the profit formula gives</p>'+
 math(String.raw`\(\mathbb E[\pi]=C_u\,\mathbb E[\text{sales}]-C_o\,\mathbb E[\text{leftover}]\)`)+
 reveal('See how purchase cost is included',math(String.raw`\(\pi=r\,\text{sales}+s\,\text{leftover}-c(\text{sales}+\text{leftover})\)`)+math(String.raw`\(\pi=(r-c)\,\text{sales}-(c-s)\,\text{leftover}\)`)),
 {}),
 slide('normal-loss','Expected shortage under normal demand',1.5,'Foundations',
 '<p>The standard normal loss function measures <strong>expected unmet demand</strong> in standard-deviation units.</p>'+
 math(String.raw`\(z=\frac{Q-\mu}{\sigma},\qquad L(z)=\mathbb E[(Z-z)^+]\)`)+
 math(String.raw`\(\mathbb E[(D-Q)^+]=\sigma L(z)\)`)+
 '<p>At Q = μ, z = 0 and L(0) ≈ 0.3989. Expected unmet demand is about 0.3989σ.</p>'+
 reveal('Formula and reference values',math(String.raw`\(L(z)=\phi(z)-z[1-\Phi(z)]\)`)+table(['z','L(z)'],[-1,-.5,-.32,0,.26,.5,.57,.63,1,1.29,1.65,2].map(z=>[z,n(M.loss(z),4)]))+ '<p>For positive z, L(−z) = L(z) + z.</p>')+
 takeaway('Φ(z) is a probability. σL(z) is a quantity.'),
 {}),
 slide('service-probability','Step 5: in-stock and stock-out probability',.5,'Foundations',
 math(String.raw`\(\Pr(\text{no shortage})=F(Q)\)`)+math(String.raw`\(\Pr(\text{shortage})=1-F(Q)\)`)+
 '<p>In-stock probability is the chance that <strong>every customer</strong> can be served during the selling period.</p>'+takeaway('A probability is not an expected number of units.'),
 {}),
 slide('averages','Can average shortage and leftover both be positive?',1,'Foundations',
 '<p>Order 15 each day. Consider three days of demand.</p>'+
 table(['','Day 1','Day 2','Day 3','Average'],[['Demand',6,21,15,14],['Order',15,15,15,15],['Lost sales',0,6,0,2],['Leftover',9,0,0,3]])+
 takeaway('In one period, only one mismatch occurs. Across periods, each can have a positive average.'),
 {}),
 slide('recipe','A recipe we can now apply',.5,'Foundations',
 '<ol class="takeaways"><li><strong>Collect inputs:</strong> c, r, s and the demand distribution.</li><li><strong>Calculate marginal costs:</strong> Cᵤ and Cₒ.</li><li><strong>Find the critical ratio:</strong> Cᵤ/(Cᵤ + Cₒ).</li><li><strong>Find the order:</strong> the corresponding demand quantile.</li><li><strong>Evaluate performance:</strong> sales, shortage, leftover, profit.</li></ol>',
 {})
];}

function reactiveSlide(){return slide('reactive-capacity','What if we can buy more after demand arrives?',1,'Banking Crisis',
 columns('<h3>Commit now</h3><p>Cheap capacity, paid for whether used or not.</p>', '<h3>Respond later</h3><p>Expensive backup, paid for only when needed.</p>')+
 math(String.raw`\(C_u=\text{backup unit cost}-\text{advance unit cost}\)`)+math(String.raw`\(C_o=\text{advance unit cost}\)`)+
 takeaway('The same trade-off chooses the advance commitment. Shortage now means backup use.'),
 {});}

function poolingSlide(){return slide('risk-pooling','Why pooling can reduce mismatch',1.5,'Banking Crisis',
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
