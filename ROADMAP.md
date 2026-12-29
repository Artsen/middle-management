# Middle Management roadmap

**Make a wait feel like a small character performance.** A developer should be able to put a character anywhere a loading spinner, progress bar or status icon would go. The host app decides what is true. The character makes that state readable and adds personality.

[Library](README.md) · [API](docs/api.md) · [Gallery](docs/gallery.md)

## How to use this plan

Start with the first unfinished item. Keep its acceptance criteria visible while working. If something blocks it, record the exact failing case, what still works and the next experiment under **Blockers**. Continue independent work, then return to that case. A workaround or an alternate idea does not close the original item. Change the goal or drop a character only with an explicit decision from the project owner.

## Design commitments

- Keep one shared action vocabulary and beat order. Each performer owns the acting, joints, expression, props and timing. Preserve the six silhouettes and thick black outlines with opaque white fills.
- Articulate moves through the existing rigs. Avoid fades, whole-body warping, pinched tentacles and disconnected joints. A redirected move continues from the current sample. Keep fast routing through Idle and both direct verdict changes.
- Default to Idle. Support independent direction, speed and pause, reduced motion, frame sampling, offline use and zero runtime dependencies. Expose important status changes in text as well.
- An elapsed timer can signal a long wait. Only the app can signal success, failure or real progress.

## v6 · Personality expansion

**Target** — 10 new actions × 6 characters = 60 new performances. Keep the 84 original performances for 144 total. Both directions are required for each.

Check a row after all six have an entry, loop and exit. Look at the frames together, then inspect each in Close-up. The labels below describe the intent of each performance.

- [x] **Searching** — Boss adjusts binoculars, Robot sweeps the floor with scan beams, Octo works several lenses around his coffee, Ghost searches below the floor, Skeleton uses his own skull as a lookout, Alien sends a tiny saucer.
- [x] **Sleeping** — Boss nods off standing and startles, Robot powers down with a battery pulse, Octo protects the cup, Ghost floats horizontally, Skeleton collapses into bones, Alien naps upside down.
- [x] **Waking** — Stir, open eyes, stretch and focus. Use mechanical startup, reassembly and species-specific stretches.
- [x] **Worried** — A small, restrained nervous tell. Keep the silhouette distinct from panic.
- [x] **Panicking** — Recoil and scramble with a broad frantic rhythm and clear hand or tentacle paths.
- [x] **Relieved** — Hold tension, release it, exhale and relax. Give the audience time to see the change.
- [x] **Crying** — Build from a wince to tears and sobs. Robot leaks oil and Skeleton weeps through empty sockets.
- [x] **Confused** — Pause, tilt, puzzle and question. Make the expression readable before the punctuation.
- [x] **Celebrating** — Wind up, spring, cheer and shower the stage with confetti. Distinguish it from a simple Approved gesture.
- [x] **Facepalm** — Realize the problem, raise the hand or tentacle, make contact, then sink.

### Release checklist

- [x] Keep v5 artwork and existing calls compatible. Check old frame samples against v5.0.0.
- [x] Verify all 144 loops, 3,312 ordered state changes, both directions, interruption, endpoints, loop seams and clipping.
- [x] Update every playground mode, small-screen controls, beat scrubbing, standalone build and reduced-motion behavior.
- [x] Update the package, types, API, gallery, strips, badges and changelog. Test installation in a clean consumer.
- [x] Run the full local suite and inspect the rendered preview.

### Verification record

