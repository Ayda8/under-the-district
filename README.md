# SIAHSANG | سیاه‌سنگ

![Siahsang — Under the District](docs/branding/hero.svg)

### Under the District

> Every district hides something.

A Persian urban dark-fantasy narrative RPG in development, set in a fictional Tehran-inspired neighborhood. Rudabeh seeks her estranged son Rostam as Zahhak returns and the consequences of Zal's ancient pact threaten their home.

## The world

An original modern adaptation inspired by the Shahnameh, rather than a retelling of the epic. Explore the [lore and adaptation boundaries](docs/siahsang/LORE.md).

## First playable — Cafe meeting

A separate 2D narrative prototype explores Rostam and Bijan's encounter through three authored Persian responses, witnessed events, NPC memory, directional relationships and context-dependent dialogue. Local browser saves are supported. See the [playable guide](playable/README.md) for setup.

## Narrative systems

```mermaid
flowchart LR
  Choice[Player choice] --> Event[Witnessed event]
  Event --> Memory[NPC memory]
  Event --> Relationship[Directional relationships]
  Memory --> Dialogue[Dialogue selection]
  Relationship --> Dialogue
```

Explore the design documents for [NPC memory](docs/siahsang/NPC_MEMORY.md), [event behavior](docs/siahsang/EVENT_BEHAVIOR.md), and [dynamic dialogue](docs/siahsang/DYNAMIC_DIALOGUE.md). Domain modules and automated tests are present in the repository; this diagram describes the cafe prototype's documented flow, not a completed game engine.

## Visual direction

Contemporary Iranian life, historic architecture, Shahnameh-inspired motifs, modern clothing, warm daylight and mysterious nights. The approved day/night concept images establish the visual direction.

![Siahsang by day](assets/concept-art/siahsang/district-day.webp)

![Siahsang by night](assets/concept-art/siahsang/district-night.webp)

 See the [art direction](assets/concept-art/siahsang/README.md).


## Rostam — approved character concept V1

![Rostam character concept](assets/concept-art/siahsang/Rostam_%20Hero%20of%20SiahSang.png)

Approved AI-generated visual reference for the protagonist: muscular build, light golden-brown hair, light hazel eyes and Persian-inspired costume details. This is concept art, not a final game model or gameplay screenshot.


## Zal — character concept V1 (review candidate)

![Zal character concept](assets/concept-art/siahsang/Zal_%20Under%20the%20District%20Character%20Collage.png)

AI-generated visual concept of Zal, Rostam's father, with silver-white hair, Simurgh-inspired feather motifs and an imposing elder presence. This artwork is a review candidate rather than a finalized game model. Its costume and age are subject to art-direction approval.


## Rudabeh — approved character concept V1

![Rudabeh character concept](assets/concept-art/siahsang/Rodabeh_%20Under%20the%20District%20Character%20Board.png)

Approved AI-generated reference for Rostam's mother: a mature woman around fifty, brown eyebrows, hazel-green eyes, subtly silver-streaked hair, a knowing playful expression, modern Persian-inspired aristocratic clothing, and restrained serpent imagery referencing her ancestry. Her guiding line is “خون من، سرنوشت من نیست.” This image is concept art rather than in-game footage or a finished character model.


## Zahhak — antagonist concept dossier V1

![Zahhak character dossier](assets/concept-art/siahsang/Zahhak_%20Under%20the%20District%20Dossier.png)

AI-generated visual concept of the main antagonist, inspired by the Shahnameh: the two serpents on his shoulders, corruption through Iblis, insatiable greed (Az), his fear of Fereydun, and imprisonment at Mount Damavand. This is concept art rather than gameplay footage or a finished character model. The narrative adaptation and exact mythological sourcing remain subject to review.


## Bijan — approved character concept V1

![Bijan character concept](assets/concept-art/siahsang/Bijan_%20A%20Cinematic%20Character%20Dossier.png)

Modern Tehran-inspired noir character concept: an independent rugged man around thirty, with tied-back dark hair, a long soft-jawed face, large dark eyes, and tailored luxurious black streetwear. Bijan is an early rival and potential close ally to Rostam; his family and motives are still being developed. This is AI-generated concept art, not final in-game character art.

## Design documents

- [Game design](docs/siahsang/GAME_DESIGN.md)
- [Lore and sources](docs/siahsang/LORE.md)
- [Development roadmap](docs/siahsang/ROADMAP.md)

## Current playable prototype

![Original prototype district at dusk](assets/district-at-dusk.webp)

The existing three-day browser demo predates the Siahsang story and remains playable while the new game is developed.

## Play the three-day demo

[Download the repository](https://github.com/Ayda8/under-the-district/archive/refs/heads/main.zip), extract it, and open `index.html` in your browser. No installation, build, account, or internet connection is needed once downloaded.

- Make one decision per day at the crossroads, cafe, or workshop.
- Your choices affect coins, neighborhood trust, and which options are available later.
- Open the evidence notebook to review what you actually found. The final options depend on the evidence you gathered.
- The ending shows the consequence of your final decision and lets you revisit your three-day trail.

## Test and build

```sh
npm install
npm test
npm run build:cafe
```

The repository includes tests for the original demo, character catalog, memory, relationships, dialogue, event behavior, social state, saves and cafe scene. See [CI configuration](.github/workflows/tests.yml).

## Development status

The original three-day demo and the separate cafe prototype are early playable experiments. The character and environment boards are AI-generated concept references, not finished game assets. A full 3D game is not yet implemented.

Created by [Aida Kabiri](https://github.com/Ayda8).
