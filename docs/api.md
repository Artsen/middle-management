# JavaScript API

Use `mount` for a character on a page. Use `frameSVG` and `transitionSVG` when your app controls the clock or needs an SVG string. The renderer makes no network requests. Your app decides which action to play and when.

## Load the library

From the repository root, keep `middle.js` beside `index.mjs` for the module entry point. A browser using a classic script needs only `middle.js`.

```js
import M, { mount, frameSVG } from './index.mjs'
```

If your project has installed this repository as a package, import from `@artsen/middle-management` instead. The default export and `globalThis.MiddleManagement` expose the same API. The package includes TypeScript declarations for the named exports, default export and global. Type-only exports include `Action`, `Actor`, `API`, `Beat`, `Character`, `Cues`, `Facing` and `FacingOptions`.

## Connect app events

This example runs from an HTML file beside `middle.js`. It keeps two actors mounted across requests. Wire the `job-phase` event to your own queue, tool callbacks or streaming client. The pair of actions is a UI choice. No provider code or credentials belong in the animation library.

```html
<div style="display:flex;max-width:24rem" aria-hidden="true">
  <div id="lead" style="width:50%"></div>
  <div id="worker" style="width:50%"></div>
</div>
<p role="status" id="status">Ready</p>
<script src="./middle.js"></script>
<script>
  const M = globalThis.MiddleManagement
  const lead = M.mount(document.querySelector('#lead'), 'boss')
  const worker = M.mount(document.querySelector('#worker'), 'alien', 'Idle', { facing: 'left' })
  const statusText = document.querySelector('#status')

  const phases = new Map([
    ['idle',      ['Idle',     'Idle',      'Ready']],
    ['assigned',  ['Orders',   'Listening', 'Request received']],
    ['searching', ['Waiting',  'Reading',   'Checking sources']],
    ['running',   ['Watch',    'Typing',    'Running a tool']],
    ['streaming', ['Waiting',  'Writing',   'Writing the response']],
    ['done',      ['Approved', 'Approved',  'Response ready']],
    ['failed',    ['Rejected', 'Error',     'Request failed']]
  ])

  function onPhase(event) {
    const next = phases.get(event.detail)
    if (!next) return
    const [leaderAction, workerAction, message] = next
    lead.set(leaderAction)
    worker.set(workerAction)
    if (statusText.textContent !== message) statusText.textContent = message
  }

  window.addEventListener('job-phase', onPhase)
  window.dispatchEvent(new CustomEvent('job-phase', { detail: 'assigned' }))

  // Call when the view is removed, before reusing either container.
  function dispose() {
    window.removeEventListener('job-phase', onPhase)
    lead.destroy()
    worker.destroy()
  }
</script>
```

Send a phase change when the underlying work changes. A fast tool may finish before its entrance animation does. Call `set` again immediately and the actor redirects from the current pose. Playback never needs to hold up the work. For simultaneous requests, keep a separate actor per request or filter events by the active request ID.

## Mounted playback

### `mount(element, kind, initial = 'Idle', options = {}) → Actor`

Use a dedicated HTML container. Mount replaces its contents with a single inline SVG with a `352 × 352` viewBox. Size the container with CSS. Each mount owns its animation clock. A live mount uses the browser DOM and `requestAnimationFrame`. In a server-rendered app, mount on the client after the host element exists.

| Handle member | Behavior |
| --- | --- |
| `actor.set(action)` | Requests a destination synchronously and returns immediately. Repeating the current target leaves the motion alone. While paused, selecting a different target shows its settled pose immediately. |
| `actor.face(direction)` | Mirrors the current sample in place. Accepts `'left'` or `'right'`. |
| `actor.facing` | Read-only current direction. |
| `actor.state` | Read-only canonical name of the requested destination. It updates at the start of the move. |
| `actor.pause()` or `actor.pause(true)` | Stops the clock and keeps the current frame on screen. |
| `actor.pause(false)` | Resumes playback. |
| `actor.speed(rate)` | Sets a positive finite multiplier for transitions and loops. The default is `1`. Use `0.5` for half speed. Zero, negative and nonfinite rates are ignored. |
| `actor.destroy()` | Cancels scheduled playback and removes the SVG. Destroy the old handle before replacing or remounting a view. |

