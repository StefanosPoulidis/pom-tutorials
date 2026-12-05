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

test('LNG metrics are computed at the displayed rounded capacity', () => {
  const shortage = 200 * normalLoss(-.43), sales = 600 - shortage, leftover = 514 - sales;
  const profit = 9000 * sales - 6000 * 514;
  near(shortage, 130.0533075035, 1e-8); near(profit, 1145520.232468, 1e-5);
  const solution = sessions[3].problems[1].parts[2].solution;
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
