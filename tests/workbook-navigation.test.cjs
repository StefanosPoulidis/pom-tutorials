const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require(process.env.POM_JSDOM_PATH || 'jsdom');

async function openPage(file, scripts) {
  const folder = path.join(__dirname, '..', path.dirname(file));
  const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), {
    url: 'https://example.test/' + file,
    runScripts: 'outside-only'
  });
  const { window } = dom;
  await new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
  window.HTMLElement.prototype.scrollIntoView = function () {};
  const context = dom.getInternalVMContext();
  for (const script of scripts) {
    vm.runInContext(fs.readFileSync(path.join(folder, script + '.js'), 'utf8'), context);
  }
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { window, document: window.document, context };
}

test('workbook groups every slide explanation and keeps the core exercises first', async t => {
  const scripts = ['model', 'source', 'extra-cases', 'cases', 'theory', 'readings', 'slides', 'learning', 'workbook'];
  const { window, document, context } = await openPage('phd-newsvendor/index.html', scripts);
  t.after(() => window.close());
  const expected = vm.runInContext(
    'seminarSlides(true).filter(s => PHD_LEARNING[s.id]?.length).map(s => "present.html#" + publicSlideId(s.id))', context
  );
  const topics = [...document.querySelectorAll('#learning-explanations > details')];
  assert.ok(topics.length > 1 && topics.length < 10);
  assert.ok(topics.every(topic => !topic.open));
  const links = topics.flatMap(topic => [...topic.querySelectorAll('.case-links a')].map(link => link.getAttribute('href')));
  assert.deepEqual(links.sort(), Array.from(expected).sort());
  assert.equal(document.querySelector('.phd-main > section + section').id, 'practice');
  assert.equal(document.querySelectorAll('.phd-actions a').length, 3);

  const menu = document.querySelector('.workbook-menu');
  menu.click();
  assert.equal(menu.getAttribute('aria-expanded'), 'true');
  const exercises = document.querySelector('#workbook-links a[href="#practice"]');
  exercises.focus();
  exercises.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(menu.getAttribute('aria-expanded'), 'false');
  assert.equal(document.activeElement, menu);
  menu.click();
  exercises.click();
  assert.equal(menu.getAttribute('aria-expanded'), 'false');
  assert.equal(document.activeElement.id, 'practice');
});

test('committing an order moves focus to the outcome', async t => {
  const { window, document } = await openPage('newsvendor-game.html', ['js/app', 'js/game']);
  t.after(() => window.close());
  document.getElementById('start-game').click();
  document.querySelector('input[name="prediction"]').click();
  document.getElementById('submit-order').click();
  await new Promise(resolve => window.setTimeout(resolve, 0));
  assert.equal(document.getElementById('round-result').hidden, false);
  assert.equal(document.activeElement.id, 'result-title');
});