The methods return `undefined`. There is no completion promise. An uninterrupted move between different settled actions takes `M.duration` seconds of animation time, currently one second at normal speed. A redirect can take a different amount of time. A single animation tick advances at most 100 ms before the speed multiplier, so a background tab can fall behind wall time.

### Direction

Pass `{ facing: 'left' }` or `{ facing: 'right' }` as the final argument. Both render functions accept the same options as `mount`. Pass `undefined` for any clock you want to leave at its default.

```js
const robot = M.mount(document.querySelector('#robot'), 'robot', 'Idle', { facing: 'right' })
robot.set('Orders')
robot.face('left')
console.assert(robot.facing === 'left')

const left = { facing: 'left' }
const still = M.frameSVG('boss', 'Orders', 1, undefined, left)
const turn = M.transitionSVG('boss', 'Idle', 'Orders', 0.5, undefined, left)
```

A turn is an immediate horizontal reflection around the center of the viewBox. It preserves the pose, route, playback speed, clock, pause state and any delayed effects. The entire drawing turns together, including signs and props. Front-facing characters can look nearly identical in Idle. Use the direction of the Orders point as the reference.

`M.defaultFacing` records each original orientation. The Boss, Ghost and Skeleton face right. The Robot, Octo and Alien face left. To restore the original orientation, call `robot.face(M.defaultFacing.robot)`. Invalid direction strings throw `RangeError`.

### Accessibility

At mount time, `prefers-reduced-motion: reduce` starts the actor paused. To follow later preference changes, listen to the media query's `change` event and call `actor.pause(event.matches)`. Remove that listener on teardown. Keep any explicit user pause in effect when the preference changes.

The mounted SVG has `role="img"` and a label such as `robot Typing`. If the animation accompanies a textual status, hide the decorative container from assistive technology as shown above. Announce meaningful status changes once, independently of frames. A raw SVG string has an image role and needs an accessible name or a decorative wrapper when embedded.

## Render individual frames

| Function | Result |
| --- | --- |
| `frameSVG(kind, action, seconds = 0, heldSeconds = seconds, options = {})` | A complete SVG string sampled from the settled loop. |
| `transitionSVG(kind, from, to, progress, seconds = progress * M.duration, options = {})` | A complete SVG string sampled across the whole move. Progress is clamped to `0…1`. |

Pass finite numbers. **Progress** controls where the character is in the move. **Seconds** controls secondary motion, including blinks. Keep that clock advancing across state changes. **Held seconds** measures time spent in the settled action. It controls the Robot's delayed sweat drop in Typing. Pass `0` on arrival even when the scene clock is already several seconds in.

```js
import { transitionSVG, frameSVG } from './index.mjs'

// Start the move at scene time 12 s and finish at 13 s.
const midway = transitionSVG('robot', 'Idle', 'Typing', 0.5, 12.5)
const arrival = transitionSVG('robot', 'Idle', 'Typing', 1, 13)
const firstHold = frameSVG('robot', 'Typing', 13, 0)
const later = frameSVG('robot', 'Typing', 16.5, 3.5)
console.assert(arrival === firstHold)
```

These functions do not mount an actor or start playback. A single frame cannot remember an interrupted move or a sweat drop already falling when Typing ends. Use a mounted actor to preserve that history.

## Cast and actions

`M.characters` lists the case-sensitive IDs `boss`, `robot`, `octo`, `ghost`, `skeleton`, `alien`. `M.states[kind]` lists that character's canonical actions. Each performs all 24. Action inputs are case-insensitive. `Success` resolves to `Approved`. Use canonical spelling when indexing `M.actions`.

