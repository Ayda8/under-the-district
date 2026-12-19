'use strict';
const METRICS = Object.freeze(['trust','fear','respect','loyalty','hostility','affection']);
function createSocialState(characterIds) {
  const ids = new Set(characterIds);
  const records = new Map();
  function key(from,to) {
    if (!ids.has(from) || !ids.has(to) || from === to) throw new Error('Invalid social relationship');
    return JSON.stringify([from,to]);
  }
  function get(from,to) {
    return {...(records.get(key(from,to)) || Object.fromEntries(METRICS.map(m => [m,0])))};
  }
  function apply(from,to,delta) {
    const k = key(from,to);
    if (!delta || typeof delta !== 'object' || Array.isArray(delta)) throw new Error('Invalid delta');
    const next = get(from,to);
    for (const [metric,value] of Object.entries(delta)) {
      if (!METRICS.includes(metric) || !Number.isSafeInteger(value)) throw new Error('Invalid metric delta');
      next[metric] = Math.max(0,Math.min(100,next[metric]+value));
    }
    records.set(k,next);
    return {...next};
  }
  function snapshot() {
    return [...records].map(([k,metrics]) => {
      const [from,to] = JSON.parse(k);
      return {from,to,metrics:{...metrics}};
    });
  }
  return Object.freeze({get,apply,snapshot});
}
module.exports = {createSocialState,METRICS};
