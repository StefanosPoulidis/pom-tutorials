'use strict';

// The IDs also identify saved links into the seminar and its practice workbook.
function phdExtraCases() {
  const model = SeminarModel;
  const format = (x, digits = 2) => x.toLocaleString('en-US', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });
  function integerNormal(mean, sd, price, cost, salvage = 0) {
    const ratio = (price - cost) / (price - salvage);
    const optimum = model.optimalNormal(mean, sd, ratio, price, cost, salvage);
    const candidates = [Math.floor(optimum.q), Math.ceil(optimum.q)].map(q =>
      model.normal(q, mean, sd, price, cost, salvage)
    );
    const best = candidates[0].profit >= candidates[1].profit ? candidates[0] : candidates[1];
    return {ratio, optimum, best, candidates};
  }

  const demands = [24, 32, 40, 48, 56];
  const probabilities = [.10, .20, .30, .25, .15];
  let cumulative = 0;
  const cdf = probabilities.map(probability => (cumulative += probability));
  const price = 19, cost = 10, salvage = 5;
  const ratio = (price - cost) / (price - salvage);
  const discreteQ = demands[cdf.findIndex(p => p >= ratio)];
  const bouquet = q => model.discrete(q, demands, probabilities, price, cost, salvage);
  const exact = bouquet(discreteQ);
  const smooth = integerNormal(exact.mean, exact.sigma, price, cost, salvage);
  const chosen = smooth.best;
  const realized = bouquet(chosen.q);
  const florals = {
    id: 'eloise',
    title: 'Tidepool Florals: market bouquets',
    context: '<p>A florist ties bouquets before a Saturday waterfront market opens. Each costs $10 to assemble and sells for $19. A café guarantees $5 for every unsold bouquet after closing. The florist cannot assemble more during the market.</p>' +
      table(['Market demand (bouquets)', ...demands], [['Probability', ...probabilities.map(p => format(p))]]),
    questions: [
      '(a) How many bouquets should the florist prepare? Find expected sales, leftovers and profit under the five demand scenarios.',
      '(b) Match a normal forecast to the same mean and variance. Which whole-number order does it recommend, how does it perform under that forecast, and what is the cost of using it if the five scenarios are correct?'
    ],
    solutions: [
      '<p>One missing bouquet costs $19 − $10 = $9 in lost margin. One leftover costs $10 − $5 = $5. The target percentile is 9/(9 + 5) = ' + format(ratio, 4) + '.</p>' +
        table(['Order', ...demands], [['Cumulative probability', ...cdf.map(p => format(p))]]) +
        '<p>The first cumulative probability above the target occurs at <strong>' + discreteQ + ' bouquets</strong>. Weight the sales in each scenario: 0.10(24) + 0.20(32) + 0.30(40) + 0.25(48) + 0.15(48) = ' + format(exact.sales, 0) + ' bouquets. That leaves ' + format(exact.leftover, 0) + ' on average, for expected profit of $19(40) + $5(8) − $10(48) = <strong>$' + format(exact.profit) + ' per market</strong>.</p>',
      '<p>Weight the five demand levels to find μ = ' + format(exact.mean, 1) + ' and variance = ' + format(exact.sigma ** 2) + '. With σ ≈ ' + format(exact.sigma) + ' and z* ≈ ' + format(smooth.optimum.z, 4) + ', the continuous order is μ + σz* ≈ ' + format(smooth.optimum.q) + '.</p>' +
        table(['Whole bouquets', 'Expected profit under the normal forecast'], smooth.candidates.map(candidate =>
          [candidate.q, '$' + format(candidate.profit)])) +
        '<p>Choose <strong>' + chosen.q + ' bouquets</strong> under the normal forecast. At this order z = (Q − μ)/σ. Expected lost sales are σL(z) ≈ ' + format(chosen.shortage) + ', expected sales are μ minus lost sales ≈ ' + format(chosen.sales) + ', and expected leftovers are Q minus sales ≈ ' + format(chosen.leftover) + ' bouquets.</p>' +
        '<p>Now apply that same order to the five demand scenarios. Expected profit is $' + format(realized.profit) + ', which is <strong>$' + format(exact.profit - realized.profit) + ' less per market</strong> than ordering ' + discreteQ + '. Evaluate both policies under the same forecast to measure the cost of choosing the wrong quantity.</p>'
    ]
  };

  const archive = {
    id: 'electricity',
    title: 'Meridian Archive: digitizing a collection',
    context: '<p>An archive leases 10,000 page slots per week, split between automated scanners and manual scanning stations. It pays for every reserved slot and a processing charge only when it scans a page. Both methods deliver the same quality and can handle any page. Use automated slots first because they cost less to run.</p>' +
      table(['Method', 'Weekly reservation per slot', 'Processing per page'], [
        ['Automated scanner', '$0.32', '$0.12'], ['Manual station', '$0.14', '$0.42']
      ]) +
      '<p>Weekly workload is uniform between 4,000 and 10,000 pages. Treat workload as continuous for planning. The combined capacity can handle even the busiest week.</p>',
    questions: [
      '(a) Of the 10,000 weekly slots, how many should the archive lease for each method?',
      '(b) How many pages will each method process on average? Separate weekly reservation charges from expected processing charges.'
    ],
    solutions: [
      '<p>Replacing one manual slot with an automated slot costs an extra $0.32 − $0.14 = $0.18 every week. If that page slot is used, the saving on processing is $0.42 − $0.12 = $0.30.</p>' +
        '<p>An unused extra automated slot loses $0.18. An automated slot missing when needed forfeits a net saving of $0.30 − $0.18 = $0.12. The critical ratio is 0.12/(0.12 + 0.18) = 0.40.</p>' +
        '<p>The 40th percentile of uniform workload is 4,000 + 0.40(10,000 − 4,000) = <strong>6,400 automated slots</strong>. The other <strong>3,600 slots are manual</strong>.</p>',
      '<p>Manual stations run in the busiest 60% of weeks. In those weeks, the excess above 6,400 ranges uniformly from 0 to 3,600 pages, averaging 1,800. Across all weeks, expected manual volume is 0.60 × 1,800 = <strong>1,080 pages</strong>. Mean demand is 7,000, so automated scanners process <strong>5,920 pages</strong> on average.</p>' +
        table(['Weekly cost', 'Charge calculation', 'Expected amount'], [
          ['Reservation', '$0.32 × 6,400 + $0.14 × 3,600', '$2,552'],
          ['Processing', '$0.12 × 5,920 + $0.42 × 1,080', '$1,164'],
          ['Total', '$2,552 + $1,164', '<strong>$3,716</strong>']
        ])
    ]
  };

  const labMean = 1200;
  const direct = integerNormal(labMean, 180, 36, 16);
  const network = integerNormal(labMean, 75, 34, 15);
  function labCapacity(plan, sd, margin, slotFee) {
    return '<p>An unused slot costs $' + slotFee + '. A missing slot costs $' +
      (margin - slotFee) + ' in forgone net profit. The critical ratio is ' +
      (margin - slotFee) + '/' + margin + ' ≈ ' + format(plan.ratio, 4) +
      '. The continuous optimum is 1,200 + ' + sd + ' × ' + format(plan.optimum.z, 5) +
      ' ≈ ' + format(plan.optimum.q) + ' slots.</p>' +
      table(['Whole slots', 'Expected daily profit'], plan.candidates.map(candidate =>
        [format(candidate.q, 0), '$' + format(candidate.profit)])) +
      '<p>Reserve <strong>' + format(plan.best.q, 0) + ' daily slots</strong>.</p>';
  }
  function labUtilization(plan, sd) {
    const result = plan.best;
    return '<p>At Q = ' + format(result.q, 0) + ', expected unserved tests are σL(z) = ' +
      sd + 'L(' + format(result.z, 4) + ') ≈ ' + format(result.shortage) +
      '. Expected completed tests are 1,200 minus ' + format(result.shortage) + ' ≈ ' +
      format(result.sales) + ' per day. Divide by reserved slots to obtain <strong>' +
      format(100 * result.sales / result.q) + '% utilization</strong>.</p>';
  }
  function labProfit(plan, margin, slotFee) {
    return '<p>Earn $' + margin + ' per completed test and pay $' + slotFee +
      ' for each of the ' + format(plan.best.q, 0) + ' reserved slots. Using unrounded expected volume, daily profit is $' +
      margin + ' × expected completed tests − $' + slotFee + ' × reserved slots ≈ <strong>$' +
      format(plan.best.profit) + '</strong>.</p>';
  }
  const lab = {
    id: 'energy',
    title: 'Cedar Labs: choosing a referral network',
    context: '<p>A testing laboratory must choose one contract and reserve a whole number of daily test slots. Under direct contracts it serves local clinics. A referral network can balance incoming work across clinics, giving the lab a steadier workload for a lower margin. Requests expire at the end of each day.</p>' +
      table(['Per operating day', 'Direct contracts', 'Referral network'], [
        ['Mean requests', '1,200', '1,200'], ['SD of requests', '180', '75'],
        ['Margin per completed test', '$36', '$34'], ['Reservation cost per slot', '$16', '$15']
      ]) +
      '<p>Approximate each workload by a normal distribution. Margin already deducts variable testing costs. The lab pays the reservation cost even for unused slots. Initially there is no network access fee.</p>',
    questions: [
      '(a) How many daily test slots should the lab reserve under direct contracts?',
      '(b) What fraction of those slots will be used on average?',
      '(c) What expected daily profit do direct contracts generate?',
      '(d) How many daily slots should the lab reserve under the referral network?',
      '(e) What fraction of the network slots will be used on average?',
      '(f) What is the network’s expected daily profit before an access fee?',
      '(g) Which contract should the lab choose? How large a fixed daily network fee would reverse its choice?'
    ],
    solutions: [
      labCapacity(direct, 180, 36, 16), labUtilization(direct, 180), labProfit(direct, 36, 16),
      labCapacity(network, 75, 34, 15), labUtilization(network, 75), labProfit(network, 34, 15),
      '<p><strong>Choose the referral network.</strong> It earns less per completed test, but uses a larger share of its reserved slots. Its expected daily profit advantage, computed before rounding, is about <strong>$' +
        format(network.best.profit - direct.best.profit) +
        '</strong>. A fixed daily fee above the break-even amount makes direct contracts preferable. A fixed fee changes the contract choice without changing the best capacity within either contract.</p>'
    ]
  };

  return [florals, archive, lab];
}
