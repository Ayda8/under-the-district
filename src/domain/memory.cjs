'use strict';

// A deterministic per-character memory log. All turns are game turns, not wall-clock time.
const SAVE_VERSION = 1;

function createMemoryStore(characterIds, options = {}) {
  if (!Array.isArray(characterIds) || characterIds.some(id => typeof id !== 'string' || !id)) {
    throw new Error('Invalid character IDs');
  }
  const ids = new Set(characterIds);
  if (ids.size !== characterIds.length) throw new Error('Duplicate character ID');
  const limit = options.maxMemoriesPerObserver === undefined ? 100 : options.maxMemoriesPerObserver;
  if (!Number.isSafeInteger(limit) || limit < 1) throw new Error('Invalid memory limit');

  const memories = new Map(characterIds.map(id => [id, []]));
  const knownEvents = new Set();

  function requireCharacter(id) {
    if (!ids.has(id)) throw new Error('Unknown character: ' + id);
  }
  function validate(entry) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error('Invalid memory');
    const {id, observerId, actorId, kind, turn, salience, targetId} = entry;
    if (typeof id !== 'string' || !id || typeof kind !== 'string' || !kind) throw new Error('Invalid memory identifier or kind');
    requireCharacter(observerId);
    requireCharacter(actorId);
    if (targetId !== undefined && targetId !== null) requireCharacter(targetId);
    if (!Number.isSafeInteger(turn) || turn < 0) throw new Error('Invalid turn');
    if (!Number.isSafeInteger(salience) || salience < 1 || salience > 5) throw new Error('Invalid salience');
  }
  function copy(entry) {
    return {
      id: entry.id, observerId: entry.observerId, actorId: entry.actorId,
      kind: entry.kind, turn: entry.turn, salience: entry.salience,
      ...(entry.targetId == null ? {} : {targetId: entry.targetId})
    };
  }
  function remember(entry) {
    validate(entry);
    // IDs identify one observation; repeated ingestion of the same ID is never counted twice.
    if (knownEvents.has(entry.id)) return false;
    const saved = copy(entry);
    const list = memories.get(saved.observerId);
    list.push(saved);
    knownEvents.add(saved.id);
    // Retain the most salient; for equal salience evict oldest turn, then earliest insertion.
    if (list.length > limit) {
      let evict = 0;
      for (let i = 1; i < list.length; i++) {
        if (list[i].salience < list[evict].salience ||
            (list[i].salience === list[evict].salience && list[i].turn < list[evict].turn)) evict = i;
      }
      const removed = list.splice(evict, 1)[0];
      knownEvents.delete(removed.id);
    }
    return true;
  }
  function recall(observerId, filter = {}) {
    requireCharacter(observerId);
    if (!filter || typeof filter !== 'object' || Array.isArray(filter)) throw new Error('Invalid filter');
    const allowed = new Set(['actorId', 'kind', 'sinceTurn']);
    if (Object.keys(filter).some(key => !allowed.has(key))) throw new Error('Unsupported memory filter');
    if (filter.actorId !== undefined) requireCharacter(filter.actorId);
    if (filter.kind !== undefined && typeof filter.kind !== 'string') throw new Error('Invalid kind filter');
    if (filter.sinceTurn !== undefined && (!Number.isSafeInteger(filter.sinceTurn) || filter.sinceTurn < 0)) throw new Error('Invalid turn filter');
    return memories.get(observerId)
      .filter(e => (filter.actorId === undefined || e.actorId === filter.actorId) &&
                   (filter.kind === undefined || e.kind === filter.kind) &&
                   (filter.sinceTurn === undefined || e.turn >= filter.sinceTurn))
      .sort((a,b) => b.turn - a.turn || b.salience - a.salience)
      .map(copy);
  }
  function snapshot() {
    return {
      version: SAVE_VERSION,
      maxMemoriesPerObserver: limit,
      memories: characterIds.flatMap(id => memories.get(id).map(copy))
    };
  }
  return Object.freeze({remember, recall, snapshot});
}

function restoreMemoryStore(characterIds, save) {
  if (!save || typeof save !== 'object' || Array.isArray(save) ||
      save.version !== SAVE_VERSION || !Array.isArray(save.memories)) throw new Error('Unsupported memory save');
  const store = createMemoryStore(characterIds, {maxMemoriesPerObserver: save.maxMemoriesPerObserver});
  for (const entry of save.memories) {
    if (!store.remember(entry)) throw new Error('Duplicate memory in save');
  }
  return store;
}

module.exports = {createMemoryStore, restoreMemoryStore, SAVE_VERSION};
