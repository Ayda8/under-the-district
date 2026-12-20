'use strict';

const {createMemoryStore, restoreMemoryStore} = require('./memory.cjs');
const {createSocialState, METRICS} = require('./social-state.cjs');

// Events declare who witnessed them and their authored social effects.
// No guesses about NPC knowledge or feelings are made by this engine.
function createEventBehaviorEngine(characterIds, options = {}) {
  if (!Array.isArray(characterIds) || characterIds.some(id => typeof id !== 'string' || !id)) {
    throw new Error('Invalid character IDs');
  }
  const ids = new Set(characterIds);
  if (ids.size !== characterIds.length) throw new Error('Duplicate character ID');
  const save = options.save;
  if (save !== undefined) validateSave(characterIds, save);
  const memory = save ? restoreMemoryStore(characterIds, save.memory) : createMemoryStore(characterIds, options.memory);
  const social = createSocialState(characterIds);
  if (save) {
    for (const entry of save.social) social.apply(entry.from, entry.to, entry.metrics);
  }
  const applied = new Set(save ? save.appliedEventIds : []);

  function requireId(id) {
    if (!ids.has(id)) throw new Error('Unknown character: ' + id);
  }

  function validate(event) {
    if (!event || typeof event !== 'object' || Array.isArray(event)) throw new Error('Invalid event');
    if (typeof event.id !== 'string' || !event.id ||
        typeof event.kind !== 'string' || !event.kind) throw new Error('Invalid event id or kind');
    requireId(event.actorId);
    if (!Number.isSafeInteger(event.turn) || event.turn < 0) throw new Error('Invalid game turn');
    if (event.targetId != null) requireId(event.targetId);
    if (!Array.isArray(event.observations)) throw new Error('Observations must be an array');

    const observers = new Set();
    for (const observation of event.observations) {
      if (!observation || typeof observation !== 'object' || Array.isArray(observation)) {
        throw new Error('Invalid observation');
      }
      requireId(observation.observerId);
      if (observers.has(observation.observerId)) throw new Error('Duplicate observer');
      observers.add(observation.observerId);
      if (!Number.isSafeInteger(observation.salience) ||
          observation.salience < 1 || observation.salience > 5) throw new Error('Invalid salience');
      const delta = observation.socialDelta || {};
      if (!delta || typeof delta !== 'object' || Array.isArray(delta)) throw new Error('Invalid social delta');
      if (observation.observerId === event.actorId && Object.keys(delta).length) {
        throw new Error('Cannot apply social effect to self');
      }
      for (const [metric, value] of Object.entries(delta)) {
        if (!METRICS.includes(metric) || !Number.isSafeInteger(value)) {
          throw new Error('Invalid social delta');
        }
      }
    }
  }

  function process(event) {
    // All domain validation occurs before state mutation.
    validate(event);
    if (applied.has(event.id)) return {applied: false, rememberedBy: []};

    const rememberedBy = [];
    for (const observation of event.observations) {
      const observerId = observation.observerId;
      const saved = memory.remember({
        id: JSON.stringify([event.id, observerId]),
        observerId,
        actorId: event.actorId,
        targetId: event.targetId,
        kind: event.kind,
        turn: event.turn,
        salience: observation.salience
      });
      if (!saved) throw new Error('Memory ID collision');
      rememberedBy.push(observerId);
      if (Object.keys(observation.socialDelta || {}).length) {
        social.apply(observerId, event.actorId, observation.socialDelta);
      }
    }
    applied.add(event.id);
    return {applied: true, rememberedBy};
  }

  return Object.freeze({
    process,
    recall: (observerId, filter) => memory.recall(observerId, filter),
    relationship: (from, to) => social.get(from, to),
    snapshot: () => ({
      version: 1,
      appliedEventIds: [...applied],
      memory: memory.snapshot(),
      social: social.snapshot()
    })
  });
}

// Validate the full save before constructing/restoring state. Never trust a save's scores.
function validateSave(characterIds, save) {
  if (!save || typeof save !== 'object' || Array.isArray(save) ||
      save.version !== 1 || !Array.isArray(save.appliedEventIds) ||
      !Array.isArray(save.social) || !save.memory) throw new Error('Unsupported event save');

  const ids = new Set(characterIds);
  const seenEvents = new Set();
  for (const id of save.appliedEventIds) {
    if (typeof id !== 'string' || !id || seenEvents.has(id)) throw new Error('Invalid applied event ID');
    seenEvents.add(id);
  }

  // This separately validates character references, event observations and retention limits.
  const restored = restoreMemoryStore(characterIds, save.memory);
  if (restored.snapshot().memories.length !== save.memory.memories.length) {
    throw new Error('Invalid memory save: retention overflow');
  }
  for (const observation of save.memory.memories) {
    let identity;
    try { identity = JSON.parse(observation.id); } catch { throw new Error('Invalid observation identity'); }
    if (!Array.isArray(identity) || identity.length !== 2 ||
        identity[1] !== observation.observerId || !seenEvents.has(identity[0])) {
      throw new Error('Memory refers to unknown event');
    }
  }

  const seenRelationships = new Set();
  for (const entry of save.social) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
        !ids.has(entry.from) || !ids.has(entry.to) || entry.from === entry.to ||
        !entry.metrics || typeof entry.metrics !== 'object' || Array.isArray(entry.metrics)) {
      throw new Error('Invalid social save');
    }
    const key = JSON.stringify([entry.from, entry.to]);
    if (seenRelationships.has(key)) throw new Error('Duplicate social relationship');
    seenRelationships.add(key);
    if (Object.keys(entry.metrics).length !== METRICS.length ||
        METRICS.some(metric => !Number.isSafeInteger(entry.metrics[metric]) ||
          entry.metrics[metric] < 0 || entry.metrics[metric] > 100)) {
      throw new Error('Invalid social scores');
    }
  }
}

function restoreEventBehaviorEngine(characterIds, save) {
  return createEventBehaviorEngine(characterIds, {save});
}

module.exports = {createEventBehaviorEngine, restoreEventBehaviorEngine};
