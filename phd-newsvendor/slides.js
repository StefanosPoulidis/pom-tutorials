/* Original public teaching material, adapted from the concepts in MBA Sessions
 * 3–4. No MBA case text, PDFs, exam questions, figures, or solutions are loaded. */
const PHD_SOURCES = {
  sc: '<a href="https://doi.org/10.1287/mnsc.46.3.404.12070" target="_blank" rel="noopener">Schweitzer and Cachon (2000)</a>',
  chess: '<a href="https://knowledge.insead.edu/operations/should-ai-nudge-you-or-tell-you-what-do" target="_blank" rel="noopener">Poulidis, Ge, Bastani and Bastani · INSEAD Knowledge</a>'
};
const PHD_SLIDES = [
  {
    id:'opening', type:'title', section:'Opening', minutes:1,
    title:'The Newsvendor Model and Human Decision-Making',
    subtitle:'Stefanos Poulidis · NUS ISEM campus visit',
    content:`<p class="eyebrow">PhD teaching seminar</p><p class="lede">How much should a manager commit before demand is known?<br>How can we help a person make that decision?</p><div class="route"><span>Make a decision</span><span>Derive a benchmark</span><span>Study human behavior</span></div><p class="small">50 minutes of teaching · 10 minutes of discussion<br>Optional appendix for the subsequent 30-minute Q&A</p>`,
    notes:'Set the contract. By the end, students should derive the optimal order, evaluate its expected performance, and distinguish a behavioral regularity from evidence about its mechanism. Use G or the slide counter to navigate. Enable the appendix only for the later Q&A.'
  },
  {
    id:'order', type:'concept', section:'Make a decision', minutes:3,
    title:'You have one chance to order',
    content:`<div class="two-col"><div><p>You sell lunch boxes at a one-day campus event.</p><div class="metrics"><div class="metric"><strong>$12</strong><span>Selling price p</span></div><div class="metric"><strong>$5</strong><span>Unit cost c</span></div><div class="metric"><strong>$1</strong><span>Salvage value v</span></div></div><p>Demand is equally likely to be <strong>20, 40, 60, 80, or 100</strong> boxes. Unsatisfied demand is lost.</p></div><div class="panel"><h3>Choose before seeing demand</h3><p>How many boxes will you order?</p><form id="order-form" class="decision-form"><label for="order-q">Order quantity Q<input id="order-q" type="number" min="0" max="140" step="1" value="60" required></label><button class="action" type="submit" id="commit-order">Commit order</button></form><div id="order-result" class="result" role="status"></div><p class="small">One illustrative random draw in your browser. No response is sent or collected.</p></div></div><p class="takeaway">Take 30 seconds individually, then explain your choice to a neighbor.</p>`,
    notes:'Pause before the calculation. Ask for several quantities and reasons, without labeling any choice wrong. Enter one audience choice. Commit generates one demand draw, held fixed when returning to this slide. The input permits 0–140 whole boxes; the economic optimum lies within this range.'
  },
  {
    id:'debrief', type:'concept', section:'Make a decision', minutes:3,
    title:'A good outcome and a good decision differ',
    content:`<p class="lede">One realization cannot tell us whether an ordering policy is good.</p><div id="decision-recap" class="panel"></div><p>We can compare policies using their profit <strong>averaged over every possible demand</strong>.</p><button type="button" id="reveal-benchmark" class="action">Reveal the expected-profit comparison</button><div id="benchmark-result" class="result" role="status"></div><p class="takeaway">Evaluate the choice using information available when it was made.</p>`,
    notes:'First ask whether the observed profit is evidence of skill. Reveal the comparison only after discussing uncertainty. The mean-demand order earns $288 in expectation; Q=80 earns $296. A small expected-profit difference can coexist with a visible quantity difference. These are teaching calculations, not participant data.'
  },
  {
    id:'assumptions', type:'concept', section:'Build the model', minutes:2,
    title:'What makes this a newsvendor problem?',
    content:`<div class="timeline"><span><strong>1. Commit Q</strong><br>Pay c per unit</span><span><strong>2. Observe D</strong><br>Demand becomes known</span><span><strong>3. Sell and salvage</strong><br>Sales at p; leftovers at v</span></div><ul><li>A single selling period and a known demand distribution.</li><li>One order before demand; no replenishment in the base model.</li><li>Fixed prices with p &gt; c &gt; v, no fixed ordering cost or capacity constraint.</li><li>Lost sales and a risk-neutral manager maximizing expected profit.</li></ul><p class="small">Q ≥ 0. The lunch-box activity uses integer units; the continuous model treats quantity as divisible.</p>`,
    notes:'Ask which assumption breaks for a hospital, a fashion retailer, or cloud capacity. Known distribution separates decision quality from forecasting. Fixed prices remove demand response to price. Risk neutrality is a benchmark to examine, not a claim about all managers.'
  },
  {
    id:'payoffs', type:'formula', section:'Build the model', minutes:3,
    title:'The cost of being one unit wrong',
    content:String.raw`<div class="formula-box">\[\pi(Q,D)=p\min(Q,D)+v(Q-D)^+-cQ\]</div><p class="small">Here x<sup>+</sup> = max(x, 0). All payoffs are dollars per selling period.</p><div class="two-col"><div class="panel"><h3>Underage cost</h3><p>An additional box would have sold.</p><p>\(C_u=p-c=12-5=7\)</p></div><div class="panel"><h3>Overage cost</h3><p>An additional box remains unsold.</p><p>\(C_o=c-v=5-1=4\)</p></div></div><p class="takeaway">The order should balance the two marginal consequences.</p>`,
    notes:'Construct costs from counterfactual payoffs. Underage loses the contribution margin, not the selling price. Overage is net of salvage. Ask students to derive each expression before revealing the numerical substitution.'
  },
  {
    id:'marginal', type:'formula', section:'Derive the benchmark', minutes:3,
    title:'Should we add one more box?',
    content:String.raw`<p>For integer demand, compare ordering Q+1 with ordering Q.</p><div class="two-col"><div class="panel"><h3>If D ≥ Q+1</h3><p>The extra unit sells.<br>Gain = C<sub>u</sub>, probability = 1−F(Q).</p></div><div class="panel"><h3>If D ≤ Q</h3><p>The extra unit is salvaged.<br>Loss = C<sub>o</sub>, probability = F(Q).</p></div></div><div class="formula-box">\[\mathbb E[\pi(Q+1,D)-\pi(Q,D)] = C_u[1-F(Q)]-C_oF(Q)\]</div><p>Stop adding units when this expected gain first becomes nonpositive.</p>`,
    notes:'Define F(Q)=P(D≤Q). In an integer model there is no event between Q and Q+1. Rearrange the inequality aloud. At exact equality, adjacent orders can tie; the smallest crossing is one optimal choice. The lunch-box support has gaps, but the same marginal formula applies at each integer quantity.'
  },
  {
    id:'critical-ratio', type:'formula', section:'Derive the benchmark', minutes:3,
    title:'The critical ratio selects a quantile',
    content:String.raw`<p>For continuous demand with CDF F and density f,</p><div class="formula-box">\[\frac{d\,\mathbb E[\pi(Q,D)]}{dQ}=C_u[1-F(Q)]-C_oF(Q)\]\[F(Q^*)=\frac{C_u}{C_u+C_o}=\frac{p-c}{p-v}\]</div><p>The derivative decreases with Q because \(\pi''_{\mathrm{expected}}(Q)=-(C_u+C_o)f(Q)\leq0\).</p><p class="takeaway">A larger underage cost raises the target quantile. A larger overage cost lowers it.</p><p class="small">Use the generalized inverse F<sup>−1</sup>(CR), with the nonnegative quantity constraint. The interior equality applies when the quantile is feasible.</p>`,
    notes:'Link the continuous derivative to the previous extra-unit comparison. Concavity makes the first-order condition sufficient. Strictly positive density at the crossing gives a unique interior optimum; concavity alone does not. A quantile is not generally the mean.'
  },
  {
    id:'discrete', type:'table', section:'Use the benchmark', minutes:3,
    title:'Discrete demand crosses the threshold',
    content:String.raw`<p>Our critical ratio is \(7/(7+4)=0.6364\). Choose the smallest Q with F(Q) ≥ CR.</p><table class="compact-table"><thead><tr><th scope="col">Q (boxes)</th><th scope="col">P(D=Q)</th><th scope="col">F(Q)</th><th scope="col">Expected profit</th></tr></thead><tbody><tr><td>20</td><td>0.20</td><td>0.20</td><td>$140</td></tr><tr><td>40</td><td>0.20</td><td>0.40</td><td>$236</td></tr><tr><td>60</td><td>0.20</td><td>0.60</td><td>$288</td></tr><tr class="highlight"><td><strong>80</strong></td><td>0.20</td><td><strong>0.80</strong></td><td><strong>$296</strong></td></tr><tr><td>100</td><td>0.20</td><td>1.00</td><td>$260</td></tr></tbody></table><p class="takeaway">F(60) is below the target. F(80) is the first crossing, so Q* = 80.</p><p class="small">The target is 0.6364; the achieved no-stockout probability here is 0.80.</p>`,
    notes:'Let a student identify the row. We do not interpolate a nonexistent probability mass to claim a 63.64% achieved service level. This rule concerns unconstrained unit ordering; pack-size or capacity constraints require comparing feasible quantities. Exact equality at a CDF step may yield multiple optima.'
  },
  {
    id:'normal', type:'formula', section:'Use the benchmark', minutes:3,
    title:'Normal demand turns a quantile into an order',
    content:String.raw`<p>Baseline example · a larger event has \(D\sim N(100,20^2)\), retaining p=12, c=5, v=1.</p><div class="formula-box">\[Q^*=\mu+\sigma\Phi^{-1}(CR)\approx100+20(0.349)=106.98\]</div><div class="two-col"><div><label for="normal-sigma">Demand standard deviation σ <output id="sigma-label">20</output><input id="normal-sigma" type="range" min="8" max="35" value="20" step="1"></label><label for="normal-price">Selling price p ($)<input id="normal-price" type="number" min="6" max="20" value="12" step="1"></label><p class="small">μ=100, c=5, v=1 remain fixed. Explore one change at a time.</p></div><div id="normal-output" class="panel" aria-live="polite"></div></div><p class="small">Φ is the standard normal CDF. We use an untruncated normal approximation; at σ=20, P(D&lt;0)≈0.00000029.</p>`,
    notes:'Ask for a prediction before moving σ or price. For CR above one-half, more uncertainty raises Q; below one-half it lowers Q. Distinguish this illustrative normal distribution from the discrete demand in the opening activity. For indivisible boxes, compare the two neighboring integers (107 wins here). At large σ, inspect the normal approximation’s negative tail.'
  },
  {
    id:'performance', type:'formula', section:'Evaluate performance', minutes:3,
    title:'An optimal order can still leave shortages',
    content:String.raw`<p>For Q=107, μ=100 and σ=20, let z=(Q−μ)/σ=0.35.</p><div class="formula-box">\[L(z)=\phi(z)-z[1-\Phi(z)]\qquad \mathbb E[(D-Q)^+]=\sigma L(z)\]</div><div class="metrics"><div class="metric"><strong>4.96</strong><span>Expected lost sales</span></div><div class="metric"><strong>95.04</strong><span>Expected sales</span></div><div class="metric"><strong>11.96</strong><span>Expected leftovers</span></div><div class="metric"><strong>$617.41</strong><span>Expected profit</span></div></div><p>Expected sales = μ − expected lost sales.<br>Expected leftovers = Q − expected sales.</p><p class="takeaway">No-stockout probability ≈ 63.68%. Expected fraction of demand filled ≈ 95.04%. These answer different questions.</p>`,
    hints:[{label:'Profit calculation',icon:'=',content:String.raw`<p>\(\mathbb E[\pi]=p\mathbb E[\text{sales}]+v\mathbb E[\text{leftovers}]-cQ\).</p><p>Use unrounded moments before rounding the final dollar result. φ is the standard normal density. Fill rate here is E[sales]/E[demand], not the expectation of a daily ratio.</p>`}],
    notes:'Ask what 63.68% describes. It is the probability demand does not exceed inventory, not the percentage of demand filled. Expected lost sales and expected leftovers can both be positive because they occur in different demand states. Values use the rounded implementable order 107, rather than the continuous optimum.'
  },
  {
    id:'reactive', type:'formula', section:'Change the decision', minutes:3,
    title:'Reactive capacity changes the cost of underage',
    content:String.raw`<p>An instant backup supplier can fulfill every shortfall at c<sub>r</sub>=$8 per box, after demand is known.</p><div class="two-col"><div class="panel"><h3>Base order</h3><p>Underage means a lost sale.<br>C<sub>u</sub>=12−5=7, C<sub>o</sub>=5−1=4.</p><p>CR=7/11; Q*≈106.98.</p></div><div class="panel"><h3>Order with recourse</h3><p>Underage means paying a premium.<br>C<sub>u</sub>=8−5=3, C<sub>o</sub>=5−1=4.</p><p>CR=3/7; Q*≈96.40.</p></div></div><p class="takeaway">Commit less in advance because the expensive backup covers the upper tail.</p><p class="small">Assume p &gt; c<sub>r</sub> &gt; c &gt; v, unlimited reliable backup, and delivery before customers leave. Expected profit at the new continuous optimum is about $645.05, before any backup reservation fee.</p>`,
    notes:'Have students name the new counterfactual cost. The expected shortfall is now backup volume rather than unfilled demand. The profit comparison is about $27.63 per event under the normal approximation. A fixed fee must be subtracted; a finite cap changes the marginal analysis. Use appendix A2 for the capped case.'
  },
  {
    id:'behavior', type:'concept', section:'Study human behavior', minutes:4,
    title:'People often order toward mean demand',
    content:`<p class="source">${PHD_SOURCES.sc} · <em>Management Science</em> 46(3), 404–420</p><p>With a known demand distribution, average experimental orders were too close to the mean.</p><div class="two-col"><div class="panel"><h3>High-margin product</h3><p>Optimal order above the mean.</p><p><strong>Average orders below the optimum.</strong></p></div><div class="panel"><h3>Low-margin product</h3><p>Optimal order below the mean.</p><p><strong>Average orders above the optimum.</strong></p></div></div><p class="takeaway">The direction of the deviation reverses when the economics reverse.</p><p class="small">This “pull-to-center” pattern concerns average behavior, not every individual. Our lunch-box activity is an illustration, not a replication of the experiment.</p>`,
    notes:'Contrast a profit-maximizing benchmark with a behavioral regularity. The original experiment used discrete uniform demand 1–300, price 12, salvage zero, and costs 3 or 9 (critical fractiles .75 or .25). Do not present our 7/11 example as their experimental design. Ask what a pure tendency to order too little would predict in the low-margin condition.'
  },
  {
    id:'mechanisms', type:'concept', section:'Study human behavior', minutes:3,
    title:'A regularity can have several explanations',
    content:`<div class="two-col"><div class="panel"><h3>Anchor on mean demand</h3><p>Start at the mean and adjust too little for the cost asymmetry.</p><p>Prediction to test<br>Changing the salient starting point shifts orders.</p></div><div class="panel"><h3>Dislike ex-post inventory errors</h3><p>Value matching supply to realized demand, beyond monetary profit.</p><p>Prediction to test<br>Changing the salience of leftovers and stockouts shifts choices.</p></div></div><p class="source">Both are compatible with evidence in ${PHD_SOURCES.sc}; the pull-to-center pattern alone does not uniquely identify a mechanism.</p><p class="takeaway">Repeated choices with feedback do not automatically eliminate the pattern.</p>`,
    notes:'The paper considered and rejected several alternatives in its design, including specified risk-aversion, risk-seeking, loss-aversion, waste-aversion, stockout-aversion, and underweighting-opportunity-cost accounts. Do not generalize these tests to every possible preference model. Participants with prior coursework also showed deviations, but this does not establish that training cannot help.'
  },
  {
    id:'support', type:'concept', section:'Design decision support', minutes:3,
    title:'What should the decision aid tell the manager?',
    content:`<div class="two-col"><div class="panel"><h3>Prescribe an action</h3><p>“Order 80 boxes.”</p><p>Reduces the calculation needed to implement a benchmark.</p></div><div class="panel"><h3>Direct attention</h3><p>“Reconsider your order. An unsatisfied sale costs $7; a leftover costs $4.”</p><p>Makes a consequential trade-off salient while leaving the choice to the manager.</p></div></div><p class="takeaway">Measure assisted performance and what happens when the aid is later removed.</p><p class="small">Proposed interventions for study. Neither approach is established as superior by the calculations or classroom activity.</p>`,
    notes:'Invite a prediction. Both messages use the same payoff structure but differ in specificity. This is not automatically an information-equivalent comparison. A careful experiment must decide whether the treatment is signal format, information content, or a practical bundle. Do not infer learning from contemporaneous assisted profit.'
  },
  {
    id:'chess', type:'concept', section:'Connect to research', minutes:4,
    title:'From ordering decisions to action and attention signals',
    content:`<p>In our chess research, a player makes a move with or without a signal from an AI system.</p><div class="two-col"><div class="panel"><h3>Action signal</h3><p>Reveals the best move.</p><p>The player can implement the suggested action.</p></div><div class="panel"><h3>Attention signal</h3><p>Flags that a clear best move exists, without revealing the move.</p><p>The player must search for that action.</p></div></div><p class="takeaway">A signal can change the current decision and the reasoning the person must do.</p><p class="source">Research connection · ${PHD_SOURCES.chess}</p><p class="small">Testing analogous support in inventory decisions is a proposed extension. The chess evidence does not establish effects on newsvendor choices.</p>`,
    notes:'Use the actual study definitions. The published INSEAD account describes four coauthors (Stefanos Poulidis, Haosen Ge, Hamsa Bastani, and Osbert Bastani). Keep immediate assistance distinct from later decisions. Do not transfer chess effect sizes, task difficulty, or causal conclusions to inventory. Ask what finding would distinguish copying an answer from understanding a trade-off.'
  },
  {
    id:'research-design', type:'concept', section:'Connect to research', minutes:3,
    title:'Turn the connection into a testable experiment',
    content:`<ol><li><strong>Randomize decision support</strong><br>No aid, an ordering recommendation, or a prompt to examine marginal costs.</li><li><strong>Keep the decision environment comparable</strong><br>Same demand distribution, payoff schedule, practice, and feedback protocol.</li><li><strong>Remove support in a later block</strong><br>Use new payoff schedules to test whether decisions transfer.</li></ol><p class="takeaway">Primary outcome proposal · expected-profit loss relative to the appropriate benchmark.</p><p class="small">Also measure order deviations, decision time, and comprehension. Pre-specify hypotheses and distinguish later performance from a direct measure of learning.</p>`,
    notes:'This is a research proposal, not a report of a completed experiment. Randomize at participant level to reduce contamination. Match task draws across arms or evaluate expected profit analytically. Register the primary outcome, inferential unit, treatment bundle, carryover strategy, and assistance-removal test. A separate no-aid group is needed to interpret changes across time.'
  },
  {
    id:'takeaways', type:'concept', section:'Close the core seminar', minutes:3,
    title:'Three ideas to carry forward',
    content:`<div class="panel"><p><strong>The model</strong><br>Balance marginal underage and overage costs to select a demand quantile.</p><p><strong>The behavior</strong><br>Choices can systematically depart from that benchmark. A pattern does not by itself identify its mechanism.</p><p><strong>The design question</strong><br>Decide what help to provide and when to evaluate its effects.</p></div><p class="lede">An optimal policy is a starting point for understanding human decisions and designing useful support.</p><p class="small">Next · 10 minutes of discussion. The optional appendix supports the subsequent 30-minute Q&A.</p>`,
    notes:'Use retrieval practice. Ask one student for the ratio, one for the pull-to-center comparison, and one for the distinction between action and attention. Revisit the opening choice without judging individuals. Advance to the discussion screen at minute 50.'
  },
  {
    id:'discussion', type:'concept', section:'Discussion', minutes:10, group:'discussion',
    title:'Discussion',
    content:`<p class="eyebrow">10 minutes · after the 50-minute core</p><ol><li>Which assumption would you relax first in an application you care about?</li><li>What experiment would separate a mean-demand anchor from a preference for avoiding inventory errors?</li><li>When would you prescribe a quantity, and when would you direct a manager’s attention?</li></ol><p class="takeaway">Choose one question and propose a prediction that could be wrong.</p><p class="small">For the subsequent 30-minute Q&A, enable the appendix below and select a topic with the slide navigator.</p>`,
    notes:'Allocate roughly three minutes per question and one minute to synthesize. Invite PhD students to suggest a design before offering one. The discussion screen is not one of the 17 core slides. Enable the appendix for the separate subsequent Q&A.'
  },
  {
    id:'appendix-loss', type:'formula', section:'Q&A A1 · Loss formulation', minutes:5, group:'qa',
    title:'A1 · Why minimizing mismatch costs works',
    content:String.raw`<p>Relative to matching every realized unit of demand exactly,</p><div class="formula-box">\[\pi(Q,D)=(p-c)D-C_u(D-Q)^+-C_o(Q-D)^+\]</div><p>The first term does not depend on Q.</p><div class="formula-box">\[\min_{Q\geq0}\; C_u\,\mathbb E[(D-Q)^+]+C_o\,\mathbb E[(Q-D)^+]\]</div><p>For a distribution with atoms, the optimum satisfies</p><div class="formula-box">\[F(Q^{*-})\leq CR\leq F(Q^*)\]</div><p class="small">Flat portions or exact threshold equality can produce several optimal quantities.</p>`,
    notes:'Take expectations of the identity and differentiate or use subgradients. For integer decisions, use neighboring expected profits. Explain why mean absolute error implicitly changes the objective when Cu and Co differ.'
  },
  {
    id:'appendix-cap', type:'formula', section:'Q&A A2 · Capped backup', minutes:5, group:'qa',
    title:'A2 · A backup capacity cap changes the optimum',
    content:String.raw`<p>Backup covers at most K units at cost c<sub>r</sub>. Let continuous nonnegative demand have CDF F.</p><div class="formula-box">\[\pi=p\min(D,Q+K)+v(Q-D)^+-cQ-c_r\min((D-Q)^+,K)\]</div><p>The expected marginal profit of increasing Q is</p><div class="formula-box">\[(c_r-c)[1-F(Q)]-(c-v)F(Q)\]\[{}+(p-c_r)[1-F(Q+K)]\]</div><p class="takeaway">The final term values rescuing sales beyond the backup cap. A single constant critical ratio generally no longer solves the problem.</p><p class="small">K=0 recovers the base model; unlimited K recovers the premium-based underage cost.</p>`,
    notes:'Partition demand into D<Q, Q<D<Q+K, and D>Q+K. Marginal payoffs are v−c, cr−c, and p−c respectively. Differentiation at zero-probability boundaries is harmless. The derivative is nonincreasing for p>cr>c>v, so root finding or boundary comparison solves this continuous problem.'
  },
  {
    id:'appendix-forecast', type:'concept', section:'Q&A A3 · Unknown demand', minutes:4, group:'qa',
    title:'A3 · What if the distribution is estimated?',
    content:`<p>The known-distribution benchmark separates two sources of error.</p><div class="two-col"><div class="panel"><h3>Forecast error</h3><p>The estimated demand distribution differs from the one generating demand.</p></div><div class="panel"><h3>Decision error</h3><p>The order departs from the optimizer for the distribution the decision-maker has.</p></div></div><p>Estimate a relevant quantile, evaluate on held-out demand, and account for stockout censoring when observed sales hide unmet demand.</p><p class="takeaway">A forecast optimized for squared error need not deliver the quantile needed for the ordering decision.</p>`,
    notes:'Ask what data identify latent demand. If sales equal min(D,Q), naive quantiles of observed sales can be biased downward. Data-driven or robust optimization needs its own assumptions and out-of-sample evaluation. Do not claim a particular estimator is optimal without those assumptions.'
  },
  {
    id:'appendix-pooling', type:'formula', section:'Q&A A4 · Risk pooling', minutes:4, group:'qa',
    title:'A4 · Pooling depends on correlation',
    content:String.raw`<p>For two identical demands with mean μ, standard deviation σ, and correlation ρ,</p><div class="formula-box">\[\mu_{\rm pool}=2\mu,\qquad \sigma_{\rm pool}=\sigma\sqrt{2+2\rho}\]</div><p>If demands are jointly normal with identical unit economics and freely shared inventory,</p><div class="formula-box">\[Q^*_{\rm pool}=2\mu+z^*\sigma\sqrt{2+2\rho}\]</div><p>At ρ=0, standard deviation grows by √2 while mean demand doubles. At ρ=1, this variability benefit disappears.</p><p class="takeaway">Pooling can increase expected profit even when a negative z* makes pooled optimal inventory larger than the sum of separate optimal inventories.</p>`,
    notes:'This extends the Session 4 risk-pooling concept. Compare optimized expected shortage and leftover costs, not only the inventory difference. Pooling benefit assumes transport, timing, availability, and economics allow shared demand fulfillment. Correlation alone does not imply joint normality.'
  },
  {
    id:'appendix-preferences', type:'concept', section:'Q&A A5 · Preference models', minutes:4, group:'qa',
    title:'A5 · Whose objective defines a bias?',
    content:`<p>The expected-profit optimum is a monetary benchmark. A person may also value service reliability, waste reduction, or a reference-dependent payoff.</p><ul><li>State the proposed utility or organizational objective explicitly.</li><li>Derive its predicted orders in both margin conditions.</li><li>Check whether it explains more than the original observation.</li></ul><p class="source">${PHD_SOURCES.sc} test particular alternative accounts; their findings do not rule out every possible preference specification.</p><p class="takeaway">Use additional treatments and predictions to distinguish misunderstanding from a different objective.</p>`,
    notes:'Do not label every departure irrational. If the organization cares about service or disposal costs, include these payoffs in the normative model. Ask for a preference specification that could be falsified rather than an after-the-fact explanation for any choice.'
  },
  {
    id:'appendix-design', type:'concept', section:'Q&A A6 · Identification', minutes:5, group:'qa',
    title:'A6 · What would the proposed experiment identify?',
    content:`<table class="compact-table"><thead><tr><th>Comparison</th><th>Outcome</th><th>Interpretation</th></tr></thead><tbody><tr><td>Randomized aid vs no aid</td><td>Expected profit while assisted</td><td>Effect of the assigned support bundle</td></tr><tr><td>Arms after support removal</td><td>Expected profit on new problems</td><td>Effect on later unaided performance</td></tr><tr><td>Same information, different format</td><td>Orders and comprehension</td><td>Evidence about representation, if other differences are controlled</td></tr></tbody></table><p class="takeaway">Later performance, decision time, and stated reasoning provide different evidence. None alone proves a unique learning mechanism.</p><p class="small">Pre-specify the primary contrast, inference at the randomization unit, attrition handling, and tests of transfer.</p>`,
    notes:'If recommendations convey an optimal answer and attention prompts do not, call this a practical intervention-bundle comparison. A matched-information design answers a different question. Account for learning across rounds; repeated observations do not increase the number of independently randomized participants.'
  },
  {
    id:'appendix-sources', type:'concept', section:'Q&A A7 · Sources and teaching map', minutes:3, group:'qa',
    title:'A7 · Sources and teaching map',
    content:`<p>${PHD_SOURCES.sc}<br><span class="small"><em>Decision Bias in the Newsvendor Problem with a Known Demand Distribution: Experimental Evidence.</em> Management Science 46(3), 404–420. DOI 10.1287/mnsc.46.3.404.12070.</span></p><p>${PHD_SOURCES.chess}<br><span class="small"><em>Should AI Nudge You or Tell You What to Do?</em> Public research account of action and attention signals.</span></p><p class="small">Model sequence adapted from POM MBA Sessions 3–4. All lunch-box examples, calculations, diagrams, and proposed inventory interventions here are newly authored. MBA cases, handouts, and solution files are not included.</p><div class="panel small">Core slides 1–17 · 50 min<br>Discussion screen · 10 min<br>Optional A1–A7 · 30 min of suggested Q&A coverage</div>`,
    notes:'The Q&A times are a coverage budget, not a requirement to present every appendix in order. Choose topics from questions. This public route uses existing presentation software and mathematical concepts without reproducing protected MBA teaching artifacts.'
  }
];
