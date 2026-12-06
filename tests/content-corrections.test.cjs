const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/content.js'), 'utf8') + ';globalThis.sessions=SESSIONS;', ctx);
const sessions = ctx.sessions;
const slide = (session, title) => sessions[session - 1].teachingSlides.find(s => s.title === title);
const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const near = (a, b, tolerance) => assert.ok(Math.abs(a - b) < tolerance, `${a} differs from ${b}`);

test('case questions supply the cost boundary and pooled-arrival input used by their solutions',()=>{
 const refinery=sessions[1].problems[0],service=sessions[1].problems[2];
 assert.match(refinery.parts[1].question,/not being at sea/);assert.match(refinery.parts[1].question,/queueing and unloading/);
 const totalTimeGain=8*30000*(1/4-1/7)-4000;
 const queueOnlyGain=8*30000*(1/6-8/105)-4000;
 near(totalTimeGain,21714.2857142857,1e-8);near(totalTimeGain-queueOnlyGain,4000,1e-8);
 assert.match(refinery.parts[2].solution,/21,714\.29/);
 assert.match(service.parts[3].question,/standard deviation.*6 minutes/);
});

test('general explanations allow parallel resources, independent-stream pooling and discrete contract ties',()=>{
 // Longest processing time is not the bottleneck when resource multiplicities differ.
 assert.ok(2*60/10>1*60/6);
 const hints=JSON.stringify(sessions[0].teachingSlides);
 assert.match(hints,/aggregate resource capacities/);assert.match(hints,/parallel workers/);
 // Independent M/M/1 streams benefit from a common two-server queue.
 const rho=5/6,separateWait=10*rho/(1-rho),pooledWait=rho*rho/(.1*(1-rho*rho));
 assert.ok(pooledWait<separateWait);
 const revision=JSON.stringify(sessions[4].problems);
 assert.doesNotMatch(revision,/requires the two streams to be anti-correlated|destroys.*pooling gains|kills pooling gains/);
 // Lower retailer CR need not change the order under discrete demand.
 const demand=[200,250,300,350],prob=[.3,.4,.2,.1],quantile=cr=>demand[prob.reduce((a,p)=>{a.push((a.at(-1)||0)+p);return a;},[]).findIndex(f=>f>=cr)];
 assert.equal(quantile((110-60)/(110-40)),300);assert.equal(quantile((110-55)/(110-40)),300);
 const contracts=JSON.stringify(sessions[3].concepts)+JSON.stringify(sessions[3].teachingSlides);
 assert.match(contracts,/weakly smaller/);assert.match(contracts,/manufacturer accepts only if its expected profit/);
});

test('table hints distinguish nearest lookup from coarse source values and exam timing has correct units',()=>{
 const s3=JSON.stringify(sessions[2].teachingSlides);
 assert.match(s3,/nearest hundredth is z\* = 0.62/);assert.match(s3,/nearest hundredth is z\* = 0.39/);assert.match(s3,/coarser source-table choice/);
 assert.equal(180/125,1.44);assert.match(JSON.stringify(sessions[4].teachingSlides),/180 min \/ 125 pts = 1.44 min\/pt/);
 assert.match(sessions[2].concepts.find(x=>x.title==='Expected Performance').body,/assumes Normal demand/);
});

test('all twelve business-intuition questions include their source options before solutions',()=>{
 // Source PDF pages: 2021 pp.10–11, 2025 pp.8–9. Counts include numbered statements.
 for(const [year,counts] of [[2021,[10,6,5,5,4]],[2025,[8,11,4,4,4,4,4]]]){
  const problem=sessions[4].problems.find(p=>p.title.startsWith(String(year))&&p.title.includes('Q3'));
  assert.equal(problem.parts.length,counts.length);
  for(let i=0;i<counts.length;i++){
   assert.equal((problem.parts[i].question.match(/<li>/g)||[]).length,counts[i],year+':'+i);
   assert.ok(problem.parts[i].question.includes(`POM_Practice_Exam_${year}.pdf#page=`));
   assert.doesNotMatch(problem.parts[i].question,/solution-answer|Answer:|<strong>[FT]<\/strong>/);
  }
 }
 const latest=sessions[4].problems.find(p=>p.title.startsWith('2025')&&p.title.includes('Q3'));
 assert.match(latest.parts[5].question,/5000.*±50.*±200/);
 assert.match(latest.parts[5].solution,/does not prove.*5,000/);
 assert.match(latest.parts[6].solution,/service times across customer types/);
});
// Independent numerical quadrature, rather than the site's normal-model helper.
function normalLoss(z) {
  const steps = 20000, h = (10 - z) / steps;
  const f = x => (x - z) * Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  let sum = f(z) + f(10);
  for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * f(z + i * h);
  return sum * h / 3;
}

test('recycling slides account for the superheater yield before the loop', () => {
  const fresh = 50 * .9 * .8, crystal = fresh / .8, recycled = crystal * .2;
  near(crystal, 45, 1e-9); near(recycled, 9, 1e-9);
  const atFeed = plain(slide(1, 'Part (c): Utilization Table with Technology B').content);
  assert.match(atFeed, /36 × 5\/4 = 45/); assert.match(atFeed, /64\.3%/);
  assert.match(atFeed, /45 × 0\.2 = 9/); assert.match(atFeed, /45\.0%/);
  const atCapacity = plain(slide(1, 'Part (c): Plant Capacity with Technology B').content);
  assert.match(atCapacity, /56\/0\.8 = 70/); assert.match(atCapacity, /87\.5%/);
  assert.match(atCapacity, /70\/0\.9 = 77\.8/); assert.match(atCapacity, /14 T\/hr/);
});

