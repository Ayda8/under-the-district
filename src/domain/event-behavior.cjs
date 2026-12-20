'use strict';

const {createMemoryStore} = require('./memory.cjs');
const {createSocialState, METRICS} = require('./social-state.cjs');

// Events declare who witnessed them and their authored social effects.
// No guesses about NPC knowledge or feelings are made by this engine.
function createEventBehaviorEngine(characterIds, options = {}) {
  if (!Array.isArray(characterIds) || characterIds.some(id => typeof id !== 'string' || !id)) {
    throw new Error('Invalid character IDs');
  }
  const ids = new Set(characterIds);
  if (ids.size !== characterIds.length) throw new Error('Duplicate character ID');
  const memory = createMemoryStore(characterIds, options.memory);
  const social = createSocialState(characterIds);
  const applied = new Set();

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

module.exports = {createEventBehaviorEngine};
