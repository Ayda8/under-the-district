# NPC Memory Engine v1

A lightweight, deterministic **prototype** for recording NPC observations independently of the final 3D engine.

- `remember({ id, observerId, actorId, kind, turn, salience, targetId? })`: registers one observation.
- `recall(observerId, { actorId?, kind?, sinceTurn? })`: reads memories visible to that NPC, newest turn first.
- `snapshot()` and `restoreMemoryStore(characterIds, save)`: portable JSON save data (version 1).
- Salience 1–5 controls retention priority; the default limit is 100 observations per NPC.
- Use an **observation ID** unique per observer (e.g. `theft-17:zal`); IDs are deduplicated while retained.

Memory is an explicit event log, **not an AI model**. It does not infer what an NPC knows, invent observations, automatically change trust, or generate dialogue. Game systems must explicitly decide who witnessed an event and how that event affects gameplay. `turn` is a nonnegative game turn, not real time. Character IDs must be loaded from the story catalog.

Design constraints: save files must be validated before loading in a production build; runtime memory may contain spoilers and must not be sent wholesale to players. Port or share this data contract when selecting Unreal/Unity. Current module uses Node/CommonJS to fit the existing prototype.

Run with `node --test test/*.test.cjs`.
