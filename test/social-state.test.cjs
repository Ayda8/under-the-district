const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createSocialState} = require('../src/domain/social-state.cjs');
const state = () => createSocialState(['zal','rostam','rudabeh']);
test('social relationships are directional and independent',()=>{
 const s=state(); s.apply('zal','rostam',{trust:40,fear:20});
 assert.equal(s.get('zal','rostam').trust,40);
 assert.equal(s.get('zal','rostam').fear,20);
 assert.equal(s.get('rostam','zal').trust,0);
});
test('scores are clamped',()=>{
 const s=state(); s.apply('zal','rostam',{trust:150,fear:-20});
 assert.equal(s.get('zal','rostam').trust,100);
 assert.equal(s.get('zal','rostam').fear,0);
});
test('invalid updates are atomic',()=>{
 const s=state();
 assert.throws(()=>s.apply('zal','rostam',{trust:20,unknown:1}));
 assert.equal(s.get('zal','rostam').trust,0);
 assert.throws(()=>s.get('zal','missing'));
 assert.throws(()=>s.get('zal','zal'));
});
test('returned records cannot mutate internal state',()=>{
 const s=state(); s.apply('zal','rostam',{trust:10}).trust=99;
 s.snapshot()[0].metrics.trust=99;
 assert.equal(s.get('zal','rostam').trust,10);
});