The [gallery](docs/gallery.md#action-sheets) shows all 60 additions. Local checks covered 84,138 SVG samples, 864 redirects, 3,312 completed routes, both directions, type declarations and seven viewport sizes. The comparison with v5.0.0 matched all 49,140 original samples byte for byte.

Use [GitHub Actions](https://github.com/Artsen/middle-management/actions/workflows/ci.yml) to confirm the release commit passes and the [v6.0.0 release](https://github.com/Artsen/middle-management/releases/tag/v6.0.0) to verify downloads against its SHA256SUMS.txt. Keep this check for every release.

## v6.1 · Sequencing and real app events

Try [Sequence](docs/gallery.md#sequence) and [App events](docs/gallery.md#app-events) in the playground. See the [API](docs/api.md#connect-app-events) for integration examples.

- [x] Add cancellable sequences with durations, loops, interruption and predictable pause, resume, destroy and reduced-motion behavior.
- [x] Demonstrate a search escalating from Searching to Thinking to Worried to Panicking. Real completion interrupts any step with Relieved → Approved → Idle. Include retry, cancellation, stale-event and error cases.
- [x] Add presets for AI requests, uploads, downloads, search, installation, connection, authentication, payments, saving, image generation, empty results, offline recovery and 404/500 pages.
- [x] Bind progress-aware actions to real progress values. Include indeterminate and stalled states, text labels and accessible announcements.

### Verification record

- [x] Exercise every preset on every character using [a controlled clock](checks/events.cjs). Verify reentrant commands, stale promises, failed requests, abort listeners, reduced motion and teardown.
- [x] Exercise both modes on [source and standalone HTML](checks/studio.cjs). Test the local catalogue search, cancellation, retry and ignored replies, and check seven viewport widths.
- [x] Keep the original artwork and existing playback API, add TypeScript examples, update [the README](README.md) and regenerate the [gallery](docs/gallery.md#player-screenshots).

## v7 · Expand to 50 actions

The [playground](index.html) now includes **New in v7**. The original 14 actions, the 10 from v6 and the following 26 give each performer 50 loops in both directions. See the [action sheets](docs/gallery.md#work) and [beat names](docs/api.md#cast-and-actions).

- [x] **Work** — Scanning, Digging, Building, Fixing, Calculating, Sorting, Painting, Packing, Delivering, Inspecting, Cleaning.
- [x] **Reactions** — Suspicious, Surprised, Frustrated, Embarrassed, Amazed.
- [x] **Idle and environmental** — Bored, Drinking, Pacing, Peeking, Hiding, Dancing, Meditating, Dizzy, Shrugging, Waving.

### Verification record

- [x] Inspect each entry, hold and return across the six rigs. Keep Octo’s eight tentacles distinct and check the tool grips and prop layering.
- [x] Compare all 144 prior performances with v6.1.0 using [the preservation check](checks/compare-v6.cjs). All 95,760 SVG samples matched byte for byte.
- [x] Exercise all 300 loops, 14,700 ordered routes, 1,800 redirects and both directions. Check seams, clipping and contact geometry.
- [x] Verify both offline pages, grouped controls, all 50 sequence choices, the 300-pose search, reduced motion, TypeScript and the installed package. Refresh the README, gallery, badges and strips.

## v8 · Make adoption easy

Start in [Configure](docs/gallery.md#configure) and choose the smallest build that fits the app. See [integration examples](docs/bindings.md) and [measurements](docs/performance.md).

- [x] Ship per-character imports. Check compressed size and performance with multiple actors mounted.
- [x] Preserve transparent surroundings. Add configurable stroke and fill, dark mode and contrast examples.
- [x] Provide a Web Component and React and Vue bindings using the same clock and teardown behavior.
- [x] Build an interactive configurator with copyable snippets and accessible static fallbacks.
- [x] Decide licensing, public visibility, package name and distribution with the owner before public npm or CDN publication.

### Verification record

- [x] Compare the six generated builds with the complete library across 20,088 ESM, CommonJS and classic-script samples. Compare default output against v7.0.0 across 261,900 frames and route samples. All matched byte for byte.
- [x] Check transparent surroundings and re-theming across 300 performances. Measure compressed scripts and playback with 1, 6 and 12 actors sharing a frame request.
- [x] Mount each binding, change the props during a task, honor reduced motion and release resources on unmount. Exercise server rendering and hydration in React and Vue.
- [x] Compare all 300 paused previews with static exports. Run the [six actual snippets](checks/snippets.mjs) in Chromium and verify their appearance, label, direction and size. Test a clean offline install with no frameworks.

## v8.1 · Public launch

**Decision** — John Crafts approved MIT for both code and artwork, public GitHub distribution, the unscoped `middle-management` npm name, jsDelivr, a hosted playground and a portfolio entry. The [GitHub release](https://github.com/Artsen/middle-management/releases/tag/v8.1.0) provides a downloadable package independently of registry availability.

- [x] Audit repository history, release contents, pull requests and workflow logs for sensitive data.
- [x] Review [artwork provenance and third-party usage](NOTICE.md). The renderer ships no external art or runtime dependencies.
- [x] Include [MIT](LICENSE) in the code, artwork distribution and package metadata.
- [x] Establish ownership of [`middle-management` on npm](https://www.npmjs.com/package/middle-management).
- [x] Update the public README, contribution guide and security policy.
- [x] Confirm anonymous access to the repository, release and documentation.
- [x] Verify secret scanning, push protection and the required main-branch CI check.
- [x] Publish the versioned package and validate the [trusted publishing workflow](.github/workflows/publish.yml) with npm.
- [x] Test version-pinned jsDelivr browser imports from GitHub and npm.
- [x] Verify the [live playground](https://middle-management.johncrafts.com/) and documentation on desktop and mobile.
- [x] Install the tarball into an independent consumer. Exercise both module formats and the three bindings.
- [x] Verify the [Middle Management project entry](https://johncrafts.com/projects/#middle-management) on JohnCrafts.com.

### Verification record

[8.1.0](https://github.com/Artsen/middle-management/releases/tag/v8.1.0) passed [CI on main](https://github.com/Artsen/middle-management/actions/runs/52625651267). All six public release downloads matched the tested files. The npm tarball and the GitHub archive were byte-identical. Both jsDelivr origins served the six character scripts and the full library. All 14 scripts rendered in Chromium.

[8.1.1](https://github.com/Artsen/middle-management/releases/tag/v8.1.1) passed [CI](https://github.com/Artsen/middle-management/actions/runs/52628801386) and [published to npm through GitHub Actions](https://github.com/Artsen/middle-management/actions/runs/52628906655). The [npm provenance record](https://registry.npmjs.org/-/npm/v1/attestations/middle-management@8.1.1) identifies the release build. Only the README and package metadata changed in the npm archive.

GitHub requires pull requests and an up-to-date **Library, artwork and offline demos** check on main, including for administrators. Secret scanning, push protection and private vulnerability reporting are enabled. The npm environment accepts only protected branches. See [release checks](CONTRIBUTING.md#release-checks) for the publication procedure.

The [playground](https://middle-management.johncrafts.com/) passed the four event demos, deep links, character selection, facing and code export in Chromium at 390 × 844 with touch and reduced motion and at 1440 × 1000 with animation. The public README and API reference fit both widths. The project card links to the live playground and source.

**Compatibility** — The six single-character distributions matched the full renderer on 20,088 samples. The default drawings and transitions matched v8.0.0 on 261,900 samples. To repeat the historical check, run `node checks/compare-v6.cjs /path/to/v8.0.0/middle.js --v8`.

## Blockers

**v7 resolved** — Six Octo bends were too narrow in Painting, Packing, Delivering, Meditating and Shrugging. The tightest was 10.66 units in Shrugging at frame 18, 7.50 s. Letting the wrist start turning before the tip brought all six above 16 units. [All 97 bend measurements](checks/width.cjs) meet the 14-unit minimum. The Ghost and Skeleton also moved beyond the frame while pacing. Shorter strides kept them within the canvas.

**v6.1 resolved** — During a search interruption, a command issued by the interruption handler could be overwritten by the older command. An updated label for indeterminate work also reverted on the next waiting step. Each command now takes ownership before notifying the previous handle, and timed steps retain the latest label. Both cases have regression tests in [checks/events.cjs](checks/events.cjs).

No open blocker for the ten new actions. The first pass clipped Octo’s magnifier and the Ghost’s party hat and showed a small pose change at the start of Worried and Crying. Adjusted the paths and preserved the starting arm depth and eye pose. All new states now pass the padded-canvas and endpoint checks.

**Existing v5 follow-up** — Octo’s pupils can change position when Idle enters Rejected during a sideways glance at 1.55 seconds. The v5 reference has the same change. Keep the v5 baseline intact for this expansion. For a separate fix, test easing out the idle gaze at the start of Rejected and compare frames around that clock value.

For each issue add the action, character, frame or time, failing check, next step and resolution evidence. Keep unresolved items visible across releases.
