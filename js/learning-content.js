/* Additional practice: original examples, shared by MBA and PhD pages.
   Keep tutorial case data and answer files out of this public-safe module. */
'use strict';
const POM_PRACTICE = {
 capacity: {
  title: 'Capacity and the bottleneck',
  steps: ['Choose one flow unit and one time unit first', 'For one worker, capacity = 60 / minutes per unit', 'Add parallel workers only if each can complete the same work independently', 'For a simple serial line without losses, system capacity is the smallest resource capacity'],
  example: 'Three serial steps take 4, 6 and 3 minutes per item. Their capacities are 15, 10 and 20 items/hour. With enough demand, the line produces 10 items/hour. Speeding up the 3-minute step alone does not change that.',
  trap: 'Capacity is a limit. Actual throughput can be lower because demand or upstream supply is lower.',
  check: ['Demand is 8 items/hour and line capacity is 10. What is throughput?', ['8 items/hour', '10 items/hour', '18 items/hour'], 0, 'Throughput = min(demand, capacity) = 8, assuming material is available.'],
  challenge: 'In the 4–6–3 minute line, you can halve one task time. Which task should you change, and what is the new capacity?',
  hint: 'Recompute every resource capacity after each possible change. The bottleneck can move.',
  answer: 'Halve the 6-minute task. Capacities become 15, 20 and 20/hour, so capacity rises to 15/hour. Halving either other task leaves the 10/hour bottleneck unchanged.'
 },
 flow: {
  title: 'Flow time, cycle time and WIP',
  steps: ['Flow time: how long one item spends in the system', 'Cycle time: the gap between successive completions once the line is running', 'For a deterministic empty serial line: first completion time + (n − 1) × bottleneck cycle time', 'For a stable system, Little’s Law links averages: WIP = throughput × flow time'],
  example: 'Tasks take 4, 6 and 3 minutes. The first item finishes after 13 minutes; later items finish every 6 minutes. Ten items take 13 + 9 × 6 = 67 minutes, not 130.',
  trap: 'Little’s Law needs consistent boundaries and units. Queue inventory goes with waiting time, not total time in the system.',
  check: ['A stable clinic completes 12 visits/hour; average visit time is 30 minutes. Average patients inside?', ['360', '6', '24'], 1, '12 per hour × 0.5 hours = 6 patients.'],
  challenge: 'Can throughput remain constant while average flow time doubles? What must happen to average WIP?',
  hint: 'Apply Little’s Law to the same system before and after the change.',
  answer: 'Yes. At a fixed stable throughput, doubling flow time doubles WIP. More inventory does not necessarily mean more output.'
 },
 labor: {
  title: 'Labor utilization and cost',
  steps: ['Find sustainable throughput first', 'Resource utilization = throughput / resource capacity when every item visits it once', 'Paid labor cost per unit = total hourly wage bill / hourly output', 'Include paid idle time; distinguish a cost saving from a capacity increase'],
  example: 'Three workers each earn $20/hour. At 10 units/hour, direct labor cost is $60/10 = $6/unit. A fourth worker only helps unit cost if the output improvement is large enough.',
  trap: 'Adding a worker to a non-bottleneck can increase wages without increasing output.',
  check: ['The fourth worker raises output from 10 to 12 units/hour. Does labor cost per unit fall?', ['Yes', 'No', 'It stays at $6'], 1, '$80/12 ≈ $6.67 per unit, above the original $6.'],
  challenge: 'What output is needed after adding the fourth worker to avoid increasing labor cost per unit?',
  hint: 'Solve $80/Q ≤ $6, keeping Q in units/hour.',
  answer: 'Q ≥ 13⅓ units/hour. If output must be an integer number per hour, at least 14. A productivity gain alone does not guarantee a cost reduction.'
 },
 yields: {
  title: 'Following flows through yield losses',
  steps: ['Label each resource’s input and output separately', 'Multiply by yield when moving forward', 'Divide by yield when working backward from required output', 'Compare utilizations at a common feed rate, not capacities measured at different stages'],
  example: 'At 100 raw units/hour, an 80% yield leaves 80 units for the next stage. If its capacity is 90 input units/hour, its utilization is 80/90 = 88.9%.',
  trap: 'A capacity expressed in input units is not automatically a capacity in finished units.',
  check: ['An 80%-yield step must deliver 64 good units/hour. Required input?', ['51.2', '64', '80'], 2, '64 / 0.8 = 80 input units/hour.'],
  challenge: 'Stage A has input capacity 100/hour and 80% yield; B has input capacity 70/hour and 90% yield. Find maximum finished output and the required raw feed.',
  hint: 'Express both resource limits in finished units. Then trace backward.',
  answer: 'A can support 100 × .8 × .9 = 72 finished/hour; B supports 70 × .9 = 63. B limits output to 63. Feed A at 70/.8 = 87.5 raw units/hour.'
 },
 rework: {
  title: 'A recycling loop is extra workload',
  steps: ['Let f be fresh arrivals at the repeated resource', 'Let x be total throughput including repeat visits', 'If fraction r returns, x = f + rx, hence x = f/(1 − r)', 'Check both the repeated resource and the rework resource against their capacities'],
  example: 'With f = 40/hour and a 20% return fraction, total workload is 40/.8 = 50/hour; 10/hour are repeat visits. Fresh input and total workload are different.',
  trap: 'The return fraction applies to all visits, including repeat visits. Counting only one extra pass understates workload.',
  check: ['At r = .25, how many visits does one fresh item generate on average?', ['1.25', '1.333…', '4'], 1, '1 + r + r² + … = 1/(1 − r) = 4/3.'],
  challenge: 'The repeated station can handle 60/hour and rework can handle 8/hour. With r = .2, what fresh rate is feasible?',
  hint: 'Impose x ≤ 60 and .2x ≤ 8, then use f = .8x.',
  answer: 'Rework limits x to 40/hour, so f ≤ 32/hour. Ignoring rework capacity would incorrectly suggest 48 fresh items/hour.'
 },
 queue: {
  title: 'Set up a queue before using a formula',
  steps: ['λ is arrivals per unit time; μ is service completions per server per unit time', 'Mean service time is 1/μ, not μ', 'With s identical parallel servers, utilization ρ = λ/(sμ)', 'Standard steady-state queue formulas require ρ < 1'],
  example: 'Customers arrive at 8/hour. One server takes 6 minutes/customer, so μ = 10/hour and ρ = .8. Two such servers give ρ = .4 per server.',
  trap: 'A finite waiting-time answer when ρ ≥ 1 is not valid for the usual unlimited-buffer steady-state models.',
  check: ['One server takes 5 minutes/customer; arrivals are 15/hour. Is the steady-state model stable?', ['Yes, ρ = .8', 'No, ρ = 1.25', 'Yes, because 5 < 15'], 1, 'μ = 12/hour and ρ = 15/12 = 1.25. Demand exceeds service capacity.'],
  challenge: 'With 15 arrivals/hour and 5-minute service, what is the smallest number of servers giving ρ ≤ .75? Is that enough to guarantee a waiting-time target?',
  hint: 'Solve 15/(12s) ≤ .75. Utilization is only one input to waiting time.',
  answer: 's ≥ 1.667, so use at least 2. It does not by itself guarantee a waiting-time target: variability, queue discipline and the service model still matter.'
 },
 waiting: {
  title: 'Why waiting grows so quickly',
  steps: ['Separate waiting in the queue Wq from total time W = Wq + mean service time', 'For M/M/1, Wq = ρ/(1 − ρ) × mean service time', 'For a general single server, Kingman’s approximation also multiplies by (CVa² + CVs²)/2', 'Near full utilization, even small variability creates long waits'],
  example: 'With 6-minute mean service, Poisson arrivals and independent exponential service times, ρ = .8 gives Wq = 24 minutes. At ρ = .9 it becomes 54 minutes, even though utilization rose by only .1.',
  trap: 'Kingman is an approximation. Do not apply a single-server formula to a pooled multi-server system.',
  check: ['In M/M/1 with ρ = .8 and 6-minute service, total time is…', ['24 minutes', '30 minutes', '6 minutes'], 1, 'Total time = 24 waiting + 6 in service = 30 minutes.'],
  challenge: 'For M/M/1 with 6-minute service, derive the utilization limit needed for Wq ≤ 12 minutes.',
  hint: 'Solve 6ρ/(1 − ρ) ≤ 12 for 0 ≤ ρ < 1.',
  answer: '6ρ ≤ 12 − 12ρ, so ρ ≤ 2/3. With μ = 10/hour, the arrival rate must be at most 20/3 ≈ 6.67/hour.',
  explorer: 'queue'
 },
 queuepool: {
  title: 'Pooling servers versus speeding one up',
  steps: ['Pooling uses one queue feeding several servers', 'A faster single server and several parallel servers can have the same total capacity', 'They do not have the same service-time distribution or waiting time', 'Use a multi-server model for pooling; check that servers can serve the same customers'],
  example: 'Two separate lines can leave one worker idle while someone waits in the other. A pooled line reduces this mismatch when either worker can handle any customer.',
  trap: 'Cross-training without allowing customers or tasks to move may not deliver pooling’s waiting-time benefit.',
  check: ['Two 6-minute servers are equivalent to one 3-minute server for all waiting-time calculations.', ['True', 'False', 'Only at ρ = .5'], 1, 'Equal aggregate capacity does not make the queueing systems equivalent.'],
  challenge: 'Name a real condition under which pooling could worsen the customer experience even if measured waiting decreases.',
  hint: 'Think about specialization, switching costs, travel and service quality.',
  answer: 'For example, pooling specialist appointments may shorten the queue but increase service time or mismatches. Compare total time and service quality, and state which assumptions of identical interchangeable servers fail.'
 },
 newsvendor: {
  title: 'One decision before uncertainty resolves',
  steps: ['Choose Q before observing demand D', 'Sales = min(Q, D)', 'Leftover = max(0, Q − D); shortage = max(0, D − Q)', 'Compare expected performance across possible demand outcomes, not just one outcome'],
  example: 'Order 10 lunches. If demand is 7, sell 7 and have 3 left. If demand is 14, sell 10 and lose 4 sales. In one outcome, leftover and shortage cannot both be positive.',
  trap: 'An optimal order can have a bad realized outcome. Evaluate the policy across outcomes rather than judging it from one day.',
  check: ['Q = 12, D = 9. Sales, leftover, shortage?', ['9, 3, 0', '12, 0, 3', '9, 0, 3'], 0, 'Sell min(12,9) = 9; leftover is 3 and shortage is 0.'],
  challenge: 'Demand is 0 or 20 with equal probability and Q = 10. Can expected leftover and expected shortage both be positive?',
  hint: 'Compute each measure in each outcome before averaging.',
  answer: 'Yes: expected leftover = .5 × 10 = 5 and expected shortage = .5 × 10 = 5. They occur in different outcomes. This does not imply both occur on the same day.'
 },
 marginal: {
  title: 'Build the critical ratio from the margin',
  steps: ['For integer demand and orders, compare Q and Q + 1; for continuous quantities, consider a small increase', 'If the extra unit is needed, underage cost Cu is the gain from having it', 'If it is not needed, overage cost Co is the loss from having it', 'Compare Cu[1 − F(Q)] with CoF(Q): the target quantile is Cu/(Cu + Co); use the first CDF crossing for discrete demand'],
  example: 'Sell for $10, buy for $6, salvage for $2. Cu = $4 and Co = $4, so target the median. If purchase cost falls to $4, Cu = $6, Co = $2 and the target becomes .75.',
  trap: 'The target is a probability, not an order quantity. CR > .5 targets a higher percentile than the median, not necessarily a value above the mean. With discrete demand, the optimal quantity can stay at the median.',
  check: ['With price $10, cost $6, salvage $2, what is CR?', ['.4', '.5', '.6'], 1, '(10 − 6)/(10 − 2) = .5.'],
  challenge: 'With r > c > s, show how CR = (r − c)/(r − s) changes when purchase cost c increases, holding r and s fixed.',
  hint: 'Differentiate with respect to c, or compare two purchase costs directly.',
  answer: 'The derivative is −1/(r − s) < 0. Higher purchase cost lowers the target quantile and weakly lowers the optimal quantity for a fixed demand distribution.',
  explorer: 'quantile'
 },
 quantile: {
  title: 'From a probability to a quantity',
  steps: ['For discrete demand, accumulate probabilities from the smallest demand upward', 'With unrestricted quantities (or integer orders and integer-valued demand), choose the smallest quantity whose CDF reaches the critical ratio', 'For Normal demand, find z with Φ(z) = CR', 'Convert back to demand units: Q* = max(0, μ + σz); compare adjacent feasible integers if needed'],
  example: 'Demand 10, 20, 30 has probabilities .2, .5, .3. The CDF is .2, .7, 1. At CR = .6, choose 20. For Normal(100, 20²) demand at CR = .8413, z ≈ 1 and Q* ≈ 120.',
  trap: 'Do not insert CR itself in Q = μ + σz. A probability and a z-score have different meanings. If order quantities are restricted to packs or a fixed menu, compare expected profit at feasible candidates; do not blindly take the first CDF crossing.',
  check: ['Normal demand: μ = 100, σ = 20, CR = .5. Q*?', ['110', '100', '10'], 1, 'Φ(0) = .5, so z = 0 and Q* = 100.'],
  challenge: 'For demand 10, 20, 30 with probabilities .2, .5, .3 and CR = .7, is Q = 20 the only optimum when any integer quantity is feasible?',
  hint: 'For Q from 20 to 29, F(Q) is exactly .7, so consider the expected marginal gain.',
  answer: 'No. The expected marginal gain is zero across that gap. Every integer Q from 20 through 30 is optimal. The smallest-CDF-crossing rule returns 20, one of those optima.'
 },
 performance: {
  title: 'Expected sales, shortage and profit',
  steps: ['First fix Q; then compute each outcome’s sales, leftover and shortage', 'Weight outcomes by their probabilities', 'Expected sales + expected shortage = mean demand', 'Expected sales + expected leftover = Q; profit = r × sales + s × leftover − cQ'],
  example: 'Demand is 5 or 15, each with probability .5; Q = 10. Expected sales = 7.5, shortage = 2.5 and leftover = 2.5. With r = 10, c = 6, s = 2, expected profit = 75 + 5 − 60 = $20.',
  trap: 'Putting mean demand into the profit formula does not generally give expected profit: min and max are nonlinear.',
  check: ['For the example, profit at mean demand 10 is $40. Is expected profit also $40?', ['Yes', 'No', 'Only because Q = 10'], 1, 'No. Expected profit is $20 after averaging the two outcomes.'],
  challenge: 'For Normal demand, shortage S = σL(z). Derive profit using only Q, μ, S and r,c,s.',
  hint: 'Substitute expected sales μ − S and expected leftover Q − μ + S.',
  answer: 'E[profit] = (r − s)μ − (r − s)S − (c − s)Q. Always keep demand assumptions in mind: a Normal approximation allows negative demand, so check whether its negative tail is negligible.'
 },
 contracts: {
  title: 'A local optimum may hurt the supply chain',
  steps: ['Separate the retailer’s costs from the total supply chain’s costs', 'A wholesale price is a retailer cost but an internal transfer for the chain', 'Compare retailer-optimal and integrated quantities under the same demand model', 'A coordinating contract changes marginal incentives; participation must also be feasible'],
  example: 'Price $10, production cost $2, wholesale price $6, no salvage. The retailer’s CR is .4; the integrated chain’s CR is .8. A high wholesale price can lead to too little stock.',
  trap: 'Higher total profit does not guarantee that both firms accept a contract. Profit allocation matters too.',
  check: ['For the integrated chain, which unit cost enters CR?', ['$6 wholesale price', '$2 production cost', '$8 combined cost'], 1, 'Use the real production cost. Adding the wholesale price would count an internal transfer as a resource cost.'],
  challenge: 'In this example, what buyback price b would align the retailer’s CR with .8, if wholesale price remains $6?',
  hint: 'The retailer’s ratio becomes (10 − 6)/(10 − b).',
  answer: '4/(10 − b) = .8 gives b = $5. This aligns the quantity incentive in the simplified model, assuming returns are feasible. Check each firm’s expected profit and contract terms before calling the arrangement acceptable.'
 },
 reactive: {
  title: 'Committed supply plus an expensive backup',
  steps: ['Pay c for every unit committed before demand', 'Pay h for each shortage unit supplied later, with h > c', 'One more committed unit saves h − c when used; with zero salvage, it wastes c when unused', 'With no salvage and unlimited backup, Cu = h − c, Co = c'],
  example: 'Reserve one unit for $3 or buy it later for $5. Cu = $2, Co = $3, so CR = .4. Buying everything early is not automatically best.',
  trap: 'Backup cost h is not Cu: the extra early unit also costs c. Limited or unreliable backup changes the model.',
  check: ['Early supply costs $3 and later supply $5. Underage cost?', ['$5', '$3', '$2'], 2, 'One extra committed unit costs $3 but avoids $5 later: net saving $2.'],
  challenge: 'What happens to the optimal commitment as the backup price h rises? What additional assumption fails if backup is capped?',
  hint: 'CR = 1 − c/h. Think about a shortage larger than the backup cap.',
  answer: 'For fixed c and demand, CR rises with h, so optimal commitment weakly increases. With a cap, not all shortages can be covered at h; lost sales or another penalty must be modeled beyond the cap.'
 },
 riskpool: {
  title: 'Pooling demand: check correlation',
  explorer: 'pooling',
  steps: ['Add means to get aggregate mean demand', 'Add variances and covariances, not standard deviations', 'For two equal standard deviations σ and correlation ρ: aggregate SD = σ√(2 + 2ρ)', 'A lower SD per unit of mean demand can reduce mismatch, if capacity or stock can actually be shared'],
  example: 'Two independent demands each have mean 100 and SD 20. Aggregate mean is 200 and SD is 20√2 ≈ 28.28, not 40. At perfect positive correlation, SD is 40.',
  trap: 'Pooling is not guaranteed to reduce absolute commitment: when CR < .5, lower uncertainty raises the optimal quantity for Normal demand with fixed mean.',
  check: ['With perfect positive correlation, aggregate SD for two SD-20 demands is…', ['20', '28.28', '40'], 2, '20√(2 + 2 × 1) = 40. There is no diversification benefit from these demand shocks.'],
  challenge: 'For jointly Normal demands with equal means and equal positive SDs, the same CR, and nonbinding nonnegative-order constraints, compare pooled Q* with the sum of separate Q*s when z < 0 and correlation is less than 1.',
  hint: 'Subtract 2μ + 2zσ from 2μ + zσ√(2 + 2ρ).',
  answer: 'Difference = zσ[√(2 + 2ρ) − 2] > 0 for z < 0 and ρ < 1. Pooled optimal commitment is higher, even though pooling can reduce expected mismatch cost.'
 },
 service: {
  title: 'Two different meanings of service',
  steps: ['In-stock probability = P(D ≤ Q): how often all demand is covered', 'Fill rate = expected sales / expected demand for nonnegative demand with positive mean', 'A service constraint specifies a target; a cost optimum balances Cu and Co', 'Ask which measure the customer or manager actually needs'],
  example: 'D = 1 with probability .99 and D = 1000 with probability .01. With Q = 1, in-stock probability is 99%, but fill rate is 1/10.99 ≈ 9.1%. Rare big orders matter.',
  trap: 'There is no universal ordering of fill rate and in-stock probability.',
  check: ['“Serve all demand on 95% of days” sets a target for…', ['Fill rate', 'In-stock probability', 'Expected profit'], 1, 'It counts days on which no shortage occurs, not the fraction of demand units served.'],
  challenge: 'If the unconstrained cost-optimal CR is .6 but a minimum in-stock probability of .95 is required, what quantile should be used?',
  hint: 'The cost-minimizing quantity must also satisfy the lower bound on service.',
  answer: 'Choose the .95 quantile under the standard convex newsvendor model. More generally, use the larger of the unconstrained target and the required in-stock probability.'
 },
 capacityrisk: {
  title: 'Capacity investment is a newsvendor decision',
  steps: ['Q is capacity committed before demand', 'Let m be margin per unit sold before the capacity charge', 'If capital cost per unit of capacity is k, Cu = m − k and Co = k', 'Use consistent time horizons for operating margin and capital cost'],
  example: 'If each used unit earns $10 before capital cost and each unit built costs $6, the target ratio is (10 − 6)/10 = .4.',
  trap: 'Do not charge capital only on used capacity. The point is that unused capacity also costs money.',
  check: ['For m = $10 and k = $6, overage cost is…', ['$4', '$6', '$10'], 1, 'An unused extra unit wastes its $6 capital cost.'],
  challenge: 'What changes when k ≥ m, no salvage exists, demand is nonnegative, and there is no minimum capacity requirement?',
  hint: 'Can an additional unit ever earn more than it costs?',
  answer: 'If k > m, each extra unit has negative expected marginal profit, so build zero. If k = m, zero is optimal but may tie with quantities guaranteed to be fully used. The usual interior critical-ratio formula needs its economic assumptions checked.'
 },
 modelchoice: {
  title: 'Choose a model before calculating',
  steps: ['Identify the decision, its timing and the performance measure', 'Draw the process or demand timeline', 'List units and assumptions; only then select a formula', 'Check an extreme case to see whether the answer makes sense'],
  example: '“How many workers can handle demand?” is a capacity question. “How long will customers wait?” also needs variability and a queue model. “How many lunches to prepare before demand?” is a newsvendor question.',
  trap: 'A familiar keyword is not enough: “capacity” can mean a deterministic bottleneck or a risky investment chosen before demand.',
  check: ['A café buys fresh food before demand and cannot replenish during lunch. The first model to consider is…', ['A newsvendor model', 'Little’s Law alone', 'A multi-server queue'], 0, 'The decision trades off leftover food against shortage after an uncertain demand is realized.'],
  challenge: 'A café chooses both food stock and checkout staffing. Why is optimizing each independently potentially misleading?',
  hint: 'Could waiting affect sales? Could stockouts change the arrival stream at checkout?',
  answer: 'Waiting can cause abandonment and stockouts can divert customers, so demand served may depend on both decisions. State when independence is reasonable; otherwise model the interaction rather than forcing one formula to solve everything.'
 },
 behavior: {
  title: 'From an optimal benchmark to human decisions',
  steps: ['First state the optimal policy under explicit assumptions', 'Observe choices over repeated decisions, not just one realized profit', 'Separate demand forecasting errors from errors in the decision rule', 'To study advice, compare both aided performance and later unaided decisions'],
  example: 'A participant may order near mean demand because they misread costs, mistrust the distribution or deliberately value something besides expected profit. The same observed order does not identify the mechanism.',
  trap: 'Better performance while advice is present is not by itself evidence of learning.',
  check: ['Which outcome directly probes learning beyond access to advice?', ['Profit only while advice is visible', 'A later unaided transfer task', 'Number of advice clicks alone'], 1, 'A later unaided task measures what participants can do without the aid. Interpretation still depends on the experiment’s design.'],
  challenge: 'Design a comparison that distinguishes following a recommended quantity from learning how to compute a quantity.',
  hint: 'Vary whether advice is present at test and whether the test changes unit costs or demand.',
  answer: 'Randomize access to a recommendation versus an explanation, then include a common unaided test with changed costs or demand. Measure decisions and reasoning. Predefine learning outcomes, avoid confounding support with practice time, and discuss what the comparison cannot establish.'
 }
};

