# Choosing a build

Use [one character](api.md#single-character-imports) for a fixed status indicator. If the performer depends on the route, import that route’s character when you need it. An app that switches among the entire cast can use the root import once and share the runtime. Several separate imports each bring their own copy of the common playback code. The [binding factories](bindings.md) accept either runtime.

## Script sizes

These are v8.1 classic browser files, measured in bytes without a bundler. Gzip uses Node’s level 9. ESM and CommonJS have slightly different wrappers. The package archive includes every prebuilt format and is about 1.2 MB compressed. Only the scripts the app uses need to reach the browser.

| Script | Raw bytes | Gzip bytes | Reduction from full cast |
| --- | ---: | ---: | ---: |
| `middle.js` | 667,462 | 258,426 | — |
| `characters/boss.js` | 261,317 | 97,852 | 62% |
| `characters/robot.js` | 226,792 | 85,998 | 67% |
| `characters/octo.js` | 123,296 | 47,946 | 81% |
| `characters/ghost.js` | 68,170 | 27,522 | 89% |
| `characters/skeleton.js` | 74,800 | 29,879 | 88% |
| `characters/alien.js` | 75,858 | 30,545 | 88% |

## Multiple actors

Actors from the same runtime share one pending browser frame request. Each actor keeps independent playback time, direction and pause state. Pause actors outside the visible area and destroy them when the view is removed. For long lists, render [static frames](api.md#render-individual-frames) and animate the active item.

Run `npm ci`, `npx playwright install chromium`, then `npm run benchmark`. Set `CHROMIUM_PATH` to select an existing Chromium executable. The [benchmark](../scripts/benchmark.cjs) mounts 96 px actors with alternating light and dark themes, discards 20 warm-up frames and measures the next 120. The six actions repeat in order from Orders through Typing, Fixing, Drinking, Dancing and Scanning. The full runtime cycles through the cast. The Robot build uses only Robots.

The time columns measure the frame callback plus a forced layout. Frames per second use the interval between browser callbacks, including missed refreshes. These are diagnostic measurements on a single host. Rendering cost varies with the drawing, device and page load. A smaller transfer alone does not make the same Robot cheaper to draw.

### Local results for the v8.0 renderer

Three runs in headless Chromium 143 on a shared Linux x64 host with Node 24.24.0 gave the following results. The time columns are medians across runs. The last column shows the lowest and highest average frame rate observed. Other checks were running on the host, so treat the range as a guide and profile the actual app on its target hardware.

| Runtime | Actors | Median ms | 95th percentile ms | Frames/s |
| --- | ---: | ---: | ---: | ---: |
| Full cast | 1 | 3.1 | 11.2 | 53–56 |
| Full cast | 6 | 12.3 | 38.9 | 30–44 |
| Full cast | 12 | 22.1 | 98.5 | 16–42 |
| Robot only | 1 | 2.9 | 18.0 | 34–46 |
| Robot only | 6 | 10.4 | 44.0 | 20–50 |
| Robot only | 12 | 16.3 | 64.6 | 19–41 |
