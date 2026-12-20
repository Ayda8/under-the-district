'use strict';

// Authored dialogue only: this module never generates text or sends data to an AI.
function createDialogueEngine(eventEngine, lines) {
  if (!eventEngine || typeof eventEngine.recall !== 'function' ||
      typeof eventEngine.relationship !== 'function') throw new Error('Invalid event engine');
  if (!Array.isArray(lines)) throw new Error('Dialogue lines must be an array');
  const ids = new Set();
  for (const line of lines) {
    if (!line || typeof line !== 'object' || Array.isArray(line) ||
        typeof line.id !== 'string' || !line.id ||
        typeof line.speakerId !== 'string' || !line.speakerId ||
        typeof line.listenerId !== 'string' || !line.listenerId ||
        typeof line.text !== 'string' || !line.text.trim() ||
        !Number.isSafeInteger(line.priority || 0)) throw new Error('Invalid dialogue line');
    if (ids.has(line.id)) throw new Error('Duplicate dialogue ID');
    ids.add(line.id);
    if (line.when !== undefined) {
      if (!line.when || typeof line.when !== 'object' || Array.isArray(line.when) ||
          Object.keys(line.when).some(key => !['memoryKind','minTrust','maxTrust','minHostility','maxHostility'].includes(key))) {
        throw new Error('Invalid dialogue condition');
      }
      for (const [k,v] of Object.entries(line.when)) {
        if (k === 'memoryKind') {
          if (typeof v !== 'string' || !v) throw new Error('Invalid memory condition');
        } else if (!Number.isSafeInteger(v) || v < 0 || v > 100) {
          throw new Error('Invalid relationship condition');
        }
      }
    }
  }
  function select(speakerId, listenerId) {
    if (typeof speakerId !== 'string' || typeof listenerId !== 'string') throw new Error('Invalid dialogue participants');
    // Call the domain engine to enforce known character IDs even when no lines match.
    const relation = eventEngine.relationship(speakerId, listenerId);
    const memory = eventEngine.recall(speakerId,{actorId:listenerId});
    const matches = lines.filter(line => {
      if (line.speakerId !== speakerId || line.listenerId !== listenerId) return false;
      const w = line.when || {};
      return (w.memoryKind === undefined || memory.some(e => e.kind === w.memoryKind)) &&
        (w.minTrust === undefined || relation.trust >= w.minTrust) &&
        (w.maxTrust === undefined || relation.trust <= w.maxTrust) &&
        (w.minHostility === undefined || relation.hostility >= w.minHostility) &&
        (w.maxHostility === undefined || relation.hostility <= w.maxHostility);
    });
    matches.sort((a,b)=>(b.priority || 0)-(a.priority || 0) || a.id.localeCompare(b.id,'en'));
    if (!matches.length) return null;
    const chosen = matches[0];
    return {id:chosen.id,speakerId,listenerId,text:chosen.text};
  }
  return Object.freeze({select});
}
module.exports = {createDialogueEngine};
