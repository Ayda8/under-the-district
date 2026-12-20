# Dynamic dialogue prototype

Selects **authored, modern colloquial Persian** dialogue based on NPC memories and directional social relationships. This is intentionally a deterministic rule engine, **not AI-generated dialogue**.

`createDialogueEngine(eventBehaviorEngine, lines).select(speakerId, listenerId)` returns one matching line or `null`. Each authored line has `id`, `speakerId`, `listenerId`, `text`, optional integer `priority` and optional `when` conditions:

- `memoryKind`: the speaker remembers an event of that kind involving the listener as actor.
- `minTrust` / `maxTrust`: bounds on speaker trust toward listener.
- `minHostility` / `maxHostility`: bounds on speaker hostility toward listener.

Higher priority wins; ties are broken by ID. Lines remain in a separate authoring dataset; no player-private memory data is exposed in dialogue API output. The authored lines in tests are **mechanics examples**, not canon.

## Urban fantasy guardrail

Normal neighborhood dialogue is contemporary, not archaic or courtly. Shahnameh language is reserved for rare supernatural scenes. Modern props and settings remain part of the world.

## Limitations

This prototype does not implement conversation state, localized branching choices, quest gates, cinematic timing, voice acting, scripting, data validation beyond rule fields, or real-time integration with Unreal/Unity. Character IDs are supplied by the existing game catalog plus future additions such as Bijan. Build and localization workflows come later.
