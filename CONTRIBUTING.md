# Working on Middle Management

Start by opening [the playground](index.html) locally. Select **Close-up** and an action, then click a beat to pause. Step through the gesture with the arrow buttons. For a timing issue, include the character, direction, action pair, speed and frame number in the report.

## Set up

Use Node.js 24 with npm. The browser player itself has no build step.

```sh
npm ci
npx playwright install chromium
npm run check
```

Set `CHROMIUM_PATH` to use an existing compatible Chromium executable. On a fresh Linux machine, `npx playwright install --with-deps chromium` also installs the necessary system packages.

## Where changes go

| Path | Responsibility |
| --- | --- |
| [middle.js](middle.js) | Artwork, rig timing, route planning, frame sampling and the browser global. |
| [index.mjs](index.mjs), [index.cjs](index.cjs), [index.d.ts](index.d.ts) | Package exports and types. Keep them aligned with [the API](docs/api.md). |
| [bindings](bindings) | Optional Web Component, React and Vue entry points and a shared playback controller. |
| [scripts/characters.cjs](scripts/characters.cjs) | Generates all files in [characters](characters) from the core and declarations. Edit the source and rebuild. |
| [index.html](index.html) | Offline playground and its playback controls. |
| [examples/request.html](examples/request.html) | Simulated application events, cancellation and request outcomes. |
| [checks](checks) | Runtime, motion, geometry, browser, type, package and documentation checks. |
| [scripts](scripts), [strips.cjs](strips.cjs) | Build the standalone demos and regenerate the visual references. |

## Animation review

1. Keep the shared action and beat names stable. Give each performer its own timing and gestures. Start with the arm, prop, expression or other moving part that conveys the beat.
2. Inspect the motion at quarter speed in both directions. Check shoulder, elbow and wrist contact. Follow each tentacle from the head to the tip, and look for gaps where a hand wraps around a prop. Keep the original white fills and solid black contours.
3. Check the first and last frames, a full loop, a reversal and an interruption. A turn should mirror the same frame with its current props and effects. Apply direction once at the renderer boundary.
4. Verify the result at phone size, with playback paused and with reduced motion enabled. Include a before/after frame or strip in the pull request for visual changes.

## Verification

| Command | Use |
| --- | --- |
| `npm test` | Fast renderer, entry point, direction, route and contact checks. |
| `npm run test:types` | Compile the [consumer example](checks/types.mts) in strict mode. |
| `npm run test:art` | Sample loops, transitions, artwork bounds and joints. |
| `node checks/bounds.cjs boss robot octo ghost skeleton alien --full` | Run the denser clipping check across all six rigs. |
| `npm run build` | Rebuild the character files and write standalone playground and request HTML to `dist/`. |
| `npm run test:characters` | Reject stale generated files and compare each format to the full cast. |
| `npm run test:integrations` | After building, check themes, teardown, server rendering, the configurator and its output in consumer apps. |
| `npm run benchmark` | [Measure sizes and playback](docs/performance.md) for one, six and twelve actors on a quiet machine. |
| `node checks/events.cjs` | Check sequencing, task lifecycles, timing and all 84 character and preset combinations on a controlled clock. |
| `npm run test:studio` | After building, exercise Sequence and App events in source and standalone HTML. |
| `npm run test:browser` | Test source and built pages in Chromium after building. |
| `npm run test:docs` | Check local links, images, frame strips and badges. |
| `npm run test:pack` | Install the package in a clean directory and exercise both module formats. |
| `npm run check` | Build and run the standard suite in CI order. |

To update the [gallery](docs/gallery.md), run `npm run gallery` and review the regenerated files in `idle/`, `strips/` and `docs/images/`. For metadata changes run `node scripts/badges.cjs`. The optional historical comparison in `checks/preserve.cjs` needs a trusted Full Cast v4 script as its first argument and runs outside CI.

For v6, compare against a trusted `middle.js` from [v5.0.0](https://github.com/Artsen/middle-management/releases/tag/v5.0.0) with `node checks/compare-v5.cjs /path/to/v5/middle.js`. This checks the original cues and 49,140 samples. For v7, run `node checks/compare-v6.cjs /path/to/v6.1/middle.js` with a trusted copy from [v6.1.0](https://github.com/Artsen/middle-management/releases/tag/v6.1.0). It checks each prior cue, every 60 Hz frame through eight seconds and eight samples of each previous route. Run `node scripts/preview.cjs` to rebuild the silent v7 showcase with FFmpeg and libx264.

For v8, run `node checks/compare-v6.cjs /path/to/v7/middle.js --v7` with the [v7.0.0 renderer](https://github.com/Artsen/middle-management/releases/download/v7.0.0/middle.js). This checks 261,900 default SVGs. When changing the core or its types, run `npm run build` before `npm run check`. Commit regenerated character files. To package the classic scripts for an internal release, run `(cd characters && zip -j ../dist/characters-v8.zip *.js ../NOTICE.md)` after building.

Follow the [roadmap](ROADMAP.md) when picking the next milestone or recording an unresolved issue.

## Sequence and app event changes

Keep one animation clock per actor. Test interruption at a step boundary, inside a move and from an observer. Verify teardown, cancellation and late progress or completion after a retry. For a new preset, update the frozen data, types, API table and playground selector together. Keep outcomes under application control, including at 100% progress.

Run `node scripts/screenshots.cjs --player` to refresh the playground screenshots without rerendering the artwork sheets or GIFs. Use `--sheets` to update only the action sheets and direction reference.

## Pull requests

Work on a branch and keep each change focused. Describe the behavior, provide steps to reproduce it and list the checks you ran. Commit the lockfile with dependency changes. Keep generated `dist/` files, local credentials, real prompts and private model output out of Git.

Before sharing an internal build, check `npm pack --dry-run`. See the [usage notice](NOTICE.md) and [security guidance](SECURITY.md).
