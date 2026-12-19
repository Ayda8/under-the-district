# Development roadmap

## Milestone 1 — Foundation
- [x] Record initial design and lore boundaries.
- [ ] Verify initial genealogy against primary text.
- [ ] Define character and relationship schemas with stable IDs.
- [ ] Extract a pure game-state transition engine and preserve existing tests.
- [ ] Add relationship, promise and memory tests.

## Milestone 2 — Return to Siahsang
- [ ] Build a playable prologue and one neighborhood quest.
- [ ] Implement a discoverable family archive.
- [ ] Implement independent legacy progression.
- [ ] Add local save/load with schema versioning.
- [ ] Test branching outcomes, keyboard access and mobile layout.

## Milestone 3 — Living neighborhood
- [ ] Add faction reputation, time progression and NPC schedules.
- [ ] Prototype exploration and combat before selecting a rendering framework.
- [ ] Expand story only after playtesting the vertical slice.

## Later
Evaluate TypeScript migration, React/Phaser, server persistence and AI dialogue according to demonstrated needs. No backend or database dependency is required for milestone 1.

## Acceptance criteria for the first engine change
Existing demo behavior remains intact; state transitions are deterministic and independently testable; disabled actions cannot mutate state; relationship effects are traceable; no hidden lore is exposed by the player-facing archive.
