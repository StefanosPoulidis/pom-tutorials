const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['content.js', 'study-material.js']
  .map(file => fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'))
  .join('\n');
const { sessions, cases } = vm.runInNewContext(source + '\n({sessions: SESSIONS, cases: POM_CASES})');

test('the newsvendor recipe names the shortage method used in the discrete mini-case', () => {
  const slide = sessions[2].teachingSlides.find(item => item.title === 'Finding Q*: Normal vs. Discrete');
  const recipe = slide.hints.find(item => item.label === 'Step-by-Step Recipe').content;
  assert.match(recipe, /weighting shortages across discrete outcomes/i);
  assert.match(recipe, /σL\(z\) for Normal demand/);
  const lost = [20, 40, 60].map(demand => Math.max(0, demand - 40));
  const weights = [0.2, 0.5, 0.3];
  assert.equal(cases[3].steps[2].answer, lost.reduce((total, q, i) => total + weights[i] * q, 0));
});

test('the reactive-capacity slide and mini-case both credit unused stock for salvage', () => {
  const slide = sessions[3].teachingSlides.find(item => item.title === 'Reactive Capacity');
  assert.match(slide.content, /C_o\s*=.*cheap cost.*-.*salvage value/);
  const underage = 12 - 8;
  const overage = 8 - 2;
  assert.equal(cases[4].steps[0].answer, 100 * underage / (underage + overage));
});

test('the PhD extension asks students to optimize expected profit over the order quantity', () => {
  assert.match(cases.phd.stretch, /order Q satisfying F\(Q\) = CR maximize expected profit/);
  assert.match(cases.phd.stretchAnswer, /concave/);
});
