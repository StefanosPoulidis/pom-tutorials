/* Optional explanations for students, shared by the slides and workbook. */
'use strict';
const learningHint=(label,content)=>({label,content});
const PHD_LEARNING={
 'big-picture':[
  learningHint('Where this model applies','<p>A bakery chooses how much to bake before the morning rush. A retailer orders coats before winter demand is known. A firm reserves capacity before knowing how much it will use.</p><p>The common structure is an <strong>advance commitment</strong>, uncertain demand and different costs for being above or below demand. The “product” can be stock, cash or capacity.</p>')],
 'newsvendor-problem':[
  learningHint('Example: fresh food','<p>A sandwich shop prepares food before lunch. An unsold sandwich may have little value at closing; an unavailable sandwich costs the shop a sale. The decision is how much to prepare before observing demand, not how much demand to forecast on average.</p>'),
  learningHint('When the basic model needs extending','<p>The basic model assumes fixed prices, a known demand distribution and one commitment before demand. If you can replenish during the day, learn from censored sales, change prices or carry stock into tomorrow, those features need to enter the model.</p><p>Later, the banking case adds an expensive backup option.</p>')],
 'notation':[
  learningHint('Read the symbols','<p><strong>Q</strong> is your decision; <strong>D</strong> is uncertain. The star in Q* means optimal. The expectation symbol E averages over possible demand outcomes.</p><p>For coats, Q and D are numbers of coats. For the funding problem, they are millions of dollars. The notation stays the same; the units change.</p>'),
  learningHint('Mean and variability are different inputs','<p>Two products can each have average demand of 250 units but very different uncertainty. The mean describes the center; the standard deviation describes dispersion. Neither two moments alone nor a good average forecast determines every demand percentile.</p>')],
 'unit-economics':[
  learningHint('What salvage means','<p>Salvage is the value recovered from an unsold unit after the selling period. A coat bought for $60 and cleared for $40 loses $20. A coat sold at the normal $110 price does not also earn salvage revenue.</p>'),
  learningHint('Check the units','<p>Prices and marginal costs are dollars <strong>per coat</strong>. Multiply them by numbers of coats to obtain dollars of profit. Purchase cost applies to every coat ordered, including the ones that do not sell.</p>')],
 'sales-leftover-shortage':[
  learningHint('Try demand above the order','<p>Keep Q = 300, but let demand be 400. How many coats sell, remain, and are unavailable?</p>'+reveal('See the answer','<p>Sales = 300, leftover = 0, unmet demand = 100. The shop cannot sell coats it did not order.</p>')),
  learningHint('Two identities to remember',math(String.raw`\(Q=\min(D,Q)+\max(0,Q-D)\)`)+math(String.raw`\(D=\min(D,Q)+\max(0,D-Q)\)`)+'<p>Every ordered unit is either sold or left over. Every demanded unit is either served or unmet. These identities also hold after taking expectations.</p>')],
 'profit-objective':[
  learningHint('Work one demand outcome','<p>If Q = 300 and D = 200, revenue is $22,000 from normal sales plus $4,000 from clearance. Purchase cost is $18,000. Profit is therefore <strong>$8,000</strong>.</p><p>That is one outcome. Expected profit averages across all possible demand outcomes using their probabilities.</p>'),
  learningHint('Good decision, bad outcome','<p>Choose Q before demand is known. The optimum gives the best expected profit, not the best outcome every day</p><p>One slow sales day does not imply a bad order</p>')],
 'demand-cdf':[
  learningHint('Build the cumulative probabilities','<p>With demand 100, 200, 300, 400 and probabilities 0.10, 0.40, 0.40, 0.10:</p>'+table(['q','F(q)'],[[100,'0.10'],[200,'0.10 + 0.40 = 0.50'],[300,'0.90'],[400,'1.00']])+'<p>F(200) = 0.50 means 200 coats cover all demand in half the periods.</p>'),
  learningHint('Probability is not a quantity','<p>A 90% chance of avoiding a stockout does not mean that 90% of units are sold or 90% of demand is served. Those are different measures. The size of a shortage matters when calculating expected unmet demand.</p>')],
 'underage-overage':[
  learningHint('Why not use the full selling price?','<p>To serve one additional customer, you would earn $110 but would also have paid $60 for the coat. The missed opportunity is the <strong>$50 margin</strong>, not $110.</p><p>For an unwanted coat, you pay $60 and recover $40. The excess cost is $20, not $60.</p>'),
  learningHint('If leftovers become more valuable','<p>Suppose salvage rises from $40 to $50 while the other prices stay fixed. Underage remains $50; overage falls to $10. The critical ratio rises from 50/70 to 50/60.</p><p>A higher salvage value makes excess stock less costly and weakly increases the optimal order.</p>')],
 'critical-ratio':[
  learningHint('Why the marginal balance works','<p>If the expected gain from a little more inventory exceeds the expected loss, increase the order. As the order rises, that extra inventory is less likely to sell.</p>'+math(String.raw`\(C_u[1-F(Q)]-C_oF(Q)\)`)+ '<p>At an interior continuous optimum this marginal gain is zero. Solving that equation gives the critical ratio.</p>'),
  learningHint('Example: equal costs','<p>If a unit too many costs exactly as much as a unit too few, the critical ratio is 0.5. Order at the median of demand.</p><p>If a shortage is more costly, choose a higher percentile. This is an economic choice about costs, not a rule to match the average forecast.</p>')],
 'critical-ratio-meaning':[
  learningHint('Why one half?',math(String.raw`\(CR-\tfrac12=\frac{C_u-C_o}{2(C_u+C_o)}\)`)+ '<p>The sign depends on which marginal cost is larger</p>'+math(String.raw`\(\Phi(0)=\tfrac12,\quad\Phi\text{ is increasing},\quad Q^*-\mu=\sigma z^*\)`)+ '<p>For normal demand: CR above one half implies z* &gt; 0, so Q* &gt; μ. Below one half, both inequalities reverse</p>'),
  learningHint('A skewed-demand counterexample','<p>Suppose demand is 0 with probability 0.9 and 100 with probability 0.1. Average demand is 10, but the median is 0. With equal underage and overage costs, Q* = 0.</p><p>Equal costs imply a median. They imply the mean only for distributions where the two coincide.</p>')],
 'discrete-rule':[
  learningHint('Why not interpolate?','<p>For the coat distribution, F(q) stays at 0.50 for every quantity from 200 up to, but not including, 300. Ordering 250 does not produce 71.43% coverage; it still produces 50%.</p><p>At 300, the CDF jumps to 0.90 and first reaches the target.</p>'),
  learningHint('What if CR equals a CDF value?','<p>If CR = 0.50 for that same distribution, all real order quantities between 200 and 300 are optimal. The marginal expected payoff is zero over that interval.</p><p>The first-crossing rule selects 200, the smallest optimum. Extra restrictions, such as pack sizes, must be handled separately.</p>')],
 'normal-distribution':[
  learningHint('Density versus cumulative probability','<p>The density is the height of the bell curve. A probability is an <strong>area</strong> under that curve. The CDF accumulates that area from the left.</p><p>A continuous distribution assigns zero probability to any single exact demand value; an interval can have positive probability.</p>'),
  learningHint('Check the approximation','<p>A normal model permits negative demand. If the mean is large relative to the standard deviation, that tail may be negligible. If not, consider a nonnegative demand model.</p><p>Matching a mean and variance does not establish that demand is normal.</p>')],
 'normal-quantile':[
  learningHint('A numerical example','<p>Suppose mean demand is 100 and the standard deviation is 20. If CR = 0.8413, z* is approximately 1, so the order is approximately <strong>120</strong>.</p><p>If CR = 0.1587, z* is approximately −1, so the order is approximately <strong>80</strong>.</p>'),
  learningHint('Whole units and nonnegative orders','<p>If the continuous solution is 295.63 coats, compare expected profit at 295 and 296. Do not assume that rounding is always optimal.</p><p>If the unconstrained normal formula gives a negative quantity, the constraint Q ≥ 0 binds and the optimum is 0.</p>')],
 'normal-table':[
  learningHint('Reading a negative z','<p>Use symmetry: Φ(−z) = 1 − Φ(z). For a target of 0.375, look up the positive z associated with 0.625, then change its sign.</p><p>An inverse-CDF calculator avoids table rounding, but the interpretation is identical.</p>')],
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
  learningHint('Identify the decision','<p>Matt commits to a seasonal order before seeing Christmas demand. After Christmas, leftovers can be cleared at a lower price.</p><p>The question is how many coats to buy, not which demand outcome will occur.</p>')],
 'matt-inputs':[
  learningHint('Before you calculate','<p>Check that the four probabilities sum to one. Keep the demand scenarios separate from the four candidate orders. An order is a choice; a demand scenario is an uncertain outcome.</p><p>Write down an initial order and the reasoning behind it, then compare it with the model’s recommendation.</p>')],
 'matt-profit-question':[
  learningHint('Hint: start with one table cell','<p>Fix one order and one demand outcome. Calculate sales as the smaller of the two, then count leftovers. Charge the purchase cost on the full order.</p><p>Only after calculating the scenario profits should you weight them by the demand probabilities.</p>')],
 'matt-payoff':[
  learningHint('Why combine three demand outcomes?','<p>With Q = 200, demands of 200, 300 and 400 all sell the same 200 coats. They generate identical revenue, so their probabilities can be added: 0.40 + 0.40 + 0.10 = 0.90.</p><p>The 100-demand outcome is different because 100 coats remain for clearance.</p>')],
 'matt-profit':[
  learningHint('Why more sales are not enough','<p>Ordering 400 can increase sales, but the extra coats can also be cleared at a loss. Moving from Q = 300 to Q = 400 reduces expected profit from $10,800 to $9,500.</p><p>The objective balances the gain in high-demand periods against the loss in other periods.</p>')],
 'matt-costs':[
  learningHint('Hint: compare one extra coat','<p>A needed coat adds the $50 selling margin. An unwanted coat loses $20 after clearance. Use these two marginal amounts to form the critical ratio.</p><p>The demand distribution does not enter this cost calculation; it enters when converting the ratio into an order.</p>')],
 'matt-cdf':[
  learningHint('Check the units around 300','<p>For quantities between 200 and 300, an extra coat sells with probability 0.50. Its expected marginal gain is 50 × 0.50 − 20 × 0.50 = $15.</p><p>Between 300 and 400, it sells with probability 0.10. The marginal gain becomes 50 × 0.10 − 20 × 0.90 = −$13. That change of sign explains the optimum at 300.</p>')],
 'matt-normal':[
  learningHint('What stays fixed?','<p>Keep the selling, purchase and salvage prices. Keep the discrete distribution’s mean and variance. Replace only the distributional shape with a normal approximation.</p><p>This lets you compare how the shape assumption affects the recommended order.</p>')],
 'matt-moments':[
  learningHint('Expand the variance calculation',math(String.raw`\(0.1(100-250)^2+0.4(200-250)^2\)`)+math(String.raw`\(\quad+0.4(300-250)^2+0.1(400-250)^2=6500\)`)+ '<p>Take the square root to get σ ≈ 80.623. Using 6500 as a standard deviation would confuse variance with standard deviation.</p>')],
 'matt-quantile':[
  learningHint('Why the answer is close to 300','<p>The normal model keeps the same center and variability but smooths the four demand outcomes. Here its target quantile is 295.63, close to the discrete optimum of 300.</p><p>This closeness is a property of this example; matching two moments does not guarantee similar optimal orders.</p>')],
 'matt-performance':[
  learningHint('Use one consistent order','<p>The displayed performance values use the continuous optimum 295.63 and its unrounded z. If you order 296 whole coats, recompute z and the loss function at 296.</p><p>Mixing a rounded order with the unrounded order’s shortage calculation can break the sales and leftover identities.</p>')],
 'reactive-capacity':[
  learningHint('Example: reserved versus on-demand capacity','<p>A firm can reserve computing capacity in advance or buy extra capacity when needed. Reservations can be cheaper per unit but cost money even when unused; on-demand capacity can cover a shortfall at a premium.</p><p>This analogy assumes backup is available and reliable. A capacity limit or outage risk changes the problem.</p>'),
  learningHint('Map the marginal costs','<p>One unit too little forces you to use backup instead of the cheaper advance source, so the underage cost is the <strong>difference</strong> between their prices.</p><p>One unit too much leaves an unused advance commitment. With no refund, the overage cost is its full advance price.</p>')],
 'banking-setup':[
  learningHint('Translate inventory into cash','<p>The uncertain “demand” is investor redemptions. Q is the cash arranged in advance. A shortfall is met with overnight borrowing while that option remains available.</p><p>The numerical case is stylized. All quantities are in millions of dollars and interest costs use a common annual horizon.</p>')],
 'banking-financing':[
  learningHint('Which cost is unavoidable?','<p>You pay 25% on the full advance commitment whether it is used or not. You pay 40% only on the amount of extra borrowing required after redemptions arrive.</p><p>This difference is why the expected cost has one fixed-commitment term and one expected-shortfall term.</p>')],
 'banking-costs':[
  learningHint('Why underage is 15%, not 40%','<p>Failing to arrange one needed dollar in advance saves 25 cents of advance interest but creates 40 cents of backup interest. The net disadvantage is 15 cents.</p><p>An unnecessary advance dollar costs 25 cents without replacing any backup. Thus underage is less costly than overage in this case.</p>')],
 'banking-order':[
  learningHint('Why commit less than expected redemptions?','<p>The critical ratio is below 0.5 because the unused-funding cost exceeds the backup premium. Under symmetric normal demand, the corresponding quantile lies below the mean.</p><p>Committing $268.14M does not mean refusing remaining redemptions. The policy deliberately uses backup when necessary.</p>')],
 'banking-performance':[
  learningHint('Why use 40% here, but 15% before?','<p>The 15% underage cost compares backup with advance funding: 40% − 25%. The total-cost calculation instead charges the actual 40% rate on the backup amount.</p><p>Substituting 15% into the total-cost expression would omit part of the interest bill. Marginal comparisons and total costs answer different questions.</p>'),
  learningHint('Keep quantity and interest separate','<p>Expected overnight borrowing is about $57.83M. That is a funding quantity, not an interest expense.</p><p>Its annualized interest cost is 40% of that amount, about $23.13M. Add approximately $67.03M of advance interest to obtain the total, using unrounded values before the final rounding.</p>')],
 'banking-pooling-question':[
  learningHint('Hint: ask how the demands move','<p>Different locations do not by themselves establish independence. Ask whether the two funds tend to face large redemptions at the same time.</p><p>Pooling helps most when high demand in one fund can be offset by low demand in the other. The numerical comparison assumes independent redemptions and unchanged financing terms.</p>')],
 'risk-pooling':[
  learningHint('What correlation changes',math(String.raw`\(\operatorname{Var}(D_1+D_2)=\sigma_1^2+\sigma_2^2+2\rho\sigma_1\sigma_2\)`)+ '<p>For two identical funds with σ = 100, pooled standard deviation is 100√(2 + 2ρ). It is about 141.42 under independence and 200 under perfect positive correlation.</p><p>Positive correlation weakens diversification.</p>'),
  learningHint('Example: shared stock','<p>Two stores can share a stock pool when their demand peaks occur at different times or in different places. Sharing can reduce mismatch, but transfers must be feasible and timely.</p><p>Common weather, holidays or promotions can make demands move together and limit the benefit.</p>')],
 'banking-pooling':[
  learningHint('Why pooling increases advance funding here','<p>The critical ratio is below 0.5, so each separate fund orders below its mean. Pooling reduces variability relative to the combined mean and moves the optimal commitment closer to that mean.</p><p>It therefore uses more cheap advance funding and less expensive backup. “Pooling always lowers the total order” is not a general rule.</p>')],
 'banking-service':[
  learningHint('Why not reuse the old critical ratio?','<p>The question has changed. Instead of minimizing expected financing cost with backup, you must cover all redemptions with at least 95% probability and no overnight credit.</p><p>The 95th demand percentile now comes from the imposed service requirement, not the previous 15% and 25% marginal costs.</p>')],
 'exercises-to-research':[
  learningHint('What transfers between the two cases?',table(['Coats','Funding'],[['Buy inventory before demand','Commit cash before redemptions'],['Miss a selling margin','Pay a backup premium'],['Clear unwanted stock at a loss','Pay interest on unused cash']])+ '<p>The context changes, but both decisions balance the marginal costs of too much and too little.</p>')],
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
  learningHint('A final self-check','<p>Can you explain why Q* need not equal mean demand, why the banking underage cost is 15%, and why a 95% coverage requirement changes the order?</p><p>If one is unclear, return to the cost, funding or service-probability slides and open the corresponding explanation.</p>')],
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
  learningHint('Hint: map the pastry prices','<p>Use the selling margin for underage and purchase cost minus salvage for overage. Build the cumulative demand probabilities before selecting the order.</p><p>The normal approximation is a separate model comparison; retain the given mean and standard deviation for that part.</p>')],
 'eloise-solutions':[
  learningHint('Why the two answers differ','<p>The discrete distribution selects an available CDF crossing. The normal approximation smooths demand and can put the optimal quantile between integer quantities.</p><p>Compare adjacent feasible integers under the same model rather than mixing discrete and normal performance measures.</p>')],
 'electricity-setup':[
  learningHint('Hint: compare technologies at the margin','<p>Total capacity is fixed. One more base-load unit replaces one peak-load unit, changing both capital cost and the operating cost when used.</p><p>Identify the incremental cost if the base-load unit is unused and the savings if it is needed.</p>')],
 'electricity-solutions':[
  learningHint('Why the capacity cap matters','<p>The approximation treats demand above total installed capacity as negligible. A strictly capped model must distinguish peak-load usage from demand that no installed technology can serve.</p><p>That unmet-demand treatment is a modeling choice, not a rounding adjustment.</p>')],
 'energy-setup':[
  learningHint('Hint: solve each option separately','<p>Each technology has its own demand variability and unit economics. Calculate a critical ratio, quantity and expected profit for each option before comparing them.</p><p>A difference in profit is not attributable to variability alone when prices and costs also change.</p>')],
 'energy-solutions':[
  learningHint('Check the negative-demand tail','<p>The pipeline normal approximation puts about 15.9% probability on negative demand because its mean equals its standard deviation.</p><p>That is too large to interpret literally. A nonnegative distribution should be specified before using the model as a practical capacity recommendation.</p>')]
};
for(const hints of Object.values(PHD_LEARNING))for(const h of hints)h.content=cleanSlideCopy(h.content);
for(const s of [...PHD_SLIDES,...PHD_EXTENSIONS])s.hints=PHD_LEARNING[s.id]||[];
function learningDetails(slideId){return (PHD_LEARNING[slideId]||[]).map(h=>reveal(h.label,h.content)).join('');}
