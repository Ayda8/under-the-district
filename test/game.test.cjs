const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const script = fs.readFileSync(path.join(__dirname, '../game.js'), 'utf8');

function game() {
  const elements = new Map();
  const element = () => ({
    children: [], style: {}, innerHTML: '', appendChild(child) { this.children.push(child); }, replaceChildren() { this.children = []; }, focus() {},
    querySelector() { return element(); }
  });
  const document = {
    createElement: element,
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, element());
      return elements.get(id);
    }
  };
  const ctx = vm.createContext({ document });
  vm.runInContext(script, ctx);
  return {
    choose: index => vm.runInContext(`chooseAction(${index})`, ctx),
    value: expr => vm.runInContext(expr, ctx),
    field: id => document.getElementById(id),
    end: () => document.getElementById('endingArea').innerHTML,
    display: () => document.getElementById('endingArea').style.display
  };
}

test('every reachable choice sequence ends and preserves the evidence found', () => {
  const endings = new Set();
  for (let first = 0; first < 3; first++) {
    for (let second = 0; second < 3; second++) {
      for (let last = 0; last < 4; last++) {
        const g = game();
        g.choose(first);
        assert.equal(g.value('s.day'), 2);
        g.choose(second);
        assert.equal(g.value('s.day'), 3);
        const evidence = g.value('s.evidence.size');
        const blocked = g.value(`getDayOptions()[${last}].disabled`);
        assert.equal(blocked, last === 0 ? evidence !== 2 : last === 1 ? evidence === 0 : false);
        g.choose(last);
        assert.equal(g.value('s.evidence.size'), evidence);
        assert.equal(g.value('s.ended'), !blocked);
        if (!blocked) {
          assert.equal(g.display(), 'block');
          endings.add(g.end().match(/id="endingTitle" tabindex="-1">([^<]+)/)[1]);
        }
      }
    }
  }
  assert.deepEqual(endings, new Set(['Proof and Allies', 'Truth Without Allies', 'Earned Trust, Open Questions', 'Closed Doors']));
});

test('both ways of neglecting Kazem trigger one penalty; paying avoids it', () => {
  for (const [choice, trust] of [[0, 28], [1, 64], [2, 33]]) {
    const g = game();
    g.choose(1);
    g.choose(choice);
    assert.equal(g.value('s.trust'), trust);
    assert.equal(g.value('s.shopkeeperUpset'), choice !== 1);
    assert.equal(g.value('s.promisedShopkeeper'), false);
  }
});

test('taking the payout after waiting is not counted as earning trust', () => {
  const g = game();
  g.choose(2);
  g.choose(2);
  g.choose(2);
  assert.equal(g.value('s.trust'), 22);
  assert.match(g.end(), /Closed Doors/);
  assert.doesNotMatch(g.end(), /Mara Venn diverted/);
  g.choose(2);
  assert.equal(g.value('s.trust'), 22);
  g.value('resetGame()');
  assert.equal(g.value('s.evidence.size'), 0);
  assert.equal(g.value('s.day'), 1);
  assert.equal(g.display(), 'none');
});

test('different final choices have distinct outcomes under the same ending', () => {
  for (const [choice, outcome] of [[0, /pinned the evidence/], [2, /took the money/]]) {
    const g = game();
    g.choose(0);
    g.choose(0);
    g.choose(choice);
    assert.match(g.end(), /Truth Without Allies/);
    assert.match(g.field('endingOutcome').textContent, outcome);
    assert.deepEqual(g.field('endingRecap').children.map(item => item.textContent),
      Array.from(g.value('s.dayNotes')));
    assert.equal(g.field('endingRecap').children.length, 3);
    assert.equal(g.field('memoryLog').hidden, true);
    g.value('resetGame()');
    assert.equal(g.value('s.dayNotes.length'), 0);
    assert.equal(g.field('memoryLog').hidden, false);
  }
});
