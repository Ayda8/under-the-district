# Event & Behavior Engine (prototype v1)

Connects deterministic NPC memory to directional social scores. These systems remain independent so the design can be ported to a future 3D game engine.

`createEventBehaviorEngine(characterIds)` provides:

- `process({id, kind, actorId, targetId?, turn, observations})` where each observation is `{observerId, salience, socialDelta?}`.
- `recall(observerId, filter?)`, `relationship(from,to)` and `snapshot()`.
- Duplicate **event IDs** are ignored for the lifetime of the engine, avoiding repeated social effects.
- All declared observers, metric names, and values are validated before applying an event; only explicitly listed witnesses remember it.
- Trust/fear/etc. are clamped to 0–100 by the existing social-state engine. Negative deltas reduce a score.

**Sample:** Rostam reveals Zal's secret, Zal observes and loses 30 trust while gaining 20 hostility. Rudabeh may observe and react differently. NPCs who did not witness the event receive no memory automatically.

**Save/load (prototype):** `JSON.stringify(engine.snapshot())` exports versioned data; `restoreEventBehaviorEngine(characterIds, JSON.parse(savedText))` recreates NPC memories, directional social state, and applied-event IDs. Event replay after restoration will not double-count changes. The loader rejects unsupported versions, bad social scores, duplicate event IDs, orphan memory records, and retention overflow. Do not write untrusted saves directly into a production game without further size limits and integrity checks.\n\n**Not implemented:** automatic witnesses, dialogue generation, quest branching, a rules/config authoring system, and disk/browser save UI. Event IDs are assumed unique; transactional event integration and corruption recovery still need production hardening. Existing memory-store bounds are game-design defaults.

Run tests with `node --test test/*.test.cjs`. No Unreal/Unity runtime has been selected.
