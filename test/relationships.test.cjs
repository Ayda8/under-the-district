const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createRelationshipIndex} = require('../src/domain/relationships.cjs');
const catalog = require('../data/characters/catalog.json');
test('direct family and indirect ancestry', () => {
 const graph = createRelationshipIndex(catalog);
 assert.deepEqual(graph.parents('rostam').sort(), ['rudabeh','zal']);
 assert.deepEqual(graph.children('zal'), ['rostam']);
 assert.ok(graph.ancestors('rostam').includes('zahhak'));
 assert.deepEqual(graph.relationship('zahhak','rostam'), ['ancestor']);
 assert.deepEqual(graph.relationship('rostam','zal'), ['child']);
 assert.deepEqual(graph.relationship('simurgh','zal'), ['mentor']);
 assert.deepEqual(graph.relationship('simurgh','rostam'), []);
});
test('unknown characters fail explicitly', () => {
 assert.throws(() => createRelationshipIndex(catalog).parents('missing'), /Unknown character/);
});
test('ancestry cycles fail on construction', () => {
 const invalid = {...catalog, relationships:[...catalog.relationships,{from:'rostam',to:'sam',type:'parent_of'}]};
 assert.throws(() => createRelationshipIndex(invalid), /cycle/);
});
test('duplicate edges fail on construction', () => {
 assert.throws(() => createRelationshipIndex({...catalog,relationships:[...catalog.relationships,catalog.relationships[0]]}), /Duplicate relationship/);
});
