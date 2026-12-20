'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createMemoryStore, restoreMemoryStore} = require('../src/domain/memory.cjs');

const characters = ['rostam','zal','rudabeh','zahhak'];
const event = (extra = {}) => ({
  id:'event-1:zal', observerId:'zal', actorId:'rostam',
  kind:'helped_neighbor', turn:2, salience:4, ...extra
});
test('NPC memories are observer-specific and deduplicated', () => {
  const store = createMemoryStore(characters);
  assert.equal(store.remember(event()), true);
  assert.equal(store.remember(event()), false);
  assert.equal(store.recall('zal').length,1);
  assert.deepEqual(store.recall('rudabeh'),[]);
  store.remember(event({id:'event-1:rudabeh',observerId:'rudabeh'}));
  assert.equal(store.recall('rudabeh').length,1);
});
test('recall supports actor, kind and game-turn filters', () => {
  const store = createMemoryStore(characters);
  store.remember(event());
  store.remember(event({id:'event-2:zal',actorId:'zahhak',kind:'threat',turn:5,salience:5}));
  assert.deepEqual(store.recall('zal',{actorId:'rostam'}).map(e=>e.id),['event-1:zal']);
  assert.deepEqual(store.recall('zal',{kind:'threat',sinceTurn:3}).map(e=>e.id),['event-2:zal']);
  assert.deepEqual(store.recall('zal').map(e=>e.id),['event-2:zal','event-1:zal']);
});
test('bounded memory evicts least salient, then older records', () => {
  const store = createMemoryStore(characters,{maxMemoriesPerObserver:2});
  store.remember(event({id:'a',turn:1,salience:1}));
  store.remember(event({id:'b',turn:2,salience:5}));
  store.remember(event({id:'c',turn:3,salience:3}));
  assert.deepEqual(store.recall('zal').map(e=>e.id),['c','b']);
});
test('snapshot can restore without sharing mutable objects', () => {
  const store = createMemoryStore(characters);
  store.remember(event({targetId:'rudabeh'}));
  const save = store.snapshot();
  const restored = restoreMemoryStore(characters,save);
  save.memories[0].kind='corrupted';
  const recalled = restored.recall('zal');
  recalled[0].kind='changed';
  assert.equal(restored.recall('zal')[0].kind,'helped_neighbor');
  assert.equal(restored.recall('zal')[0].targetId,'rudabeh');
});
test('invalid characters, turns and saves are rejected', () => {
  const store = createMemoryStore(characters);
  assert.throws(()=>store.remember(event({observerId:'unknown'})),/Unknown character/);
  assert.throws(()=>store.remember(event({turn:-1})),/Invalid turn/);
  assert.throws(()=>store.remember(event({salience:6})),/Invalid salience/);
  assert.throws(()=>restoreMemoryStore(characters,{version:99,memories:[]}),/Unsupported/);
  assert.throws(()=>store.recall('zal',{unsupported:true}),/Unsupported memory filter/);
});
test('memories remain factual observations and do not modify social scores', () => {
  const store = createMemoryStore(characters);
  store.remember(event({kind:'betrayal',salience:5}));
  assert.equal(store.recall('zal')[0].kind,'betrayal');
  assert.equal('trust' in store.recall('zal')[0],false);
});
