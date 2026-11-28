const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = path.join(__dirname,'..');
const M = require('../phd-newsvendor/model.js');
const near = (a,b,tolerance=1e-4) => assert.ok(Math.abs(a-b)<tolerance,`${a} differs from ${b}`);

test('expected profits agree with independent state enumeration and all feasible integer orders', () => {
  [140,236,288,296,260].forEach((value,i) => near(M.expected((i+1)*20),value));
  for(let q=0;q<=140;q++) {
    const independent = [20,40,60,80,100].map(d => d>=q ? 7*q : 12*d+(q-d)-5*q).reduce((a,b)=>a+b)/5;
    near(M.expected(q),independent);
    assert.ok(M.expected(q)<=M.expected(80));
  }
});
test('normal CDF and quantiles agree with reference values', () => {
  near(M.cdf(0),.5,1e-8);
  near(M.cdf(1.95996398454),.975,1e-7);
  near(M.quantile(.975),1.95996398454,2e-6);
  near(M.quantile(7/11),.3487556955,2e-6);
  assert.throws(()=>M.quantile(0),RangeError);
});
test('expected normal performance matches numerical quadrature of the payoff', () => {
  const result=M.normal(107);
  let integral=0;
  const step=.001;
  for(let d=-80;d<280;d+=step) {
    const midpoint=d+step/2;
    const density=Math.exp(-.5*((midpoint-100)/20)**2)/(20*Math.sqrt(2*Math.PI));
    integral+=M.profit(107,midpoint)*density*step;
  }
  near(result.profit,integral,2e-5);
  near(result.sales+result.shortage,100);
  near(result.sales+result.leftover,107);
  near(result.profit,617.4113,.002);
});
test('unlimited recourse optimum matches independent grid search', () => {
  const q=100+20*M.quantile(3/7);
  const best=M.normal(q,100,20,12,5,1,8);
  near(q,96.3998,.002);
  near(best.profit,645.0457147266,1e-4);
  for(let candidate=80;candidate<115;candidate+=.01) assert.ok(M.normal(candidate,100,20,12,5,1,8).profit<=best.profit+1e-6);
});
test('17 core slides total 50 minutes, separate discussion and optional Q&A total 10 and 30', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(base,'phd-newsvendor/slides.js'),'utf8')+';globalThis.slides=PHD_SLIDES;',context);
  const slides=context.slides;
  const core=slides.filter(s=>!s.group);
  assert.equal(core.length,17);
  assert.equal(core.reduce((sum,s)=>sum+s.minutes,0),50);
  assert.equal(slides.filter(s=>s.group==='discussion').reduce((sum,s)=>sum+s.minutes,0),10);
  assert.equal(slides.filter(s=>s.group==='qa').length,7);
  assert.equal(slides.filter(s=>s.group==='qa').reduce((sum,s)=>sum+s.minutes,0),30);
  assert.equal(new Set(slides.map(s=>s.id)).size,slides.length);
});
test('public document loads shared presentation engine but no protected MBA data or authentication configuration', () => {
  const html=fs.readFileSync(path.join(base,'phd-newsvendor/index.html'),'utf8');
  assert.match(html,/\.\.\/js\/presenter\.js/);
  assert.doesNotMatch(html,/js\/(content|config|app)\.js|assets\/session|type="password"/);
  const adapter=fs.readFileSync(path.join(base,'phd-newsvendor/seminar.js'),'utf8');
  assert.doesNotMatch(adapter,/sessionStorage\.|localStorage\.|fetch\(|XMLHttpRequest|sendBeacon/);
  const slides=fs.readFileSync(path.join(base,'phd-newsvendor/slides.js'),'utf8');
  assert.doesNotMatch(slides,/assets\/session|\.pdf["']/);
});
