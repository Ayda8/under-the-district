const { test } = require('node:test');
const assert = require('node:assert/strict');
const catalog = require('../data/characters/catalog.json');

test('character IDs are unique and localized', () => {
  const ids = new Set();
  for (const c of catalog.characters) {
    assert.match(c.id, /^[a-z][a-z0-9-]*$/);
    assert.ok(!ids.has(c.id));
    assert.ok(c.nameFa && c.nameEn);
    ids.add(c.id);
  }
});

test('relationship endpoints exist and edges are unique', () => {
  const ids = new Set(catalog.characters.map(c => c.id));
  const edges = new Set();
  for (const e of catalog.relationships) {
    assert.ok(ids.has(e.from) && ids.has(e.to));
    assert.notEqual(e.from, e.to);
    assert.ok(['parent_of','ancestor_of','mentor_of'].includes(e.type));
    const key = JSON.stringify([e.from,e.to,e.type]);
    assert.ok(!edges.has(key));
    edges.add(key);
    if (e.status === 'verified') assert.ok(e.source);
  }
});

test('ancestry graph is acyclic', () => {
  const active = new Set(), done = new Set();
  function visit(id) {
    assert.ok(!active.has(id), 'ancestry cycle at ' + id);
    if (done.has(id)) return;
    active.add(id);
    for (const e of catalog.relationships) {
      if (e.from === id && ['parent_of','ancestor_of'].includes(e.type)) visit(e.to);
    }
    active.delete(id);
    done.add(id);
  }
  for (const c of catalog.characters) visit(c.id);
});
