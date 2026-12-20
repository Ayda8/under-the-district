'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createEventBehaviorEngine, restoreEventBehaviorEngine} = require('../src/domain/event-behavior.cjs');

const characters = ['rostam', 'zal', 'rudabeh', 'zahhak'];
const event = {
  id: 'betrayal-1', kind: 'betrayal', actorId: 'rostam', turn: 8,
  observations: [
    {observerId: 'zal', salience: 5, socialDelta: {trust: -40, hostility: 30}},
    {observerId: 'rudabeh', salience: 3, socialDelta: {fear: 15}}
  ]
};

test('JSON round-trip restores memories, directional relationships and event IDs', () => {
  const original = createEventBehaviorEngine(characters);
  original.process(event);
  const saved = JSON.parse(JSON.stringify(original.snapshot()));
  const restored = restoreEventBehaviorEngine(characters, saved);
  assert.deepEqual(restored.snapshot(), saved);
  assert.equal(restored.recall('zal')[0].kind, 'betrayal');
  assert.equal(restored.relationship('zal', 'rostam').hostility, 30);
  assert.equal(restored.relationship('rostam', 'zal').hostility, 0);
  assert.deepEqual(restored.process(event), {applied: false, rememberedBy: []});
  assert.equal(restored.relationship('zal', 'rostam').hostility, 30);
});

test('the restored game processes new events normally', () => {
  const engine = createEventBehaviorEngine(characters);
  engine.process(event);
  const restored = restoreEventBehaviorEngine(characters, engine.snapshot());
  assert.equal(restored.process({
    id:'help-2', kind:'help', actorId:'rostam', turn:9,
    observations:[{observerId:'zal',salience:4,socialDelta:{trust:20,hostility:-10}}]
  }).applied,true);
  assert.equal(restored.relationship('zal','rostam').trust,20);
  assert.equal(restored.relationship('zal','rostam').hostility,20);
  assert.equal(restored.recall('zal').length,2);
});

test('rejects duplicate event IDs and unsupported save versions', () => {
  const s = createEventBehaviorEngine(characters).snapshot();
  assert.throws(()=>restoreEventBehaviorEngine(characters,{...s,version:2}),/Unsupported event save/);
  assert.throws(()=>restoreEventBehaviorEngine(characters,{...s,appliedEventIds:['e','e']}),/Invalid applied event ID/);
});

test('rejects invalid relationship values and duplicate relationships', () => {
  const engine = createEventBehaviorEngine(characters);
  engine.process(event);
  const s = engine.snapshot();
  const tampered = JSON.parse(JSON.stringify(s));
  tampered.social[0].metrics.hostility = 200;
  assert.throws(()=>restoreEventBehaviorEngine(characters,tampered),/Invalid social scores/);
  assert.throws(()=>restoreEventBehaviorEngine(characters,{...s,social:[...s.social,s.social[0]]}),/Duplicate social relationship/);
  const unknown = JSON.parse(JSON.stringify(s));
  unknown.social[0].to='intruder';
  assert.throws(()=>restoreEventBehaviorEngine(characters,unknown),/Invalid social save/);
});

test('rejects orphaned and forged memory observation IDs', () => {
  const engine = createEventBehaviorEngine(characters);
  engine.process(event);
  const save = engine.snapshot();
  const orphan = JSON.parse(JSON.stringify(save));
  orphan.appliedEventIds = [];
  assert.throws(()=>restoreEventBehaviorEngine(characters,orphan),/Memory refers to unknown event/);
  const forged = JSON.parse(JSON.stringify(save));
  forged.memory.memories[0].id = 'forged';
  assert.throws(()=>restoreEventBehaviorEngine(characters,forged),/Invalid observation identity/);
});

test('rejects memory limits that would silently discard saved observations', () => {
  const engine = createEventBehaviorEngine(characters);
  engine.process(event);
  const s = engine.snapshot();
  // Two observations for one observer are necessary to test retention overflow.
  engine.process({id:'help-2', kind:'help', actorId:'rostam', turn:9,
    observations:[{observerId:'zal',salience:2}]});
  const large = engine.snapshot();
  const modified = JSON.parse(JSON.stringify(large));
  modified.memory.maxMemoriesPerObserver = 1;
  assert.throws(()=>restoreEventBehaviorEngine(characters,modified),/retention overflow/);
});
