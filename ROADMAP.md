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

## Next · Sequencing and real app events

These items specify future work. The [API reference](docs/api.md) describes what developers can call today.

- [ ] Add cancellable sequences with durations, loops, interruption and predictable pause, resume, destroy and reduced-motion behavior.
- [ ] Demonstrate a search escalating from Searching to Thinking to Worried to Panicking. Real completion interrupts any step with Relieved → Approved → Idle. Include retry, cancellation, stale-event and error cases.
- [ ] Add presets for AI requests, uploads, downloads, search, installation, connection, authentication, payments, saving, image generation, empty results, offline recovery and 404/500 pages.
- [ ] Bind progress-aware actions to real progress values. Include indeterminate and stalled states, text labels and accessible announcements.

## Expand to 50 actions

Keep the original 14, the 10 v6 additions and the following 26. At six performers that makes 300 distinct loops, each usable in two directions.

- [ ] **Work** — Scanning, Digging, Building, Fixing, Calculating, Sorting, Painting, Packing, Delivering, Inspecting, Cleaning.
- [ ] **Reactions** — Suspicious, Surprised, Frustrated, Embarrassed, Amazed.
- [ ] **Idle and environmental** — Bored, Drinking, Pacing, Peeking, Hiding, Dancing, Meditating, Dizzy, Shrugging, Waving.

## Make adoption easy

- [ ] Ship per-character imports. Check compressed size and performance with multiple actors mounted.
- [ ] Preserve transparent surroundings. Add configurable stroke and fill, dark mode and contrast examples.
- [ ] Provide a Web Component and React and Vue bindings using the same clock and teardown behavior.
- [ ] Build an interactive configurator with copyable snippets and accessible static fallbacks.
- [ ] Decide licensing, public visibility, package name and distribution with the owner before public npm or CDN publication.

## Blockers

No open blocker for the ten new actions. The first pass clipped Octo’s magnifier and the Ghost’s party hat and showed a small pose change at the start of Worried and Crying. Adjusted the paths and preserved the starting arm depth and eye pose. All new states now pass the padded-canvas and endpoint checks.

**Existing v5 follow-up** — Octo’s pupils can change position when Idle enters Rejected during a sideways glance at 1.55 seconds. The v5 reference has the same change. Keep the v5 baseline intact for this expansion. For a separate fix, test easing out the idle gaze at the start of Rejected and compare frames around that clock value.

For each issue add the action, character, frame or time, failing check, next step and resolution evidence. Keep unresolved items visible across releases.
