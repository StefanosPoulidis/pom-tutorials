/* Pure calculations for the public seminar. No storage or network access. */
(function (root) {
  'use strict';
  const demand = [20, 40, 60, 80, 100];
  function profit(q, d, p = 12, c = 5, v = 1) {
    return p * Math.min(q, d) + v * Math.max(q - d, 0) - c * q;
  }
  function expected(q) {
    return demand.reduce((sum, d) => sum + profit(q, d), 0) / demand.length;
  }
  // Abramowitz–Stegun erf approximation, absolute CDF error < 8e-8.
  function cdf(z) {
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + .3275911 * x);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x*x);
    return .5 * (1 + Math.sign(z) * erf);
  }
  function quantile(probability) {
    if (!(probability > 0 && probability < 1)) throw new RangeError('Probability must lie strictly between zero and one.');
    let lo = -9, hi = 9;
    for (let i = 0; i < 70; i++) {
      const mid = (lo + hi) / 2;
      if (cdf(mid) < probability) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function normal(q, mu = 100, sigma = 20, p = 12, c = 5, v = 1, backup = null) {
    const z = (q - mu) / sigma;
    const shortage = sigma * (Math.exp(-z*z/2) / Math.sqrt(2*Math.PI) - z * (1-cdf(z)));
    const sales = mu - shortage;
    const leftover = q - sales;
    const earnings = backup === null ? p*sales + v*leftover - c*q : p*mu + v*leftover - c*q - backup*shortage;
    return {q, z, shortage, sales, leftover, profit: earnings, service: cdf(z), fill: sales/mu};
  }
  root.SeminarModel = { demand, profit, expected, cdf, quantile, normal };
  if (typeof module !== 'undefined') module.exports = root.SeminarModel;
})(typeof window !== 'undefined' ? window : globalThis);
