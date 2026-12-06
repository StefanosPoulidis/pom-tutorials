/* Original practice variants, independent of the protected MBA case texts. */
'use strict';
const POM_STUDY = {
  1:{title:'Process improvement', intro:'Trace the flow first, then calculate capacity, output and the effect of a change', topics:['capacity','flow','labor','yields','rework'], slides:[5,9,9,19,27], before:'Use consistent units: time per unit is different from units per time', next:2},
  2:{title:'Managing variability', intro:'Identify the queue and its assumptions before calculating waiting or comparing designs', topics:['queue','waiting','flow','queuepool'], slides:[3,8,10,28], before:'Review rates, utilization and the difference between capacity and actual throughput', next:3},
  3:{title:'Managing risks', intro:'Define the one-period decision, price its two errors, then choose and evaluate an order', topics:['newsvendor','marginal','quantile','performance'], slides:[4,6,8,12], before:'Review probabilities, expected values and the meaning of a cumulative probability', next:4},
  4:{title:'Contracts, flexibility and pooling', intro:'Start from the newsvendor benchmark, then ask which cost or demand assumption has changed', topics:['contracts','reactive','riskpool','service','capacityrisk'], slides:[4,6,7,9,16], before:'Review underage, overage, the critical ratio and expected shortage from Session 3', next:5},
  5:{title:'Revision and model selection', intro:'Choose the model before the formula, then check units, assumptions and the decision implication', topics:['modelchoice','capacity','waiting','quantile','riskpool','reactive'], slides:[2,3,4,21,14,22], before:'Use the earlier session links below to revisit any unfamiliar idea before a practice exam'},
  phd:{title:'Newsvendor and human decision-making', intro:'Learn the trade-off, solve a decision, then use the optimal benchmark to study human behavior', topics:['newsvendor','marginal','quantile','performance','reactive','riskpool','service','behavior'], slides:['newsvendor-problem','underage-overage','discrete-rule','expected-performance','reactive-capacity','risk-pooling','service-probability','behavior'], before:'No prior newsvendor knowledge assumed; start with the decision timeline and definitions'}
};
// Keep case inputs before worked applications; review sessions link back to foundations.
const POM_STUDY_APPLICATIONS = {
  1:{flow:11,labor:13,yields:20,rework:34},2:{queuepool:32},4:{service:13,capacityrisk:18},phd:{service:'banking-service'}
};
const POM_TOPIC_GUIDE = {
  capacity:{goal:'Identify the resource that constrains finished output', prerequisite:'Convert each processing time to a rate on the same basis', origin:[1,5]},
  flow:{goal:'Keep flow time, cycle time and throughput separate', prerequisite:'Define where the process starts and ends', origin:[1,9]},
  labor:{goal:'Distinguish paid labor time from work content', prerequisite:'Find actual throughput, not just the fastest resource', origin:[1,9]},
  yields:{goal:'Trace losses before comparing capacities', prerequisite:'Express every capacity in equivalent finished units', origin:[1,19]},
  rework:{goal:'Count every visit to a shared resource', prerequisite:'Draw the return loop before doing the arithmetic', origin:[1,27]},
  queue:{goal:'Check stability and state the queue assumptions', prerequisite:'Distinguish arrival rate, service rate per server and server count', origin:[2,3]},
  waiting:{goal:'Explain why variability and utilization create waiting', prerequisite:'Check that arrival rate is below total service capacity', origin:[2,8]},
  queuepool:{goal:'Separate pooling from adding capacity or cross-training', prerequisite:'Compare like-for-like service rates and variability', origin:[2,28]},
  newsvendor:{goal:'Recognize a decision made before uncertain demand', prerequisite:'Name the quantity, selling period and leftover outcome', origin:[3,4]},
  marginal:{goal:'Price the cost of one unit too few or too many', prerequisite:'Compare the profit difference, not total revenue', origin:[3,6]},
  quantile:{goal:'Turn a critical ratio into an order quantity', prerequisite:'Calculate underage and overage; interpret the demand CDF', origin:[3,8]},
  performance:{goal:'Evaluate expected shortage, sales, leftovers and profit', prerequisite:'Separate an expected value from the outcome in one scenario', origin:[3,12]},
  contracts:{goal:'Distinguish the retailer optimum from the supply-chain optimum', prerequisite:'Recalculate marginal costs for the decision maker', origin:[4,4]},
  reactive:{goal:'Compare advance commitment with later, more expensive supply', prerequisite:'State whether reactive supply is guaranteed and unlimited', origin:[4,6]},
  riskpool:{goal:'Calculate the effect of correlation on total uncertainty', prerequisite:'Add variances and covariances, not standard deviations', origin:[4,7]},
  service:{goal:'Distinguish coverage probability from fill rate', prerequisite:'A probability target and an expected-shortage target are different', origin:[4,9]},
  capacityrisk:{goal:'Treat capacity as a costly commitment under uncertainty', prerequisite:'Name what is lost when capacity is insufficient or unused', origin:[4,16]},
  modelchoice:{goal:'Choose a model from timing, uncertainty and the decision', prerequisite:'Identify whether the problem is about flow, waiting or a one-shot commitment', origin:[5,2]},
  behavior:{goal:'Separate a model prediction from evidence about human choices', prerequisite:'Explain the benchmark and the assumptions behind it', origin:null}
};
const POMFresh = (() => {
  const fmt = n => Number(n.toFixed(3)).toLocaleString('en-US',{maximumFractionDigits:3});
  function make(topic, seed=0) {
    const v = ((Math.trunc(seed)%12)+12)%12, n=v+1;
    const item=(question,answer,unit,hints,reason,tolerance=.01)=>({topic,variant:v,question,answer,unit,hints,reason,tolerance});
    if(topic==='capacity') {
      const a=4+v%3,b=8+v%4,c=5+v%2,answer=Math.min(60/a,60/b,60/c);
      return item(`Three serial stations each have one worker. Processing times are ${a}, ${b} and ${c} minutes per item. No losses or rework; sufficient demand. What is steady-state capacity?`,answer,'items/hour', ['Convert minutes per item into items per hour','All units visit every station, so compare the three rates'],`Rates are ${fmt(60/a)}, ${fmt(60/b)} and ${fmt(60/c)} items/hour. The smallest is ${fmt(answer)}. This is an upper bound on actual throughput when demand or supply is limited.`);
    }
    if(topic==='flow') {
      const rate=8+2*v,time=15+5*(v%3),answer=rate*time/60;
      return item(`A stable process completes ${rate} items/hour. Mean time in the system is ${time} minutes. What is the average number of items in the system?`,answer,'items',['Use Little’s law: inventory = throughput × flow time','Convert flow time to hours before multiplying'],`L = ${rate} × (${time}/60) = ${fmt(answer)} items. The average need not be an integer.`);
    }
    if(topic==='labor') {
      const workers=3+v%3,wage=18+2*v,rate=10+v,answer=workers*wage/rate;
      return item(`${workers} workers are each paid $${wage}/hour. Actual output is ${rate} good units/hour. What is the direct labor cost per good unit?`,answer,'$/unit',['Find the total hourly wage bill','Divide by actual good output per hour'],`Labor cost = (${workers} × $${wage})/${rate} = $${fmt(answer)} per good unit. Idle time remains paid time.`);
    }
    if(topic==='yields') {
      const cap=80+10*v,yieldRate=.7+.05*(v%4),answer=cap*yieldRate;
      return item(`A constrained station can process ${cap} input units/hour. ${Math.round(yieldRate*100)}% pass inspection; failures are discarded. Downstream capacity is ample. What is finished-output capacity?`,answer,'good units/hour',['Track units after the loss','Multiply input capacity by the good-output fraction'],`Finished output = ${cap} × ${fmt(yieldRate)} = ${fmt(answer)} good units/hour. Input and finished-output rates use different bases.`);
    }
    if(topic==='rework') {
      const cap=60+5*v,p=.1+.05*(v%5),answer=cap*(1-p);
      return item(`A machine can perform ${cap} processing visits/hour. After every visit, a unit independently needs another visit with probability ${fmt(p)}. All units eventually pass; no other bottleneck. What is maximum completed output?`,answer,'units/hour',['Let V be the expected visits per completed unit: V = 1 + pV','Divide visit capacity by expected visits'],`V = 1/(1−${fmt(p)}). Output = ${cap}/V = ${cap} × ${fmt(1-p)} = ${fmt(answer)} units/hour.`);
    }
    if(topic==='queue'||topic==='waiting') {
      const mu=10+2*(v%4),lambda=mu*(.4+.05*(v%6)),answer=lambda/(mu*(mu-lambda))*60;
      if(topic==='queue')return item(`One server receives ${fmt(lambda)} arrivals/hour and can serve ${mu}/hour. What is utilization? Enter a percentage.`,100*lambda/mu,'%', ['Utilization compares arriving work with service capacity','For one server, utilization = arrival rate / service rate'],`ρ = ${fmt(lambda)}/${mu} = ${fmt(lambda/mu)}, or ${fmt(100*lambda/mu)}%. It is below 100%, as required for a stable M/M/1 steady state. Stability does not mean zero waiting.`);
      return item(`An M/M/1 queue has arrival rate ${fmt(lambda)}/hour and service rate ${mu}/hour. Arrivals are Poisson, service is exponential and independent; the queue is stable. What is mean waiting time before service?`,answer,'minutes',['For M/M/1, Wq = λ / [μ(μ−λ)]','The formula gives hours here; multiply by 60'],`Utilization = ${fmt(lambda/mu)} < 1. Wq = ${fmt(lambda)}/[${mu} × (${mu}−${fmt(lambda)})] hours = ${fmt(answer)} minutes. Total time would add ${fmt(60/mu)} minutes of service.`);
    }
    if(topic==='queuepool') {
      const mu=10+2*(v%4),rho=.4+.05*(v%6),lambda=2*mu*rho,answer=60*rho*rho/(mu*(1-rho*rho)),separate=60*rho/(mu*(1-rho));
      return item(`A common FCFS queue feeds 2 identical servers, each serving ${mu}/hour. Arrivals are Poisson at ${fmt(lambda)}/hour; service is independent exponential, with no abandonment. What is exact M/M/2 mean waiting before service?`,answer,'minutes',['Utilization per server is ρ = λ/(2μ)','For M/M/2, Wq = ρ²/[μ(1−ρ²)] in hours; convert to minutes'],`ρ = ${fmt(rho)}. Exact M/M/2 Wq = 60 × ${fmt(rho)}²/[${mu} × (1−${fmt(rho)}²)] = ${fmt(answer)} minutes. Two separate M/M/1 queues, each receiving half the arrivals independently, would wait ${fmt(separate)} minutes on average. This is an exact-model comparison, not the general course approximation.`);
    }
    if(topic==='capacityrisk') {
      const margin=12+v,capital=3+v%5,answer=100*(margin-capital)/margin;
      return item(`Capacity is chosen before uncertain nonnegative demand. Each used unit earns $${margin} contribution before capacity cost. Every capacity unit costs $${capital}, used or unused, with no salvage. Both amounts use the same period. What is the interior critical ratio? Enter a percentage.`,answer,'%', ['One used extra unit earns margin minus capacity cost; an unused one still incurs capacity cost','Cu = m−k, Co = k, so CR = (m−k)/m'],`Cu = ${margin}−${capital} = $${margin-capital}; Co = $${capital}. CR = (${margin}−${capital})/${margin} = ${fmt(answer)}%. Demand and feasible capacity bounds are still needed to choose Q.`);
    }
    if(topic==='riskpool') {
      const sd=10+2*v,rho=[0,.25,.5,1][v%4],answer=sd*Math.sqrt(2+2*rho);
      return item(`Two demand streams each have standard deviation ${sd} units, with correlation ${rho}. What is the standard deviation of their total demand?`,answer,'units',['Var(D1+D2) = σ1² + σ2² + 2ρσ1σ2','Take the square root after adding the variances and covariance'],`σtotal = ${sd} × √(2+2×${rho}) = ${fmt(answer)} units. At correlation 1 there is no uncertainty reduction relative to adding the two standard deviations.`);
    }
    if(['newsvendor','marginal','quantile','performance','service'].includes(topic)) {
      const r=18+2*(v%3),s=2,c=Math.round((r-(r-s)*[.1,.2,.4,.5,.7,.8,.9,.25,.6,.75,.3,.65][v])*100)/100,base=20+5*v,gap=10+5*(v%4),ds=[base,base+gap,base+2*gap],ps=[.2,.5,.3],cr=(r-c)/(r-s),q=cr<=.2+1e-12?ds[0]:cr<=.7+1e-12?ds[1]:ds[2];
      if(topic==='newsvendor'){const order=ds[1],demand=ds[v%2?2:0];return item(`You order ${order} units before demand is known. Demand turns out to be ${demand}. There is no replenishment during the selling period. How many units do you sell?`,Math.min(order,demand),'units',['Sales cannot exceed either your stock or demand','Sales = min(Q,D)'],`Sales = min(${order},${demand}) = ${Math.min(order,demand)}. Leftover = max(0,Q−D) = ${Math.max(0,order-demand)}; unmet demand = max(0,D−Q) = ${Math.max(0,demand-order)}.`);}
      if(topic==='marginal') return item(`A one-period item sells for $${r}, costs $${c} and has salvage value $${s}. Unsatisfied demand is lost, with no extra penalty. What is the cost of ordering one unit too few when that unit would have sold?`,r-c,'$/unit',['Compare one extra sale with the cost of buying that unit','Underage cost is the lost contribution margin'],`Cu = r − c = ${r} − ${c} = $${fmt(r-c)}. Overage would instead be c − s = $${fmt(c-s)}.`);
      const dist=ds.map((d,i)=>`${d} (${ps[i]*100}%)`).join(', ');
      if(topic==='quantile') return item(`Price $${r}, cost $${c}, salvage $${s}. Demand is ${dist}. Choose the smallest optimal order quantity from this discrete distribution.`,q,'units',['Critical ratio = (r−c)/(r−s)','CDF at the three demand values is .2, .7, 1; choose the first that reaches the critical ratio'],`CR = (${r}−${c})/(${r}−${s}) = ${fmt(cr)}. The first CDF value at or above CR occurs at Q = ${q}. At an exact boundary, more than one quantity may be optimal; we asked for the smallest.`,0);
      const fixed=ds[1],shortage=.3*gap,mean=ps.reduce((a,p,i)=>a+p*ds[i],0),sales=mean-shortage;
      if(topic==='performance') return item(`Demand is ${dist}. You commit Q = ${fixed} units. What is expected lost demand, E[max(0,D−Q)]?`,shortage,'units',['Find shortage in each possible demand scenario','Weight each shortage by its probability'],`Shortages are 0, 0 and ${gap}. Expected shortage = .2×0 + .5×0 + .3×${gap} = ${fmt(shortage)} units. It is not max(0,E[D]−Q).`);
      return item(`Demand is ${dist}; Q = ${fixed}. What is fill rate, defined as expected sales divided by expected demand? Enter a percentage.`,100*sales/mean,'%', [`Expected shortage is .3×${gap} = ${fmt(shortage)} units`,'Fill rate = 1 − expected shortage / expected demand'],`E[D] = ${fmt(mean)}; expected sales = ${fmt(sales)}. Fill rate = 100×${fmt(sales)}/${fmt(mean)} = ${fmt(100*sales/mean)}%. Coverage probability P(D≤Q) is 70%, a different measure.`);
    }
    if(topic==='contracts') {
      const r=25+v,w=12+v%4,b=4+v%3,answer=(r-w)/(r-b)*100;
      return item(`A retailer pays wholesale price $${w}, sells at $${r} and receives $${b} for every unsold unit under an unrestricted buyback contract. No extra fees or penalties. What is the retailer’s critical ratio? Enter a percentage.`,answer,'%', ['Retailer underage = selling price − wholesale price','Retailer overage = wholesale price − buyback payment'],`CR = (${r}−${w})/[(${r}−${w})+(${w}−${b})] = (${r}−${w})/(${r}−${b}) = ${fmt(answer)}%. This does not by itself prove supply-chain coordination.`);
    }
    if(topic==='reactive') {
      const advance=6+v%4,late=advance+4+v%3,salvage=1,answer=100*(late-advance)/(late-salvage);
      return item(`Advance supply costs $${advance}; guaranteed unlimited reactive supply costs $${late} after demand is known. Unsold advance units salvage for $${salvage}. All demand is served and sales revenue is the same under either source. What is the optimal advance-order critical ratio? Enter a percentage.`,answer,'%', ['One advance unit too few triggers the extra reactive purchase cost','Cu = reactive cost − advance cost; Co = advance cost − salvage'],`CR = (${late}−${advance})/[(${late}−${advance})+(${advance}−${salvage})] = ${fmt(answer)}%. A capacity limit on reactive supply would change this reasoning.`);
    }
    return null; // These topics use the existing conceptual check and open-ended challenge.
  }
  function check(problem, raw) {
    const value=String(raw).trim();
    if(!value || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value))return {valid:false,message:'Enter a number only, without a currency sign, percent sign or comma'};
    const n=Number(value);if(!Number.isFinite(n))return {valid:false,message:'Enter a finite number'};
    const correct=Math.abs(n-problem.answer)<=problem.tolerance+1e-9;
    return {valid:true,correct,message:correct?'That matches the model. Can you explain why the units and assumptions fit?':'Not quite yet. Check the units and assumptions, then open a hint or try again'};
  }
  return {make,check,fmt};
})();
