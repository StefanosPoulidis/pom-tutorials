const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const content = fs.readFileSync(path.join(__dirname, '../js/content.js'), 'utf8');
const sessions = vm.runInNewContext(content + '\nSESSIONS');
const [ , pastry, electricity ] = sessions[2].problems;
const vaccine = sessions[4].problems.find(problem => problem.title.includes('Vaccine Manufacturing'));

test('case briefs withhold numerical solutions until their corresponding part', () => {
  for (const [problem, partIndex, answer] of [
    [pastry, 1, /298\.1[46]|299 pastries/],
    [electricity, 0, /1,080,000|1,078,239|521,761|520,000/],
    [electricity, 1, /46,011\.34|76\.43 units/],
    [vaccine, 0, /5\.88|5\.861455/]
  ]) {
    const prompt = [problem.context, ...problem.parts.slice(0, partIndex + 1).map(part => part.question)].join(' ');
    assert.doesNotMatch(prompt, answer, problem.title);
    assert.match(problem.parts[partIndex].solution, answer, problem.title);
  }
});

test('Eloise distinguishes the maximizing whole order from the course table and reconciles its hint', () => {
  // Independently integrate expected shortage directly over standard Normal demand.
  function performance(order) {
    const mean = 252.5, sd = 73.3, step = 0.0001, cutoff = (order - mean) / sd;
    let shortage = 0;
    for (let z = cutoff + step / 2; z < 9; z += step) {
      shortage += step * sd * (z - cutoff) * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
    }
    const sales = mean - shortage, leftover = order - sales;
    return { shortage, sales, leftover, profit: 2.2 * sales - 0.8 * leftover };
  }
  const best = performance(298), course = performance(299);
  assert.ok(best.profit > performance(297).profit && best.profit > course.profit);
  const workbook = pastry.parts[1].solution;
  const comparison = sessions[2].teachingSlides.find(slide => slide.title === 'Part (b): Expected Performance (Normal)');
  for (const result of [best, course]) {
    for (const value of Object.values(result)) assert.ok(workbook.includes(value.toFixed(5)));
    for (const value of [result.sales, result.leftover]) assert.ok(comparison.hints[0].content.includes(value.toFixed(2)));
  }
  assert.doesNotMatch(workbook + comparison.content, /Q\*\s*=\s*299/);
});
