'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createEventBehaviorEngine} = require('../src/domain/event-behavior.cjs');
const {createDialogueEngine} = require('../src/domain/dialogue.cjs');

const characters=['rostam','bijan','zal'];
const lines=[
 {id:'bijan-neutral',speakerId:'bijan',listenerId:'rostam',priority:0,text:'باز اومدی محله؟'},
 {id:'bijan-angry',speakerId:'bijan',listenerId:'rostam',priority:10,
  when:{memoryKind:'betrayal',minHostility:20},text:'هنوز یادم نرفته چی کار کردی.'},
 {id:'bijan-close',speakerId:'bijan',listenerId:'rostam',priority:8,
  when:{minTrust:60},text:'پشتت هستم، رفیق.'}
];
test('returns authored neutral line before events',()=>{
 const e=createEventBehaviorEngine(characters);
 assert.equal(createDialogueEngine(e,lines).select('bijan','rostam').id,'bijan-neutral');
});
test('memory and hostility select different modern dialogue',()=>{
 const e=createEventBehaviorEngine(characters);
 e.process({id:'ev-1',kind:'betrayal',actorId:'rostam',turn:1,
  observations:[{observerId:'bijan',salience:5,socialDelta:{hostility:30}}]});
 assert.equal(createDialogueEngine(e,lines).select('bijan','rostam').id,'bijan-angry');
 assert.equal(createDialogueEngine(e,lines).select('rostam','bijan'),null);
});
test('friendship conditions use directional trust',()=>{
 const e=createEventBehaviorEngine(characters);
 e.process({id:'ev-2',kind:'helped_friend',actorId:'rostam',turn:2,
  observations:[{observerId:'bijan',salience:4,socialDelta:{trust:70}}]});
 assert.equal(createDialogueEngine(e,lines).select('bijan','rostam').id,'bijan-close');
});
test('invalid rules and duplicate IDs are rejected',()=>{
 const e=createEventBehaviorEngine(characters);
 assert.throws(()=>createDialogueEngine(e,[lines[0],lines[0]]),/Duplicate dialogue ID/);
 assert.throws(()=>createDialogueEngine(e,[{...lines[0],when:{minTrust:101}}]),/Invalid relationship condition/);
 assert.throws(()=>createDialogueEngine(e,[{...lines[0],when:{hiddenCode:true}}]),/Invalid dialogue condition/);
});
test('never returns shared references to authored lines',()=>{
 const e=createEventBehaviorEngine(characters);
 const out=createDialogueEngine(e,lines).select('bijan','rostam');
 out.text='hacked';
 assert.equal(createDialogueEngine(e,lines).select('bijan','rostam').text,'باز اومدی محله؟');
});
