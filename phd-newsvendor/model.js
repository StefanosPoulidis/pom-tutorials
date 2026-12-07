/* Newsvendor and advance-reservation calculations for the PhD cases. No storage or network access. */
(function (root) {
  'use strict';
  function profit(q,d,r,c,s) { return r*Math.min(q,d)+s*Math.max(q-d,0)-c*q; }
  function discrete(q,demand,probabilities,r,c,s) {
    const mean = demand.reduce((a,d,i)=>a+d*probabilities[i],0);
    const sales = demand.reduce((a,d,i)=>a+Math.min(q,d)*probabilities[i],0);
    const variance = demand.reduce((a,d,i)=>a+(d-mean)**2*probabilities[i],0);
    return {mean,sigma:Math.sqrt(variance),sales,leftover:q-sales,shortage:mean-sales,
      profit:r*sales+s*(q-sales)-c*q,
      service:demand.reduce((a,d,i)=>a+(d<=q?probabilities[i]:0),0)};
  }
  // Abramowitz–Stegun erf approximation, absolute CDF error < 8e-8.
  function cdf(z) {
    const x=Math.abs(z)/Math.SQRT2,t=1/(1+.3275911*x);
    const erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);
    return .5*(1+Math.sign(z)*erf);
  }
  function density(z) { return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI); }
  function loss(z) { return density(z)-z*(1-cdf(z)); }
  function quantile(p) {
    if (!(p>0 && p<1)) throw new RangeError('Probability must lie strictly between zero and one.');
    let lo=-9,hi=9;
    for(let i=0;i<70;i++){const mid=(lo+hi)/2;if(cdf(mid)<p)lo=mid;else hi=mid;}
    return (lo+hi)/2;
  }
  function normal(q,mu,sigma,r=0,c=0,s=0) {
    if (!(sigma>0)) throw new RangeError('Standard deviation must be positive.');
    const z=(q-mu)/sigma,shortage=sigma*loss(z),sales=mu-shortage,leftover=q-sales;
    return {q,z,shortage,sales,leftover,profit:r*sales+s*leftover-c*q,service:cdf(z)};
  }
  function optimalNormal(mu,sigma,cr,r=0,c=0,s=0) {return normal(mu+sigma*quantile(cr),mu,sigma,r,c,s);}
  const jerseys = {
    demand: [80,120,160,200], probabilities: [.15,.35,.35,.15],
    retail: 90, purchase: 54, salvage: 30
  };
  const storage = {mean: 800, sd: 120, advance: 18, spot: 30, coverage: .975};
  function reservation(mu=storage.mean,sigma=storage.sd) {
    const target=(storage.spot-storage.advance)/storage.spot;
    const a=optimalNormal(mu,sigma,target);
    return {...a,cost:storage.advance*a.q+storage.spot*a.shortage};
  }
  root.SeminarModel={profit,discrete,cdf,density,loss,quantile,normal,optimalNormal,reservation,jerseys,storage};
  if(typeof module!=='undefined')module.exports=root.SeminarModel;
})(typeof window!=='undefined'?window:globalThis);
