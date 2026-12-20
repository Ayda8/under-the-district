'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createCafeScene}=require('../playable/cafe-scene.cjs');

test('intro shows neutral modern dialogue and three choices',()=>{
 const s=createCafeScene(),v=s.view();
 assert.equal(v.stage,'intro');assert.equal(v.choices.length,3);
 assert.match(v.dialogue,/راه خونه/);
 assert.equal(v.memories.length,0);
});
test('peaceful choice changes trust and unlocks remembered dialogue',()=>{
 const s=createCafeScene();assert.equal(s.choose('calm'),true);
 const v=s.view();assert.equal(v.relationship.trust,25);
 assert.equal(v.memories[0].kind,'peace_offering');
 assert.match(v.dialogue,/بیا بشین/);
 assert.equal(v.choices.length,0);
});
test('hostile choice changes hostility and response',()=>{
 const s=createCafeScene();s.choose('challenge');
 const v=s.view();assert.equal(v.relationship.hostility,35);
 assert.match(v.dialogue,/اسم پدرت/);
});
test('honest apology opens the high-trust response',()=>{
 const s=createCafeScene();s.choose('honest');
 const v=s.view();assert.equal(v.relationship.trust,65);
 assert.match(v.dialogue,/از اول شروع/);
});
test('save and restore preserves selected response and rejects duplicate choices',()=>{
 const s=createCafeScene();s.choose('calm');
 const restored=createCafeScene(JSON.parse(JSON.stringify(s.snapshot())));
 assert.deepEqual(restored.view(),s.view());
 assert.equal(restored.choose('challenge'),false);
});
test('unknown choices and malformed save are rejected',()=>{
 const s=createCafeScene();assert.throws(()=>s.choose('not-a-choice'),/Unknown cafe choice/);
 assert.throws(()=>createCafeScene({version:2}),/Unsupported cafe save/);
});
