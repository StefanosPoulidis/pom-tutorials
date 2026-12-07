/* The two core PhD case walkthroughs. Stable slide IDs also support saved student progress. */
'use strict';

function mattSlides() {
  const section = 'Relay Studio';
  const source = {source:'matt'};
  const questions = caseById('matt').questions;
  return [
    slide('matt-setup','Relay Studio: one print run before race day',1,section,
      relayIntro + prompt('Which quantity must Relay choose before it sees demand?'),source),

    slide('matt-inputs','What can Relay sell at each price?',.5,section,
      relayPrices + relayForecast + prompt('Would you print 80, 120, 160 or 200 jerseys?'),source),

    slide('matt-profit-question','Which print run earns the most?',.5,section,
      prompt(questions[0]) + math(String.raw`\(\pi(Q,D)=90\min(D,Q)+30\max(0,Q-D)-54Q\)`),source),

    slide('matt-payoff','Work one order: 120 jerseys',1.5,section,
      '<p>Printing costs 120 × $54 = <strong>$6,480</strong> in every outcome</p>' +
      table(['Race-day demand','Probability','Total revenue'],[
        ['80','0.15','80 × $90 + 40 × $30 = $8,400'],
        ['120, 160 or 200','0.85','120 × $90 = $10,800']
      ]) + reveal('Calculate expected profit',
        math(String.raw`\(\mathbb E[\text{revenue}]=0.15(8{,}400)+0.85(10{,}800)=10{,}440\)`) +
        math(String.raw`\(\mathbb E[\pi]=10{,}440-6{,}480=\boxed{\$3{,}960}\)`)),source),

    slide('matt-profit','Compare the four print runs',1,section,
      '<p>Weight each row’s profits by the four demand probabilities</p>' +
      reveal('Compare profits by demand outcome',mattProfitTable +
        takeaway('Printing 160 jerseys earns the highest expected profit, $4,200')),source),

    slide('matt-costs','What does one more jersey gain or lose?',1,section,
      prompt(questions[1]) + reveal('Find the marginal costs and target percentile',
        math(String.raw`\(C_u=90-54=36,\qquad C_o=54-30=24\)`) +
        math(String.raw`\(CR=\frac{36}{36+24}=0.60\)`) +
        takeaway('Each extra sale gains $36. Each extra jersey cleared loses $24')),source),

    slide('matt-cdf','Where does the demand CDF first reach 60%?',1,section,
      table(['Print run Q','80','120','160','200'],[['F(Q)','0.15','0.50','0.85','1.00']]) +
      reveal('Read the order and its service probability',
        '<p><strong>160 jerseys</strong> is the first crossing. The only outcome with a shortage is demand of 200, so the order serves all riders with probability <strong>85%</strong></p>') +
      reveal('Challenge: when would 120 and 160 tie?',
        '<p>At a clearance price of $18, Cₒ = $54 − $18 = $36 = Cᵤ. The target falls to 0.50. Between 120 and 160, an extra jersey has equal chances of selling on race day and going to the outlet. Every order from 120 through 160 then earns the same expected profit</p>'),source),

    slide('matt-normal','What if Relay had only a mean and a variance?',.5,section,
      prompt(questions[2]),source),

    slide('matt-moments','Match the four outcomes’ mean and variance',1,section,
      math(String.raw`\(\mu=0.15(80)+0.35(120)+0.35(160)+0.15(200)=140\)`) +
      math(String.raw`\(\sigma^2=0.30(60^2)+0.70(20^2)=1{,}360\)`) +
      '<p>The two outer outcomes are 60 jerseys from the mean. The two inner outcomes are 20 away</p>' +
      math(String.raw`\(D\approx N(140,1{,}360),\qquad\sigma=\sqrt{1{,}360}\approx36.88\)`),source),

    slide('matt-quantile','Read the 60th percentile of the normal forecast',1,section,
      math(String.raw`\(z^*=\Phi^{-1}(0.60)\approx0.25335\)`) +
      math(String.raw`\(Q^*=140+\sqrt{1{,}360}\,z^*\approx149.34\)`) +
      reveal('Compare the adjacent whole orders', '<p>The normal model gives expected profit of $4,185.11 at 149 and $4,185.01 at 150. Choose <strong>149 jerseys</strong></p>' +
        takeaway('Matching the mean and variance still changes the order from 160 to 149')),source),

    slide('matt-performance','What changes in expected profit?',1.5,section,
      '<p>At the continuous normal optimum, Q* ≈ 149.34 jerseys</p>' +
      reveal('Calculate the expected outcomes',table(['Measure','Calculation'],[
        ['Unmet demand','σL(z*) ≈ 10.51 jerseys'],
        ['Race-day sales','140 − 10.51 ≈ 129.49 jerseys'],
        ['Jerseys sent to the outlet','149.34 − 129.49 ≈ 19.85 jerseys'],
        ['Expected profit','36 × expected sales − 24 × expected leftovers ≈ $4,185.14']
      ])) + takeaway('Each forecast values its own best order: $4,200 under the discrete model and about $4,185 under the normal approximation'),source)
  ];
}

