# Changelog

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
