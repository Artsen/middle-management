# Changelog

## 8.1.1

- Use the published npm package in the quick start. Link the version badge to npm and include checksums for offline installs.
- Show the pinned version for each CDN in Configure. Test both labels alongside the generated snippets.
- Keep the renderer, character art and playback API identical to 8.1.0.

## 8.1.0

- License both the code and the six characters under [MIT](LICENSE). Include notices with scripts and exported playground artwork.
- Rename the package to `middle-management`. Replace the old scoped prefix in imports. Existing animation calls and the 300 performances stay unchanged.
- Add [four live event demos](README.md#try-it-now), an offline script archive, versioned CDN examples and links from live previews to **Configure**.
- Add a manual, release-gated GitHub Actions workflow for npm trusted publishing. Track distribution status in the [roadmap](ROADMAP.md#v81--public-launch).

## 8.0.0

- Added [one-character imports](docs/api.md#single-character-imports) in ESM, CommonJS and classic browser formats with TypeScript declarations. Each one includes all 50 actions and 14 event presets.
- Added optional [Web Component, React and Vue bindings](docs/bindings.md) with shared playback, automatic teardown and reduced-motion handling. React and Vue support server rendering and hydration.
- Added [Configure](docs/gallery.md#configure) to the offline playground with six code formats, an SVG download and contrast checks. Configure the ink, fill, theme and accessible name in live or static output.
- Actors in one runtime now share a browser frame request. They keep independent animation clocks. Default frame output matches v7.0.0. Existing imports and playback calls still work.
- The [single-character scripts](docs/performance.md) reduce transfer size. The install archive grows because it includes every prebuilt format.

## 7.0.0

- Added 11 work actions, 5 reactions and 10 downtime actions to every character. The cast now has 300 loops with [50 shared beat sequences](docs/api.md#cast-and-actions).
- Added grouped controls and a **New in v7** tour to the [offline playground](index.html). Sequence steps and the local search include the full catalogue.
- Added five [action sheets](docs/gallery.md#work), 26 SVG strips and a new preview. Expanded browser, geometry, playback and package tests.
- Existing names, presets and playback calls still work. TypeScript consumers with exhaustive action maps or switches need to handle the 26 additions.

## 6.1.0

- Added [timed sequences](docs/api.md#sequences) with repeat counts, cancellation, interruption and a completion promise.
- Added [app tasks](docs/api.md#tasks) with 14 presets, progress, stalls, abort signals, retry and promise tracking. Earlier attempts cannot overwrite newer work.
- Added **Sequence** and **App events** to the [playground](index.html). Search the cast locally, replay stale replies and inspect the generated JavaScript.
- Added typed exports, browser checks, deterministic timing tests, [screenshots](docs/gallery.md#player-screenshots) and a [request example](README.md#connect-a-real-request). The 24 actions and all six character designs are unchanged.

## 6.0.0

- Added 60 performances across all six characters. The ten new actions are Searching, Sleeping, Waking, Worried, Panicking, Relieved, Crying, Confused, Celebrating and Facepalm.
- Added a ten-action tour, the `#v6` shortcut and independent action selectors in Role swap. All 24 actions are available from Live, Compare, Close-up and Play all.
- Expanded the [gallery](docs/gallery.md), TypeScript declarations, animation checks, browser checks and release preview. The [roadmap](ROADMAP.md) records future work.
- Existing v5 actions and API calls remain compatible. Consumers that exhaustively switch on the TypeScript `Action` union should handle the ten new names. The public action list grows from 14 to 24 entries.

## 5.0.0

First packaged version of the Full Cast v5 player.

- Six original SVG rigs share 14 actions. Each performer has individual timing, props and expressions.
- A character can turn left or right during playback, on a paused frame or in a standalone SVG. Existing calls keep the original direction.
- The browser script, ES module and CommonJS entry points share one renderer. The package includes TypeScript declarations.
- The offline playground supports Live, Compare, Close-up, Role swap and Play all. A separate example connects a simulated request to the Boss and Robot.
- The [gallery](docs/gallery.md) covers all 84 poses and the transitions into each action. The automated checks cover routing, interruption, artwork, accessibility preferences and package installation.
