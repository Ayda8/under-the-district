'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createEventBehaviorEngine} = require('../src/domain/event-behavior.cjs');

const characters = ['rostam', 'zal', 'rudabeh', 'zahhak'];
const betrayal = (overrides = {}) => ({
  id: 'secret-exposed-1', kind: 'betrayal', actorId: 'rostam', turn: 4,
  observations: [
    {observerId: 'zal', salience: 5, socialDelta: {trust: -30, hostility: 20}},
    {observerId: 'rudabeh', salience: 3, socialDelta: {fear: 10}}
  ],
  ...overrides
});

test('one event updates witnessed memories and directional social relationships', () => {
  const engine = createEventBehaviorEngine(characters);
  assert.deepEqual(engine.process(betrayal()), {applied:true,rememberedBy:['zal','rudabeh']});
  assert.equal(engine.recall('zal',{actorId:'rostam'})[0].kind,'betrayal');
  assert.equal(engine.recall('rudabeh').length,1);
  assert.deepEqual(engine.recall('zahhak'),[]);
  assert.equal(engine.relationship('zal','rostam').hostility,20);
  assert.equal(engine.relationship('rudabeh','rostam').fear,10);
  assert.equal(engine.relationship('rostam','zal').hostility,0);
});
test('replaying the same event never repeats social effects', () => {
  const engine = createEventBehaviorEngine(characters);
  engine.process(betrayal());
  assert.deepEqual(engine.process(betrayal()), {applied:false,rememberedBy:[]});
  assert.equal(engine.relationship('zal','rostam').hostility,20);
  assert.equal(engine.recall('zal').length,1);
});
test('invalid observations do not produce partial updates', () => {
  const engine = createEventBehaviorEngine(characters);
  const bad = betrayal({observations:[
    {observerId:'zal',salience:5,socialDelta:{trust:10}},
    {observerId:'rudabeh',salience:2,socialDelta:{unsupported:4}}
  ]});
  assert.throws(()=>engine.process(bad),/Invalid social delta/);
  assert.deepEqual(engine.recall('zal'),[]);
  assert.equal(engine.relationship('zal','rostam').trust,0);
});
test('duplicate witnesses, invalid IDs and self-effects are rejected', () => {
  const engine = createEventBehaviorEngine(characters);
  assert.throws(()=>engine.process(betrayal({actorId:'unknown'})),/Unknown character/);
  assert.throws(()=>engine.process(betrayal({observations:[
    {observerId:'zal',salience:2},{observerId:'zal',salience:3}
  ]})),/Duplicate observer/);
  assert.throws(()=>engine.process(betrayal({observations:[
    {observerId:'rostam',salience:3,socialDelta:{trust:2}}
  ]})),/Cannot apply social effect to self/);
});
test('snapshots expose separate memory, event and social state', () => {
  const engine = createEventBehaviorEngine(characters);
  engine.process(betrayal());
  const snap = engine.snapshot();
  assert.equal(snap.version,1);
  assert.deepEqual(snap.appliedEventIds,['secret-exposed-1']);
  assert.equal(snap.memory.memories.length,2);
  assert.equal(snap.social.length,2);
  snap.social[0].metrics.hostility=99;
  assert.equal(engine.relationship('zal','rostam').hostility,20);
});