test('retaining a bottleneck differs from improving output', () => {
  near(7.2 / .5625, 12.8, 1e-9);
  near(51.2 / 5, 10.24, 1e-9);
  assert.ok(Math.min(64, 5 * 11) > 51.2);
  const item = slide(1, 'Part (b): Minimum Re-processing Capacity');
  assert.match(item.content, /co-bottlenecks/);
  assert.match(item.hints.map(h => h.content).join(' '), /10\.24/);
  assert.doesNotMatch(item.content, /NOT good unless/);
});

test('service-centre waiting values and reductions use consistent inputs', () => {
  const rho = 5 / 6;
  const standardized = 10 * rho / (1 - rho) * (1 + .25 ** 2) / 2;
  const pooled = 5 / (1 - rho) * rho ** (Math.sqrt(6) - 1);
  near(standardized, 26.5625, 1e-9); near(pooled, 23.0329121288, 1e-8);
  assert.match(slide(2, 'Part (c): Standardize Service (Reduce Variability)').content, /26\.56 min/);
  const content = slide(2, 'Part (d): Merge into One Pooled Queue').content;
  assert.match(content, /23\.03 min/);
  assert.match(content, new RegExp(`${Math.round(100 * (1 - pooled / 50))}% reduction`));
  assert.match(sessions[1].problems[2].parts[3].solution, /23\.03 min/);
});

test('negative loss values and banking costs agree with quadrature', () => {
  const loss = normalLoss(-.32);
  near(loss, .5791955932641641, 1e-10);
  const cost = .25 * 268 + .4 * 100 * loss;
  const pooled = .25 * (600 - .32 * 100 * Math.SQRT2) + .4 * 100 * Math.SQRT2 * loss;
  near(cost, 90.1678237306, 1e-8); near(pooled, 171.4505420315, 1e-8);
  assert.match(slide(3, 'Standard Normal Loss Function — L(z)').content, /0\.57920/);
  for (const text of [sessions[3].problems[0].parts[1].solution, slide(4, 'Part (b): Total Annualized Capital Costs').content]) {
    assert.match(text, /57\.92/); assert.match(text, /90\.17/);
    assert.doesNotMatch(text, /0\.5765|90\.06/);
  }
  assert.match(sessions[3].problems[0].parts[2].solution, /171\.45/);
});

test('Matt and Eloise performance is evaluated at the quantity actually ordered',()=>{
 for(const [index,mu,sd,q,cu,co,title] of [[0,250,Math.sqrt(6500),296,50,20,'Part (c): Expected Performance'],[1,252.5,73.3,299,2.2,.8,'Part (b): Expected Performance (Normal)']]){
  const shortage=sd*normalLoss((q-mu)/sd),sales=mu-shortage,leftover=q-sales,profit=cu*sales-co*leftover;
  const text=sessions[2].problems[index].parts.at(-1).solution+slide(3,title).content;
  for(const value of [shortage,sales,leftover])assert.ok(text.includes(value.toFixed(5)),value.toFixed(5));
  assert.ok(text.includes(profit.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})));
  assert.match(text,/recompute|At Q =/);
 }
});

test('LNG metrics are computed at the displayed rounded capacity', () => {
  const shortage = 200 * normalLoss(-.43), sales = 600 - shortage, leftover = 514 - sales;
  const profit = 9000 * sales - 6000 * 514;
  near(shortage, 130.0533075035, 1e-8); near(profit, 1145520.232468, 1e-5);
  const solution = sessions[3].problems[1].parts[5].solution;
  for (const value of [shortage.toFixed(2), sales.toFixed(2), leftover.toFixed(2)]) assert.ok(solution.includes(value));
  assert.match(solution, /1,145,520/); assert.doesNotMatch(solution, /0\.6570|1,133/);
  assert.match(slide(4, 'Parts (c–f): Expected Daily Profits').content, /1,146K/);
});

test('concepts distinguish general quantiles, discrete order choices and coverage', () => {
  const critical = sessions[2].concepts.find(x => x.title === 'Critical Ratio').body;
  assert.match(critical, /median/); assert.match(critical, /For normal demand/);
  const discrete = slide(3, 'Finding Q*: Normal vs. Discrete');
  assert.match(discrete.hints[0].content, /does not restrict/);
  assert.doesNotMatch(discrete.hints[0].content, /only order in the given increments/);
  const service = sessions[3].concepts.find(x => x.title === 'In-Stock Probability & Fill Rate').body;
  near(1 / (.99 + .01 * 1000), .090991810737, 1e-10);
  assert.match(service, /Neither measure is always larger/);
  assert.match(service, /9\.1%/);
  assert.doesNotMatch(slide(5, 'Session 3 Recap: Newsvendor I').hints.map(h => h.content).join(' '), /Fill rate is always/);
});
