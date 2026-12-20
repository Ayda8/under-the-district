# First playable: Cafe meeting

This is a small browser-playable narrative prototype. It deliberately keeps the previous three-day demo intact.

## Run locally

Requires Node.js 22+ and npm:

```sh
npm install
npm run build:cafe
```

Then serve the repository root with any static HTTP server and open `/playable/`. Do not open the HTML as a `file://` URL because browser module/build and storage behavior should be tested over HTTP.

## What works

- Three authored modern Persian responses for Rostam.
- Each response creates one witnessed event: Bijan remembers it and his directional relationship values change.
- The dialogue engine selects Bijan's next line from that memory and relationship.
- Save/load uses browser localStorage for this local prototype; it is not cloud sync or a secure production save system.
- The page includes a link back to the original three-day demo.

## Art and scope

The scene uses the existing night district concept image as a temporary background. Character portraits and final cafe environment art have not been integrated. This is a 2D narrative prototype, not the final 3D game.

## Tests

`npm test` runs the existing domain tests plus the cafe scene integration tests. CI builds the browser bundle so missing imports or bundling failures are caught.
