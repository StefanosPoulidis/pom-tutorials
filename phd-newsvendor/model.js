/* Calculations for the actual Session 3 and 4 cases. No storage or network access. */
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
  function banking(mu=300,sigma=100) {
    const a=optimalNormal(mu,sigma,.375);
    return {...a,cost:.25*a.q+.4*a.shortage};
  }
  const mattDemand=[100,200,300,400],mattProb=[.1,.4,.4,.1];
  const eloiseDemand=[100,150,200,250,300,350,400],eloiseProb=[.05,.1,.2,.25,.25,.1,.05];
  root.SeminarModel={profit,discrete,cdf,density,loss,quantile,normal,optimalNormal,banking,
    mattDemand,mattProb,eloiseDemand,eloiseProb};
  if(typeof module!=='undefined')module.exports=root.SeminarModel;
})(typeof window!=='undefined'?window:globalThis);