function bankingSlides() {
  const section = 'HarborFresh';
  const source = {source:'banking'};
  const questions = caseById('banking').questions;
  return [
    reactiveSlide(),
    slide('banking-setup','HarborFresh: reserve space before the peak',1,section,
      harborIntro + prompt('What is the risk of reserving too little refrigerated space? Too much?'),source),

    slide('banking-financing','Two ways to secure refrigerated space',.5,section,
      table(['Choice','Price per slot for the week','When HarborFresh pays'],[
        ['Reserve space','$18','For every reserved slot, used or empty'],
        ['Buy spot space','$30','Only for demand above the reservation']
      ]) + '<p>Spot space can cover any shortfall in parts (a)–(c)</p>' +
      prompt('If demand is 820 and you reserve 800, what do you pay for the last 20 slots?'),source),

    slide('banking-costs','What does it cost to miss by one slot?',1,section,
      prompt(questions[0]) + reveal('Find the cost of one slot too few or too many',table(['One slot too few','One slot too many'],[
        ['Buy for $30 after foregoing an $18 reservation','Pay $18 for a slot that stays empty'],
        ['Cᵤ = $12','Cₒ = $18']
      ])) + math(String.raw`\(C(Q)=18Q+30\,\mathbb E[\max(0,D-Q)]\)`),source),

    slide('banking-order','How much space should one hub reserve?',1,section,
      math(String.raw`\(CR=\frac{30-18}{(30-18)+18}=0.40,\qquad z^*=\Phi^{-1}(0.40)\approx-0.25335\)`) +
      math(String.raw`\(Q^*=800+120z^*\approx769.60\text{ slots}\)`) +
      reveal('Choose a whole number of slots',
        '<p>769 slots cost about $15,790.85 in expectation, and 770 cost $15,790.84. Reserve <strong>770 slots</strong></p>') +
      takeaway('The cost of an empty slot exceeds the spot premium, placing the reservation below mean demand'),source),

    slide('banking-performance','What is the expected bill for the week?',1.5,section,
      prompt(questions[1]) + reveal('Calculate reservation and spot costs',table(['Component','At the continuous optimum'],[
        ['Reservation bill: $18 × Q*','$' + n(18*bank.q)],
        ['Expected spot demand: 120L(z*)',n(bank.shortage)+' slots'],
        ['Expected spot bill: $30 × expected spot demand','$' + n(30*bank.shortage)],
        ['Expected total bill','<strong>$' + n(bank.cost) + '</strong>']
      ])),source),

    slide('banking-pooling-question','Should two hubs share a reservation?',.5,section,
      prompt(questions[2]) + '<p>Before calculating, predict whether pooling raises or lowers the number of slots reserved in advance</p>',source),

    poolingSlide(),

    slide('banking-pooling','Pooling changes the bill and the reservation',1,section,
      table(['Peak week','Separate hubs','Shared reservation'],[
        ['Mean demand (slots)','1,600','1,600'],
        ['Total reserved (continuous optimum)',n(2*bank.q),n(pooled.q)],
        ['Expected spot slots',n(2*bank.shortage),n(pooled.shortage)],
        ['Expected weekly bill','$'+n(2*bank.cost),'$'+n(pooled.cost)]
      ]) + takeaway('The hubs reserve more in advance and save $'+n(2*bank.cost-pooled.cost)+' per week on average') +
      reveal('Why more advance capacity?',
        '<p>The target is below the median, so Q* lies below mean demand. Pooling reduces the combined safety adjustment in absolute size and brings the reservation closer to 1,600. The reduction in spot purchases more than pays for those extra reservations</p>'),source),

    slide('banking-service','How much space if spot supply closes?',1,section,
      prompt(questions[3]) + reveal('Find the minimum reservation',
        math(String.raw`\(\Pr(D\le Q)\ge0.975\quad\Longrightarrow\quad Q\ge800+120\Phi^{-1}(0.975)\approx1{,}035.20\)`) +
        '<p>Reserve <strong>1,036 whole slots</strong>. Rounding down to 1,035 would fall just short of the service target</p>'),source)
  ];
}
