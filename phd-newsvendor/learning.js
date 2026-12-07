/* Optional explanations for students, shared by the slides and workbook. */
'use strict';
const learningHint=(label,content)=>({label,content});
const PHD_LEARNING={
 'big-picture':[
  learningHint('Where this model applies','<p>A bakery bakes before the morning rush. Relay Studio orders jerseys before race-day sales. HarborFresh reserves storage before it knows how many pallets will arrive. Each chooses a quantity before demand is known and faces different costs for excess and shortage.</p>')],
 'newsvendor-problem':[
  learningHint('Example: fresh food','<p>A sandwich shop prepares food before lunch. An unsold sandwich may have little value at closing; an unavailable sandwich costs the shop a sale. The decision is how much to prepare before observing demand, not how much demand to forecast on average.</p>'),
  learningHint('When the basic model needs extending','<p>A one-period newsvendor orders once at fixed prices. Replenishment, prices that change with sales or inventory carried into a second period can change the best order.</p><p>HarborFresh extends the basic model by allowing extra storage to be bought after demand is known.</p>')],
 'notation':[
  learningHint('Read the symbols','<p><strong>Q</strong> is the quantity you choose. <strong>D</strong> is uncertain demand. The star in Q* means optimal. E[·] averages across demand outcomes.</p><p>For Relay, Q and D count jerseys. For HarborFresh, they count refrigerated pallet slots for one peak week.</p>'),
  learningHint('Mean and variability are different inputs','<p>Two races could each draw average demand for 140 jerseys, yet one race could have much larger swings in sales. The mean describes the center; the standard deviation describes dispersion. The mean and standard deviation alone do not determine every demand percentile.</p>')],
 'unit-economics':[
  learningHint('What salvage means','<p>A jersey costs $54. Clearing it after the race recovers $30, leaving a $24 loss. A jersey sold at the race earns $90 and has no clearance revenue.</p>'),
  learningHint('Check the units','<p>Prices and marginal costs are dollars per jersey. Multiply them by the relevant quantities to get dollars of profit. Relay pays $54 for every jersey ordered, including those left over.</p>')],
 'sales-leftover-shortage':[
  learningHint('Try demand above the order','<p>Keep Q = 160 and let demand rise to 200. How many jerseys sell, remain or go unfilled?</p>'+reveal('See the answer','<p>Sales = 160, leftover = 0, unmet demand = 40.</p>')),
  learningHint('Two identities to remember',math(String.raw`\(Q=\min(D,Q)+\max(0,Q-D)\)`)+math(String.raw`\(D=\min(D,Q)+\max(0,D-Q)\)`)+'<p>Every ordered unit is either sold or left over. Every demanded unit is either served or unmet. These identities also hold after taking expectations.</p>')],
 'profit-objective':[
  learningHint('Work one demand outcome','<p>With Q = 160 and D = 120, race-day sales bring in 120 × $90 = $10,800 and clearance brings in 40 × $30 = $1,200. Relay paid 160 × $54 = $8,640. Its realized profit is <strong>$3,360</strong>.</p><p>Expected profit also accounts for the other possible outcomes, weighted by their probabilities.</p>'),
  learningHint('Good decision, bad outcome','<p>Choose Q before demand is known. The optimum gives the best expected profit, not the best outcome every day</p><p>One slow sales day does not imply a bad order</p>')],
 'demand-cdf':[
  learningHint('Build the cumulative probabilities','<p>With demand of 80, 120, 160 or 200 jerseys, add probabilities from the smallest quantity upward.</p>'+table(['q','F(q)'],[[80,'0.15'],[120,'0.15 + 0.35 = 0.50'],[160,'0.50 + 0.35 = 0.85'],[200,'1.00']])+'<p>F(120) = 0.50 means 120 jerseys cover all demand in half the races under this forecast.</p>'),
  learningHint('Probability is not a quantity','<p>A 90% chance of avoiding a stockout does not mean that 90% of units are sold or 90% of demand is served. Those are different measures. The size of a shortage matters when calculating expected unmet demand.</p>')],
 'underage-overage':[
  learningHint('How much does one missed sale cost?','<p>One more jersey for a waiting customer would earn $90 and cost $54 to buy. Missing that customer gives up the <strong>$36 margin</strong>. Ordering one too many ties up $54 and recovers $30, a loss of $24.</p>'),
  learningHint('If leftovers become more valuable','<p>Suppose clearance rises from $30 to $42. The selling margin stays at $36 and the excess cost falls to $12. The target percentile rises from 36/60 = 0.60 to 36/48 = 0.75.</p><p>Both targets lie inside the CDF jump at 160. Better clearance terms can change the target percentile while leaving the discrete order unchanged.</p>')],
 'critical-ratio':[
  learningHint('Why the marginal balance works','<p>If the expected gain from a little more inventory exceeds the expected loss, increase the order. As the order rises, that extra inventory is less likely to sell.</p>'+math(String.raw`\(C_u[1-F(Q)]-C_oF(Q)\)`)+ '<p>At an interior continuous optimum this marginal gain is zero. Solving that equation gives the critical ratio.</p>'),
  learningHint('Example: equal costs','<p>If a unit too many costs exactly as much as a unit too few, the critical ratio is 0.5. Order at the median of demand.</p><p>If a shortage is more costly, choose a higher percentile. This is an economic choice about costs, not a rule to match the average forecast.</p>')],
 'critical-ratio-meaning':[
  learningHint('Why one half?',math(String.raw`\(CR-\tfrac12=\frac{C_u-C_o}{2(C_u+C_o)}\)`)+ '<p>The sign depends on which marginal cost is larger</p>'+math(String.raw`\(\Phi(0)=\tfrac12,\quad\Phi\text{ is increasing},\quad Q^*-\mu=\sigma z^*\)`)+ '<p>For normal demand: CR above one half implies z* &gt; 0, so Q* &gt; μ. Below one half, both inequalities reverse</p>'),
  learningHint('A skewed-demand counterexample','<p>Suppose demand is 0 with probability 0.9 and 100 with probability 0.1. Average demand is 10, but the median is 0. With equal underage and overage costs, Q* = 0.</p><p>Equal costs imply a median. They imply the mean only for distributions where the two coincide.</p>')],
 'discrete-rule':[
  learningHint('Why does the CDF jump?','<p>For the jerseys, F(q) stays at 0.50 from 120 to just below 160. For example, ordering 140 covers exactly the same scenarios as ordering 120.</p><p>At 160, coverage jumps to 0.85, crossing the 0.60 target for the first time.</p>'),
  learningHint('Challenge: when can several orders tie?','<p>Suppose the clearance offer falls from $30 to $18. One too few now costs $36 and one too many costs $36, so CR = 0.50.</p><p>Each additional jersey from the 121st through the 160th has an equal chance of earning or losing $36. Every whole order from 120 to 160 now gives the same best expected profit. The first-crossing rule picks 120.</p>')],
 'normal-distribution':[
  learningHint('Density versus cumulative probability','<p>The density is the height of the bell curve. A probability is an <strong>area</strong> under that curve. The CDF accumulates that area from the left.</p><p>A continuous distribution assigns zero probability to any single exact demand value; an interval can have positive probability.</p>'),
  learningHint('Check the approximation','<p>A normal model permits negative demand. If the mean is large relative to the standard deviation, that tail may be negligible. If not, consider a nonnegative demand model.</p><p>Matching a mean and variance does not establish that demand is normal.</p>')],
 'normal-quantile':[
  learningHint('A numerical example','<p>Suppose mean demand is 100 and the standard deviation is 20. If CR = 0.8413, z* is approximately 1, so the order is approximately <strong>120</strong>.</p><p>If CR = 0.1587, z* is approximately −1, so the order is approximately <strong>80</strong>.</p>'),
  learningHint('Whole units and nonnegative orders','<p>A continuous optimum of 149.34 jerseys leaves two whole orders to check, 149 and 150. Concavity rules out more distant quantities.</p><p>If the unconstrained normal solution falls below zero, the feasible optimum is Q = 0.</p>')],
 'normal-table':[
  learningHint('Reading a negative z','<p>Use symmetry, Φ(−z) = 1 − Φ(z). For a target of 0.40, find the z for 0.60 (about 0.25335) and reverse its sign.</p>')],
 'expected-performance':[
  learningHint('Why the identities help','<p>First calculate expected shortage. Subtract it from mean demand to obtain expected sales. Subtract expected sales from the order to obtain expected leftover.</p><p>Then use sales and leftover in the profit expression. This avoids separately integrating every term.</p>'),
  learningHint('Check a simple distribution','<p>Order 100 units. Demand is 80 or 120, each with probability 0.5. Expected shortage is 10, expected sales are 90, and expected leftover is 10.</p><p>Mean demand is 100. Both identities hold: 100 − 10 = 90 and 100 − 90 = 10.</p>')],
 'normal-loss':[
  learningHint('Where the loss function comes from',math(String.raw`\(L(z)=\int_z^\infty (t-z)\phi(t)\,\mathrm dt\)`)+ '<p>For each standardized demand t above the order z, the shortage is t − z. Weight it by the density and integrate. Multiplying by σ returns to product units.</p>'+math(String.raw`\(L(z)=\phi(z)-z[1-\Phi(z)]\)`)),
  learningHint('Why average demand still leaves shortage','<p>At Q = μ, half the periods have demand above the order under a normal model. Those periods generate shortage; lower-demand periods generate leftover instead.</p><p>Expected shortage is 0.3989σ. It does not cancel against surplus from a different period.</p>')],
 'service-probability':[
  learningHint('Coverage versus fill rate','<p>Order 100. Demand is 100 or 200, each with probability 0.5. You cover all demand in 50% of periods.</p><p>Expected sales are 100 and expected demand is 150, so the ratio of expected sales to expected demand is 2/3. That aggregate fill rate differs from the 50% coverage probability.</p>')],
 'averages':[
  learningHint('Why the averages do not cancel','<p>Day 1 leaves 9 units; day 2 misses 6 units; day 3 has neither leftover nor shortage. Averaging each measure separately gives 3 leftover and 2 lost sales per day.</p><p>Netting them would erase the different economic consequences. The model charges for excess and shortage separately.</p>')],
 'recipe':[
  learningHint('Find the step you are stuck on','<p><strong>No marginal costs?</strong> Compare one unit too much with one unit too little. <strong>No order yet?</strong> Convert the critical ratio through the demand CDF. <strong>No profit yet?</strong> Calculate expected sales and leftover at the chosen order.</p><p>Costs set the target probability; the distribution sets the quantity.</p>')],
 'matt-setup':[
  learningHint('Identify the decision','<p>Relay must order its race-day jerseys before it knows demand. It gets the race price for jerseys that sell and a lower clearance price for those left over.</p><p>Which quantity would you commit to before seeing how many riders buy?</p>')],
 'matt-inputs':[
  learningHint('Before you calculate','<p>Check that the four probabilities sum to one. Keep the demand scenarios separate from the four candidate orders. An order is a choice; a demand scenario is an uncertain outcome.</p><p>Write down an initial order and the reasoning behind it, then compare it with the model’s recommendation.</p>')],
 'matt-profit-question':[
  learningHint('Hint: start with one table cell','<p>Fix one order and one demand outcome. Calculate sales as the smaller of the two, then count leftovers. Charge the purchase cost on the full order.</p><p>Only after calculating the scenario profits should you weight them by the demand probabilities.</p>')],
 'matt-payoff':[
  learningHint('Why combine three demand outcomes?','<p>If Relay orders 120 jerseys, demands of 120, 160 and 200 all sell out the same order. Their probabilities add to 0.35 + 0.35 + 0.15 = 0.85.</p><p>Only demand of 80 leaves jerseys for clearance: 120 − 80 = 40.</p>')],
 'matt-profit':[
  learningHint('Is the largest order worth it?','<p>Moving from 160 to 200 jerseys lowers expected profit from $4,200 to $3,600. Those 40 extra jerseys sell at the race only in the highest-demand scenario, which has probability 0.15.</p>')],
 'matt-costs':[
  learningHint('Hint: compare one extra jersey','<p>A jersey that finds a race-day buyer earns $36 after purchase cost. A jersey left for clearance loses $24. Use these two amounts to find the target percentile, then use the demand distribution to find the order.</p>')],
 'matt-cdf':[
  learningHint('Check the units around 160','<p>Each extra jersey from the 121st through the 160th sells at the race with probability 0.50. Its expected contribution is 0.50 × $36 − 0.50 × $24 = $6.</p><p>For the 161st through the 200th, that share falls to 0.15. The contribution is 0.15 × $36 − 0.85 × $24 = −$15 per jersey. The sign switches at 160.</p>')],
 'matt-normal':[
  learningHint('What stays fixed?','<p>Keep the selling, purchase and salvage prices. Keep the discrete distribution’s mean and variance. Replace only the distributional shape with a normal approximation.</p><p>This lets you compare how the shape assumption affects the recommended order.</p>')],
 'matt-moments':[
  learningHint('Expand the variance calculation',math(String.raw`\(0.15(80-140)^2+0.35(120-140)^2\)`)+math(String.raw`\(\quad+0.35(160-140)^2+0.15(200-140)^2=1360\)`)+ '<p>The variance is 1,360 squared jerseys. Take its square root to get a standard deviation of about 36.88 jerseys.</p>')],
 'matt-quantile':[
  learningHint('Why do the models give different orders?','<p>The discrete model has no demand outcomes between 120 and 160, so its 60th percentile is 160. The normal model spreads probability across that interval and puts its 60th percentile near 149.</p><p>Matching the mean and variance need not match the percentile that determines the decision.</p>')],
 'matt-performance':[
  learningHint('Use one consistent order','<p>The displayed normal performance uses the continuous optimum and its unrounded z. For a whole order of 149, recalculate z = (149 − 140)/√1360 before looking up expected shortage.</p><p>Check that expected sales plus expected leftover equals the order you evaluated.</p>')],
 'reactive-capacity':[
  learningHint('Example: reserved versus on-demand capacity','<p>A firm can reserve computing capacity in advance or buy extra capacity when needed. Reservations can be cheaper per unit but cost money even when unused; on-demand capacity can cover a shortfall at a premium.</p><p>This analogy assumes backup is available and reliable. A capacity limit or outage risk changes the problem.</p>'),
  learningHint('Map the marginal costs','<p>One unit too little forces you to use backup instead of the cheaper advance source, so the underage cost is the <strong>difference</strong> between their prices.</p><p>One unit too much leaves an unused advance commitment. With no refund, the overage cost is its full advance price.</p>')],
 'banking-setup':[
  learningHint('What does demand count here?','<p>D is the number of refrigerated pallet slots one hub needs for the peak week. Q is the number it reserves before shipments arrive. Any excess demand uses spot storage while that option is available.</p>')],
 'banking-financing':[
  learningHint('Which cost is unavoidable?','<p>With 800 slots reserved and 820 needed, HarborFresh pays 800 × $18 before the week and 20 × $30 = $600 for the last 20 slots. The premium over reserving those 20 in advance is 20 × ($30 − $18) = $240.</p>')],
 'banking-costs':[
  learningHint('Why is underage $12?','<p>One slot too few replaces an $18 reservation with a $30 spot purchase. The extra cost is $12. One slot too many costs the full $18 and replaces no spot purchase.</p>')],
 'banking-order':[
  learningHint('Why reserve below average demand?','<p>An unused reservation costs $18, while covering one additional pallet on the spot market adds only a $12 premium. This makes CR = 0.40. On a symmetric normal curve, the 40th percentile lies below the mean.</p><p>The hub reserves about 770 slots for average demand of 800 and buys the rest as needed.</p>')],
 'banking-performance':[
  learningHint('When do we use $30 and when do we use $12?','<p>For the reservation decision, compare a spot purchase with the $18 reservation it replaces: the difference is $12. To calculate the weekly bill, count the full $30 price of every spot purchase.</p>'),
  learningHint('Separate pallet slots from dollars','<p>At the continuous optimum the hub expects to buy about 64.60 spot slots. At $30 per slot, this costs about $1,938.06. Reserved slots cost about $13,852.77, for an expected weekly total of $15,790.83.</p>')],
 'banking-pooling-question':[
  learningHint('Hint: ask how the demands move','<p>A smaller peak at one hub can offset a larger peak at the other if both can draw from the same pool of slots. Here the two demands are independent and prices stay the same.</p><p>Would a common surge at both hubs leave the same scope for sharing?</p>')],
 'risk-pooling':[
  learningHint('What correlation changes',math(String.raw`\(\operatorname{Var}(D_1+D_2)=\sigma_1^2+\sigma_2^2+2\rho\sigma_1\sigma_2\)`)+ '<p>Each hub has σ = 120 slots. The pooled standard deviation is 120√(2 + 2ρ): about 169.71 with independent demand and 240 at perfect positive correlation.</p><p>At ρ = 1 the two identical hubs peak together. Sharing adds no diversification savings at the same prices.</p>'),
  learningHint('Example: shared stock','<p>Two stores can share a stock pool when their demand peaks occur at different times or in different places. Sharing can reduce mismatch, but transfers must be feasible and timely.</p><p>Common weather, holidays or promotions can make demands move together and limit the benefit.</p>')],
 'banking-pooling':[
  learningHint('Why does pooling raise total reservations?','<p>The 40th percentile lies below the mean. Under independence, pooling raises the mean twofold and the standard deviation only by √2. The pooled policy therefore reserves closer to the combined mean.</p><p>Shared capacity lets the hubs reserve more slots in advance, use fewer spot slots on average and lower the total bill.</p>')],
 'banking-service':[
  learningHint('Why does the service target change the order?','<p>With spot storage unavailable, the hub must cover all pallets in at least 97.5% of weeks. This time the service promise sets the percentile. The normal model gives a threshold of about 1,035.20 slots.</p><p>The smallest feasible whole reservation is 1,036. At 1,035 the coverage is still just below target.</p>')],
 'exercises-to-research':[
  learningHint('What transfers between the two cases?',table(['Race-day jerseys','Refrigerated pallet slots'],[['Order jerseys before the race','Reserve slots before shipments arrive'],['Lose $36 on a missed sale','Pay a $12 premium for spot storage'],['Lose $24 on a leftover jersey','Pay $18 for an unused slot']])+ '<p>The context changes, but both decisions balance the marginal costs of too much and too little.</p>')],
 'behavior':[
  learningHint('What pull to center means','<p>In the classic experiment with symmetric demand, participants tended to order between the expected-profit optimum and the mean. High-margin products were underordered relative to the optimum; low-margin products were overordered.</p><p>This pattern describes repeated decisions, not a diagnosis from one person’s single order.</p>'),
  learningHint('Decision quality versus realized profit','<p>A participant can make a sound order and then see unlikely demand. Evaluate the policy using its expected payoff under the known distribution.</p><p>Loss from the optimal expected payoff provides a common benchmark; one round’s realized profit also contains demand luck.</p>')],
 'action-attention':[
  learningHint('What is established, and what is open?','<p>The cited study compares action and attention signals in chess. Its evidence concerns advised moves and subsequent play.</p><p>Applying that distinction to ordering decisions is a research question. The chess findings do not establish that the same effect occurs in inventory decisions or that subsequent play measures durable learning.</p>')],
 'research-question':[
  learningHint('Make the comparison interpretable','<p>Give all groups the same demand and cost information. Send action and attention signals on the same selected rounds, and include a no-advice group.</p><p>Compare expected-profit loss from that round’s optimum, then remove advice and change the costs to test adaptation. There is no inventory carryover between these one-period decisions.</p>')],
 'research-frontier':[
  learningHint('Example: sales hide demand','<p>A shop orders 100 and sells all 100. Did demand equal 100, 120 or 200? Sales alone cannot tell you.</p><p>This is censored demand. Learning the next order from recorded sales requires accounting for the fact that stockouts hide some demand. The linked Lugosi, Markakis and Neu paper studies this research direction.</p>'),
  learningHint('Choose a research question','<p>Pick one assumption to relax: known demand, fixed prices, independent periods, fully observed demand, or perfectly implemented recommendations.</p><p>Then specify what changes in the decision, what information becomes available, and how you would evaluate the resulting policy. The readings offer examples of these different approaches.</p>')],
 'takeaways':[
  learningHint('A final self-check','<p>Why can the best jersey order differ from average demand? Why is one missing reservation worth $12 with spot storage available? What changes if the warehouse must cover all demand in 97.5% of weeks?</p><p>Revisit the marginal-cost and service slides for a worked example of each decision.</p>')],
 'proof-loss':[
  learningHint('Why the integral ends at Q','<p>Leftover inventory is positive only when demand is below the order. For each demand value d between 0 and Q, leftover is Q − d; weighting by its density and integrating gives expected leftover.</p><p>This proof assumes nonnegative demand. For an unbounded Normal approximation, the lower integration limit is −∞; the same marginal equation follows, with the Q ≥ 0 boundary still checked.</p>')],
 'proof-optimum':[
  learningHint('Why the first-order condition is enough','<p>A zero derivative alone can identify a minimum or another stationary point. Here the second derivative is nonpositive, so expected profit is concave.</p><p>The derivative starts positive and eventually becomes negative. Consequently a stationary point exists and is a global maximum, although it need not be unique.</p>')],
 'proof-discrete':[
  learningHint('Read the two inequalities','<p>Just before the optimal quantity, a small increase should not reduce profit. Just after it, a further increase should not raise profit.</p><p>At a demand atom the CDF jumps, so the two one-sided derivatives can differ. The critical ratio lies between the CDF just before and at that quantity.</p>')],
 'double-marginalization':[
  learningHint('A numerical illustration','<p>Let r = 100, wholesale price w = 60, production cost = 40 and salvage = 0. The retailer’s critical ratio is 0.40; the chain’s is 0.60.</p><p>The retailer perceives a higher cost of stock, so it chooses a weakly smaller demand quantile. With discrete demand, both ratios can sometimes select the same quantity.</p>')],
 'supply-chain-contracts':[
  learningHint('How a buyback changes the decision','<p>If the manufacturer buys leftovers back at b, the retailer’s overage cost becomes w − b. Raising the buyback payment reduces the retailer’s downside from unsold inventory.</p><p>Coordination requires suitable terms and assumptions. Merely offering a buyback or a discount does not guarantee the chain-optimal order.</p>')],
 'eloise-setup':[
  learningHint('Hint: map the bouquet prices','<p>Start with the margin from a bouquet sold at the market. Compare that with the loss on a bouquet left at the end. Accumulate the demand probabilities to find the first quantity that meets the critical ratio.</p><p>For the normal comparison, keep the discrete forecast’s mean and standard deviation.</p>')],
 'eloise-solutions':[
  learningHint('Why the two answers differ','<p>The discrete distribution selects an available CDF crossing. The normal approximation smooths demand and can put the optimal quantile between integer quantities.</p><p>Compare adjacent feasible integers under the same model rather than mixing discrete and normal performance measures.</p>')],
 'electricity-setup':[
  learningHint('Hint: exchange one unit of capacity','<p>Meridian’s total digitizing capacity is fixed. Replacing one manual page slot with one automated slot raises the reservation bill whether or not that slot gets used. If it is used, the cheaper automated processing saves money on that page.</p><p>Compare one additional automated slot under those two outcomes.</p>')],
 'electricity-solutions':[
  learningHint('Where does the overflow go?','<p>Automated scanners are used first. Manual stations take the pages above automated capacity. With uniform demand from 4,000 to 10,000, workloads below the automated capacity create zero manual work.</p><p>Check that the two expected page counts add up to 7,000, the midpoint of the demand range.</p>')],
 'energy-setup':[
  learningHint('Hint: compare daily profits','<p>For Cedar Labs, compare direct clinic contracts with a referral network. Find each contract’s critical ratio using its own margin and reservation cost. Then compare expected daily profits at each contract’s own best capacity.</p>')],
 'energy-solutions':[
  learningHint('Which referral fee would change the choice?','<p>Use each network’s expected profit at its best capacity. Their difference is the daily advantage of the better option before any additional fixed fee. A fixed daily fee of that size removes the advantage without changing the best capacity.</p>')]
};
for(const hints of Object.values(PHD_LEARNING))for(const h of hints)h.content=cleanSlideCopy(h.content);
for(const s of [...PHD_SLIDES,...PHD_EXTENSIONS])s.hints=PHD_LEARNING[s.id]||[];
function learningDetails(slideId){return (PHD_LEARNING[slideId]||[]).map(h=>reveal(h.label,h.content)).join('');}