| Action | Entry beats in playback order |
| --- | --- |
| Idle | rest |
| Orders | look → prepare → point → emphasize |
| Waiting | glance → fold → settle → sigh |
| Watch | glance → raise → check → tap |
| Talking | look → gesture → speak → emphasize |
| Listening | notice → lean → listen → respond |
| Thinking | pause → ponder → wonder → resolve |
| Reading | reach → open → scan → turn |
| Writing | reach → ready → write → finish |
| Typing | reach → retrieve → open → type |
| Experiment | lift → tilt → pour → react |
| Approved | smile → lift → show → celebrate |
| Rejected | frown → lift → turn → emphasize |
| Error | zap → second → third → smoke |
| Searching | notice → equip → sweep → inspect |
| Sleeping | droop → settle → doze → snore |
| Waking | stir → open → stretch → focus |
| Worried | sense → glance → tense → fret |
| Panicking | alarm → recoil → flail → scramble |
| Relieved | brace → release → exhale → recover |
| Crying | wince → well → spill → sob |
| Confused | pause → tilt → puzzle → question |
| Celebrating | windup → spring → cheer → shower |
| Facepalm | realize → raise → cover → sink |

## Using the new actions for status

Let the application choose the next action. This example uses elapsed time to signal a long wait. Only the latest search controls the character.

```js
const agent = M.mount(document.querySelector('#agent'), 'ghost')
const statusText = document.querySelector('#status') // An element with role="status"
let latest = 0

async function search(request) {
  const id = ++latest
  agent.set('Searching')
  statusText.textContent = 'Searching'
  const timer = setTimeout(() => {
    if (id === latest) agent.set('Worried')
  }, 5000)
  try {
    const results = await request()
    if (id === latest) {
      agent.set(results.length ? 'Celebrating' : 'Confused')
      statusText.textContent = results.length ? 'Results ready' : 'No results'
    }
    return results
  } catch (error) {
    if (id === latest) {
      const cancelled = error?.name === 'AbortError'
      agent.set(cancelled ? 'Idle' : 'Error')
      statusText.textContent = cancelled ? 'Cancelled' : 'Search failed'
    }
    throw error
  } finally {
    clearTimeout(timer)
  }
}
```

Treat `Sleeping` and `Waking` as distinct actions. To play the wake-up gesture, call `set('Waking')`. The normal route passes through Idle. All ten additions are interruptible and use the same facing, speed and reduced-motion options as the original cast.

## Routes and cue timing

- `M.route(kind, from, to)` returns canonical state names. Matching endpoints return one state. Every action connects directly to Idle and back. Approved connects directly to Rejected and Error in both directions. Other moves pass through Idle at 40% progress with no hold.
- `M.canAnimate(kind, from, to)` checks whether the complete route exists, including indirect routes. Every valid pair in this cast is supported. To check for a single direct move, use `route(...).length === 2`.
- `M.pairs[kind]` contains one example pair for each character. Use `M.states` for the full list.
- `M.actions[action]` gives the ordered beat names. `M.cues(kind, action)` gives their onset frames on a 60-frame move from Idle. Divide a frame by 60 for normalized progress.
- `M.beatAt(kind, action, progress)` returns the most recent beat at the clamped entry progress, or `rest` before the first cue. For a move through Idle, sample its actual drawing with `transitionSVG`. The entry cues describe only the move from Idle.

```js
M.route('ghost', 'Reading', 'Talking')  // ['Reading', 'Idle', 'Talking']
M.route('robot', 'Success', 'Error')    // ['Approved', 'Error']
M.cues('robot', 'Typing')               // { reach: 3, retrieve: 11, open: 35, type: 43 }
M.beatAt('robot', 'Typing', 43 / 60)    // 'type'
```

Use the cast and action lists to validate external values. Unknown actions raise `RangeError`, including for `canAnimate`. An unknown character such as `'dragon'` raises `RangeError` in playback, frame and route calls. The cue helpers return `null` for that missing character.

[See the gallery](gallery.md) · [Back to the project](../README.md)
