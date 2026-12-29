# JavaScript API

Use `mount` for a character on a page. Use `frameSVG` and `transitionSVG` when your app controls the clock or needs an SVG string. The renderer makes no network requests. Your app decides which action to play and when.

## Load the library

From the repository root, keep `middle.js` beside `index.mjs` for the module entry point. A browser using a classic script needs only `middle.js`.

```js
import M, { mount, frameSVG, presets } from './index.mjs'
```

If your project has installed this repository as a package, import from `@artsen/middle-management` instead. The default export and `globalThis.MiddleManagement` expose the same API. The package includes TypeScript declarations for the named exports, default export and global. For TypeScript, import types such as `Actor`, `SequenceStep`, `Playback`, `Task`, `Preset` and `TaskStatus` with `import type`. See the [declarations](../index.d.ts) for the full list.

### Single-character imports

Use one of `boss`, `robot`, `octo`, `ghost`, `skeleton` or `alien` as the package subpath. [Install the package](../README.md#use-it-as-a-package) first.

```js
import { mount, frameSVG } from '@artsen/middle-management/ghost'

const still = frameSVG('ghost', 'Scanning', 0, 0, { label: 'Checking files' })
const actor = mount(document.querySelector('#agent'), 'ghost', 'Scanning')
actor.set('Inspecting')
```

CommonJS supports `require('@artsen/middle-management/ghost')`. Single-character modules are self-contained. Their `characters` array has one entry, and their declarations narrow the character ID to that entry. All playback, timing and task methods work the same way. To use a classic script, load `characters/ghost.js` on its own. Each classic build sets the same `MiddleManagement` global, so load only one classic script on a page. See the [binding guide](bindings.md) for framework factories and [measurements](performance.md) for choosing a build.

## Connect app events

Use [a task](#tasks) when an operation has a real outcome, [a sequence](#sequences) when you know the timing, or [manual control](#manual-control) when your app already supplies every action. One actor follows one operation at a time.

### Search with cancellation and retry

This example expects a same-origin search endpoint returning a JSON array. Adapt the URL and response handling to your app. To try events entirely offline, open [the playground](../index.html).

```html
<form id="search">
  <label>Search <input name="q" required></label>
  <button>Search</button>
  <button type="button" id="cancel" disabled>Cancel</button>
  <button type="button" id="retry" disabled>Retry</button>
</form>
<div id="agent" aria-hidden="true" style="width:12rem"></div>
<p id="status" role="status">Ready</p>
<script src="./middle.js"></script>
<script>
  const actor = MiddleManagement.mount(document.querySelector('#agent'), 'ghost')
  const form = document.querySelector('#search')
  const cancel = document.querySelector('#cancel')
  const retry = document.querySelector('#retry')
  const message = document.querySelector('#status')
  let latest, query

  function onChange({ label, phase }) {
    if (message.textContent !== label) message.textContent = label
    cancel.disabled = phase !== 'running' && phase !== 'stalled'
    retry.disabled = phase !== 'failed' && phase !== 'cancelled'
  }

  async function run(task, text) {
    try {
      const response = await fetch('/api/search?q=' + encodeURIComponent(text), {
        signal: task.signal
      })
      if (!response.ok) throw new Error('Search unavailable')
      const rows = await response.json()
      if (!task.active) return
      // Render this attempt's rows here.
      task.succeed(rows.length ? 'Results ready' : 'No matches')
    } catch (error) {
      if (!task.active) return
      if (error.name === 'AbortError') task.cancel()
      else task.fail('Search failed. Try again.')
    }
  }

  form.onsubmit = event => {
    event.preventDefault()
    query = new FormData(form).get('q')
    latest = actor.task('search', { onChange })
    run(latest, query)
  }
  cancel.onclick = () => latest?.cancel()
  retry.onclick = () => {
    latest = latest.retry()
    run(latest, query)
  }
  // Call actor.destroy() when removing this view.
</script>
```

Each call to `run` closes over its own handle. A new search interrupts the old one and aborts its signal. Checking `task.active` after asynchronous work protects your own UI even if the underlying operation ignores cancellation. No result waits for an entrance animation to finish.

## Sequences

`actor.sequence(steps, options?)` returns a `Playback` handle. Use a nonempty array of canonical action names or objects with `action` and `ms`. The first step starts immediately. A bare action lasts 2,000 ms. An explicit duration must be finite and at least 1 ms. The duration includes the entrance, so a short step can redirect the character mid-gesture.

```js
const playback = actor.sequence([
  'Waking',
  { action: 'Reading', ms: 3200 },
  'Thinking',
  'Idle'
], {
  loops: 2,
  onStep({ action, index, iteration }) {
    console.log('Pass', iteration, 'step', index + 1, action)
  }
})
playback.finished.then(result => console.log(result))
```

- `loops` counts total passes, starting at one. Set a positive safe integer or `Infinity`. The default is one pass.
- `onStep` receives the target action, zero-based step index and one-based iteration. Use `actor.pause()` to freeze the sequence clock, `actor.pause(false)` to resume and `actor.speed(rate)` to scale playback.
- `playback.active` identifies the current running or paused sequence. `playback.finished` resolves to one of the four values below.

| Result | Trigger | What the character does |
| --- | --- | --- |
| `completed` | The last step's duration expires. | Holds the last action. End with Idle for an explicit return. |
| `cancelled` | `playback.cancel()` or the optional `signal` aborts. | Returns to Idle. |
| `interrupted` | A new sequence, task or manual `set`, even for the current destination. | Follows the new instruction. |
| `destroyed` | `actor.destroy()` | Removes the SVG and stops playback. |

## Tasks

`actor.task(preset, { label, onChange, signal } = {})` returns a `Task`. Start with a key from [the presets](#presets). While progress is unknown the character follows the preset's waiting steps. A search moves from Searching through Thinking and Worried to Panicking. **Only application events can report progress or decide the outcome.** During playback, success at any search step immediately redirects to Relieved → Approved → Idle. [Reduced motion](#accessibility) keeps the outcome visible as a still pose.

| Task member | Behavior |
| --- | --- |
| `active` | True while this attempt is running or stalled. |
| `signal` | Pass this attempt's abort signal to work such as `fetch`. Cancellation, replacement and destruction abort active work that listens to the signal. |
| `status` | The latest read-only snapshot. |
| `progress(percent, label?)` | Selects the action at the highest threshold reached by this percentage, from 0 to 100. Even 100 needs a separate outcome. Pass `null` to return to indeterminate playback. Repeated `null` values keep the current wait moving. |
| `stall(label?)` | Explicitly marks a stall. The next progress event resumes work. |
| `succeed(label?)`, `fail(label?)` | Report the outcome immediately and start the preset's ending. |
| `cancel()` | Cancels this attempt and returns to Idle. |
| `retry()` | Returns a **new** handle with the same preset and options. Start your application work again with that handle. Only the latest attempt can retry. A superseded handle throws on retry. |
| `track(promise)` | Observes a promise. Fulfillment succeeds, an `AbortError` rejection cancels and any other rejection fails. Returns `undefined`. Keep the original promise for its data. |

Methods on an old handle cannot finish a newer operation. An optional `label` replaces the starting message and the default progress message. A retry retains that label, the callback and the external `signal` option. If that signal has already aborted, start a new task with a fresh signal instead. For promise tracking, reject unsuccessful responses before calling `track`. A resolved HTTP response can still carry an error status.

```js
const save = actor.task('save', { label: 'Saving draft', onChange })
const operation = saveDraft({ signal: save.signal })
save.track(operation)
```

### Status and progress

`onChange(status)` runs synchronously for the initial status and subsequent changes, including waiting steps and the terminal event. Use the supplied snapshot inside the callback. The initial call occurs before `actor.task()` returns. Each snapshot contains `preset`, `action`, `label`, `progress` (a percentage or `null`) and `phase`. The phases are `running`, `stalled`, `succeeded`, `failed`, `cancelled`, `interrupted` and `destroyed`. The terminal snapshot identifies the first outcome action during normal playback. Read `actor.state` for the current target as the ending plays.

For an upload, let browser progress events drive the meter. A completed body transfer can still be waiting on the server. Check the server's response before reporting success. Use a labeled `<progress id="meter" max="100" aria-label="Upload"></progress>` and a separate `<p role="status" id="status"></p>`.

```js
function upload(file) {
  const meter = document.querySelector('#meter')
  const message = document.querySelector('#status')
  const task = actor.task('upload', {
    onChange({ progress, label }) {
      if (progress === null) meter.removeAttribute('value')
      else meter.value = progress
      if (message.textContent !== label) message.textContent = label
    }
  })
  const xhr = new XMLHttpRequest()
  xhr.open('POST', '/upload')
  task.signal.addEventListener('abort', () => xhr.abort(), { once: true })
  xhr.upload.onprogress = event => {
    const known = event.lengthComputable && event.total > 0
    task.progress(known ? 100 * event.loaded / event.total : null)
  }
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300) task.succeed()
    else task.fail()
  }
  xhr.onerror = () => task.fail()
  xhr.onabort = () => task.cancel()
  xhr.send(file)
  return task
}
```

Keep announcements concise. Update the live region only when the message changes. The meter carries the numeric value independently. Call `task.stall()` when your application detects that transfer has stopped.

### Presets

`M.presets` is a deeply frozen map. Each entry defines a display `title`, starting `label`, timed `steps`, percentage thresholds in `progress`, a `stalled` action, `success` and `failure` paths, and `done` and `failed` messages.

| Preset | While waiting | Progress thresholds | Stalled | Success | Failure |
| --- | --- | --- | --- | --- | --- |
| `search` | Searching → Thinking → Worried → Panicking | 0% Searching, 50% Reading, 85% Thinking | Worried | Relieved → Approved | Error → Facepalm |
| `ai` | Listening → Thinking → Watch | 0% Listening, 15% Thinking, 55% Typing, 90% Writing | Worried | Talking → Approved | Confused → Error |
| `upload` | Typing → Watch → Waiting | 0% Typing, 25% Writing, 90% Watch | Worried | Relieved → Approved | Error → Rejected |
| `download` | Listening → Watch → Waiting | 0% Listening, 25% Reading, 90% Watch | Confused | Reading → Approved | Error → Facepalm |
| `install` | Reading → Typing → Experiment | 0% Reading, 20% Typing, 70% Experiment, 95% Watch | Worried | Celebrating → Approved | Error → Crying |
| `connect` | Searching → Listening → Watch | 0% Searching, 35% Listening, 80% Talking | Confused | Talking → Approved | Error → Worried |
| `auth` | Typing → Reading → Waiting | 0% Typing, 40% Reading, 80% Thinking | Watch | Approved | Rejected |
| `payment` | Reading → Thinking → Waiting | 0% Reading, 40% Thinking, 80% Waiting | Watch | Approved | Rejected |
| `save` | Writing → Watch | 0% Writing, 75% Reading | Worried | Approved | Error → Worried |
| `image` | Thinking → Experiment → Watch | 0% Thinking, 20% Experiment, 85% Searching | Confused | Celebrating | Facepalm → Error |
| `empty` | Confused → Searching → Waiting | 0% Searching, 60% Reading | Watch | Relieved → Approved | Confused → Rejected |
| `offline` | Worried → Searching → Sleeping | 0% Searching, 55% Listening | Waiting | Waking → Relieved | Worried → Sleeping |
| `404` | Searching → Confused → Waiting | 0% Searching, 65% Reading | Watch | Relieved → Approved | Confused → Facepalm |
| `500` | Error → Facepalm → Waiting | 0% Typing, 55% Experiment, 90% Watch | Worried | Relieved → Celebrating | Error → Rejected |

The final waiting action holds until a new event arrives. Both endings return to Idle. An empty result, offline state, 404 or 500 describes an existing condition. Success signals recovery.

### Manual control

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

Use a dedicated HTML container. Mount replaces its contents with a single inline SVG with a `352 × 352` viewBox. Size the container with CSS. Each mount owns its animation clock. Actors loaded from the same runtime share one browser frame request. The last pause or teardown releases that request. A live mount uses the browser DOM and `requestAnimationFrame`. In a server-rendered app, mount on the client after the host element exists.

| Handle member | Behavior |
| --- | --- |
| `actor.sequence(steps, options?)` | Starts [a timed sequence](#sequences) and returns its playback handle. |
| `actor.task(preset, options?)` | Starts [an event-driven task](#tasks) and returns its handle. |
| `actor.set(action)` | Interrupts any sequence or task and requests a destination synchronously. Repeating the current target during playback preserves its motion. While paused, selecting a target shows its settled pose immediately. |
| `actor.face(direction)` | Mirrors the current sample in place. Accepts `'left'` or `'right'`. |
| `actor.appearance(options?)` | Replaces the [theme, paints and label](#appearance) in place, including while paused. |
| `actor.facing` | Read-only current direction. |
| `actor.state` | Read-only canonical name of the requested destination. It updates at the start of the move. |
| `actor.pause()` or `actor.pause(true)` | Stops the clock and keeps the current frame on screen. |
| `actor.pause(false)` | Resumes playback. |
| `actor.speed(rate)` | Sets a positive finite multiplier for transitions and loops. The default is `1`. Use `0.5` for half speed. Zero, negative and nonfinite rates are ignored. |
| `actor.destroy()` | Cancels scheduled playback and removes the SVG. Destroy the old handle before replacing or remounting a view. |

The manual methods `set`, `face`, `appearance`, `pause`, `speed` and `destroy` return `undefined`. An uninterrupted move between different settled actions takes `M.duration` seconds of animation time, currently one second at normal speed. A redirect can take a different amount of time. A single animation tick advances at most 100 ms before the speed multiplier, so a background tab can fall behind wall time.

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

### Appearance

Pass these options to `mount`, `frameSVG` or `transitionSVG`. On a mounted character, `actor.appearance(options)` replaces the entire appearance. Omitted fields return to their defaults. Calling it without arguments restores the original look. It preserves direction, pose, animation time and any active task or sequence.

```js
actor.appearance({ theme: 'dark', label: 'Checking files' })
actor.appearance({ theme: 'auto', label: '' })  // Next to a text status
actor.appearance({ stroke: '#132842', fill: '#fff9e6', label: 'Checking files' })
actor.appearance()
```

| Option | Behavior |
| --- | --- |
| `theme` | `'light'` uses black outlines and white interiors. `'dark'` reverses the paints. `'auto'` follows the system color scheme on a mounted actor. A static SVG records the scheme at render time and falls back to light without a browser. |
| `stroke` | Overrides the ink, including solid details such as pupils. Use an opaque hex string like `'#123'` or `'#112233'`. |
| `fill` | Overrides white interiors and overlapping layers with a solid hex color. The space around the drawing stays transparent. |
| `label` | Names the image. An empty string sets `aria-hidden="true"`. An omitted label gives a mounted actor its character and action, and leaves a raw frame unnamed. |

In [Configure](gallery.md#configure), try white ink on black fill against `#171715` for a dark panel, or `#132842` on `#fff9e6` against white for a light panel. Check both ratios. The preview warns when either drops below 3:1. Match the real page background and test both system themes when overriding one paint. The background and preview caption stay outside the exported SVG. **Save SVG** uses the first settled frame of the selected action, independent of preview playback.

### Accessibility

At mount time, `prefers-reduced-motion: reduce` starts the actor paused. A sequence displays its first step until playback resumes. Application events still update a paused character and its text status. Success and failure show static Approved and Error poses respectively. To follow later preference changes, listen to the media query's `change` event and call `actor.pause(event.matches)`. Remove that listener on teardown. Keep any explicit user pause in effect when the preference changes.

The [bindings](bindings.md) follow reduced-motion changes automatically. Announce meaningful status changes once, independently of frames. Use `label: ''` when a textual status already describes the image. For a standalone inline SVG, supply a meaningful `label`. For an external SVG in an `<img>`, set the HTML `alt` attribute, using `alt=""` for decoration.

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

`M.characters` lists the case-sensitive IDs `boss`, `robot`, `octo`, `ghost`, `skeleton`, `alien`. `M.states[kind]` lists that character's canonical actions. Each performs all 50. Action inputs are case-insensitive. `Success` resolves to `Approved`. Use canonical spelling when indexing `M.actions`.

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
| Scanning | target → align → sweep → detect |
| Digging | grip → plant → scoop → toss |
| Building | aim → lift → strike → check |
| Fixing | inspect → grip → turn → test |
| Calculating | count → key → solve → check |
| Sorting | choose → lift → shift → stack |
| Painting | aim → dip → brush → admire |
| Packing | open → fill → fold → seal |
| Delivering | lift → balance → carry → offer |
| Inspecting | notice → raise → focus → verify |
| Cleaning | spot → reach → scrub → shine |
| Suspicious | notice → narrow → lean → watch |
| Surprised | notice → startle → recoil → stare |
| Frustrated | tense → clench → strain → vent |
| Embarrassed | realize → flinch → hide → peek |
| Amazed | notice → widen → marvel → sparkle |
| Bored | wait → droop → slump → sigh |
| Drinking | reach → raise → sip → savor |
| Pacing | shift → step → turn → return |
| Peeking | duck → edge → peek → retreat |
| Hiding | startle → duck → cover → freeze |
| Dancing | bounce → swing → step → groove |
| Meditating | settle → center → inhale → exhale |
| Dizzy | stumble → sway → spin → steady |
| Shrugging | pause → turn → lift → wonder |
| Waving | spot → raise → wave → greet |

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