// Explicit one-based slide ranges, so a change in a case title cannot silently
// route students to an unrelated topic. Tests check this inventory against slides.
const POM_SUPPORT_RANGES = {
  1: [[4,10,'capacity'],[11,11,'flow'],[12,17,'labor'],[18,29,'yields'],[30,33,'yields'],[34,37,'rework'],[38,39,'modelchoice']],
  2: [[3,7,'queue'],[8,9,'waiting'],[10,10,'flow'],[11,14,'waiting'],[15,18,'queuepool'],[19,27,'waiting'],[28,33,'queuepool'],[34,34,'modelchoice']],
  3: [[3,5,'newsvendor'],[6,7,'marginal'],[8,11,'quantile'],[12,14,'performance'],[15,16,'newsvendor'],[17,19,'performance'],[20,21,'quantile'],[22,22,'quantile'],[23,23,'performance'],[24,24,'newsvendor'],[25,25,'marginal'],[26,26,'quantile'],[27,27,'performance'],[28,28,'quantile'],[29,29,'performance'],[30,33,'marginal'],[34,34,'performance'],[35,35,'modelchoice']],
  4: [[3,3,'marginal'],[4,5,'contracts'],[6,6,'reactive'],[7,7,'riskpool'],[8,11,'reactive'],[12,12,'riskpool'],[13,13,'service'],[14,14,'modelchoice'],[15,23,'capacityrisk']],
  5: [[2,2,'modelchoice'],[3,3,'capacity'],[4,4,'waiting'],[5,5,'marginal'],[6,6,'contracts'],[7,8,'modelchoice'],[9,11,'queuepool'],[12,13,'marginal'],[14,14,'riskpool'],[15,15,'modelchoice'],[16,17,'yields'],[18,20,'queue'],[21,21,'quantile'],[22,23,'reactive'],[24,24,'modelchoice']]
};
const POM_SESSION_PRACTICE = {
  1:['capacity','flow','labor','yields','rework'],
  2:['queue','waiting','flow','queuepool'],
  3:['newsvendor','marginal','quantile','performance'],
  4:['contracts','reactive','riskpool','service','capacityrisk'],
  5:['modelchoice','capacity','waiting','quantile','riskpool','reactive']
};
const POM_PHD_SUPPORT = {
 'newsvendor-problem':'newsvendor',notation:'newsvendor','sales-leftover-shortage':'newsvendor','profit-objective':'performance',
 'unit-economics':'marginal','underage-overage':'marginal','critical-ratio':'marginal','critical-ratio-meaning':'marginal',
 'demand-cdf':'quantile','discrete-rule':'quantile','normal-distribution':'quantile','normal-quantile':'quantile','normal-table':'quantile',
 'expected-performance':'performance','normal-loss':'performance',averages:'performance','service-probability':'service',
 'matt-costs':'marginal','matt-cdf':'quantile','matt-quantile':'quantile','matt-performance':'performance',
 'reactive-capacity':'reactive','banking-financing':'reactive','banking-costs':'reactive','banking-order':'reactive',
 'banking-performance':'performance','risk-pooling':'riskpool','banking-pooling':'riskpool','banking-service':'service',
 'double-marginalization':'contracts','supply-chain-contracts':'contracts','exercises-to-research':'behavior',
 behavior:'behavior','action-attention':'behavior','research-question':'behavior','research-frontier':'behavior',
 'matt-profit-question':'performance','matt-payoff':'performance','matt-profit':'performance','matt-normal':'quantile','matt-moments':'quantile','banking-pooling-question':'riskpool',
 'eloise-setup':'quantile','eloise-solutions':'performance','electricity-setup':'reactive','electricity-solutions':'reactive','energy-setup':'capacityrisk','energy-solutions':'capacityrisk',
 'proof-loss':'marginal','proof-optimum':'marginal','proof-discrete':'quantile'
};
