'use strict';
const {createEventBehaviorEngine,restoreEventBehaviorEngine} = require('../src/domain/event-behavior.cjs');
const {createDialogueEngine} = require('../src/domain/dialogue.cjs');

const IDS = ['rostam','bijan','zal','rudabeh','zahhak'];
const SAVE_VERSION = 1;
const CHOICES = Object.freeze([
  {id:'calm',label:'«اومدم حرف بزنیم، نه دعوا کنیم.»',kind:'peace_offering',salience:3,delta:{trust:25,respect:10},summary:'بیژن کمی آرام‌تر می‌شود.'},
  {id:'challenge',label:'«اومدم ببینم کی فکر کرده اینجا صاحب داره.»',kind:'challenged_bijan',salience:5,delta:{hostility:35,fear:10},summary:'بیژن از تهدید رستم خوشش نمی‌آید.'},
  {id:'honest',label:'«حق داری دلخور باشی. اون موقع نباید می‌رفتم.»',kind:'honest_apology',salience:5,delta:{trust:65,respect:15},summary:'بیژن برای اولین بار به صداقت رستم فکر می‌کند.'}
]);
const LINES = [
  {id:'bijan-hostile',speakerId:'bijan',listenerId:'rostam',priority:20,when:{memoryKind:'challenged_bijan',minHostility:25},text:'«این محله با اسم پدرت نمی‌چرخه، رستم. بهتره اینو زود بفهمی.»'},
  {id:'bijan-friend',speakerId:'bijan',listenerId:'rostam',priority:15,when:{minTrust:60},text:'«هنوز باهات حساب دارم... ولی شاید بشه دوباره از اول شروع کرد.»'},
  {id:'bijan-calm',speakerId:'bijan',listenerId:'rostam',priority:10,when:{memoryKind:'peace_offering'},text:'«خوبه. اینجا به اندازه کافی دعوا داریم. بیا بشین.»'},
  {id:'bijan-neutral',speakerId:'bijan',listenerId:'rostam',priority:0,text:'«به‌به، پسر زال! چی شده، راه خونه رو یادت اومده؟»'}
];

function createCafeScene(save) {
  if (save !== undefined) {
    if (!save || typeof save !== 'object' || Array.isArray(save) ||
      save.version !== SAVE_VERSION || !['intro','outcome'].includes(save.stage) ||
      (save.choiceId !== null && !CHOICES.some(x=>x.id===save.choiceId))) {
      throw new Error('Unsupported cafe save');
    }
    if ((save.stage==='intro') !== (save.choiceId===null)) throw new Error('Inconsistent cafe stage');
    if (!save.engine || !Array.isArray(save.engine.appliedEventIds)) throw new Error('Invalid cafe engine save');
    const chosen = save.choiceId;
    if (chosen === null && save.engine.appliedEventIds.length) throw new Error('Unexpected played events');
    if (chosen !== null && (save.engine.appliedEventIds.length !== 1 ||
      save.engine.appliedEventIds[0] !== 'cafe-meeting-'+chosen)) throw new Error('Inconsistent cafe event');
  }
  const engine=save?restoreEventBehaviorEngine(IDS,save.engine):createEventBehaviorEngine(IDS);
  const dialogue=createDialogueEngine(engine,LINES);
  let stage=save?save.stage:'intro';
  let choiceId=save?save.choiceId:null;
  function choose(id) {
    if (stage!=='intro') return false;
    const c=CHOICES.find(item=>item.id===id);
    if (!c) throw new Error('Unknown cafe choice');
    engine.process({
      id:'cafe-meeting-'+c.id,kind:c.kind,actorId:'rostam',targetId:'bijan',turn:1,
      observations:[{observerId:'bijan',salience:c.salience,socialDelta:c.delta}]
    });
    stage='outcome';
    choiceId=c.id;
    return true;
  }
  function view() {
    const chosen=CHOICES.find(c=>c.id===choiceId);
    return {
      stage,choiceId,choices:stage==='intro'?CHOICES.map(({id,label})=>({id,label})):[],
      dialogue:dialogue.select('bijan','rostam').text,
      consequence:chosen?chosen.summary:null,
      relationship:engine.relationship('bijan','rostam'),
      memories:engine.recall('bijan',{actorId:'rostam'}).map(m=>({kind:m.kind,turn:m.turn}))
    };
  }
  function snapshot(){return {version:SAVE_VERSION,stage,choiceId,engine:engine.snapshot()};}
  return Object.freeze({choose,view,snapshot});
}
module.exports={createCafeScene,CHOICES};
