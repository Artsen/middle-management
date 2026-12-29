# Middle Management

[![CI](https://github.com/Artsen/middle-management/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Artsen/middle-management/actions/workflows/ci.yml)
[![Version 8.0.0](docs/badges/version.svg)](CHANGELOG.md)
[![300 SVG loops](docs/badges/loops.svg)](docs/gallery.md)
[![TypeScript declarations included](docs/badges/types.svg)](index.d.ts)
[![Zero runtime dependencies](docs/badges/deps.svg)](package.json)

**Give your loading screens a little character.** The Boss scans the horizon with binoculars. Octo peers through three magnifying glasses without spilling his coffee. The Skeleton picks up his own skull for a better look.

Middle Management turns application events into animated SVG with bold black outlines and white fills by default. Choose one of six performers and any of 50 actions. Use it for a search, a file transfer, an AI request or any other wait.

[![The Boss hammers a nail, the Robot sorts, Octo drinks, the Ghost paints, the Skeleton digs and the Alien scans.](docs/images/workshop.gif)](docs/gallery.md)

**[Download the playground](https://github.com/Artsen/middle-management/releases/download/v8.0.0/middle-management.html)** · [Roadmap](ROADMAP.md) · [Download ZIP](https://github.com/Artsen/middle-management/archive/refs/heads/main.zip) · [Gallery](docs/gallery.md) · [API reference](docs/api.md) · [Connect app events](docs/api.md#connect-app-events) · [Contributing](CONTRIBUTING.md)

## New in v8

**Take one character into your app.** Open **Configure** in the [offline playground](https://github.com/Artsen/middle-management/releases/download/v8.0.0/middle-management.html) or append `#configure` to the local URL. Try Robot → Typing, match your app’s background, then choose **Copy code**. The preview checks outline contrast against both the fill and the background.

[![Configure shows a left-facing Robot typing in dark mode, color controls and ready-to-copy code.](docs/images/configure.png)](docs/gallery.md#configure)

| Your app | Start here |
| --- | --- |
| Plain HTML | Unzip the [six browser scripts](https://github.com/Artsen/middle-management/releases/download/v8.0.0/characters-v8.zip). Copy the selected script beside [your page](#add-one-character). |
| JavaScript or TypeScript | [Install the package](#use-it-as-a-package) and import just the performer you need. Each one knows all 50 actions and 14 event presets. |
| Web Component, React or Vue | Use the [framework examples](docs/bindings.md) for live prop changes, server-rendered fallbacks and cleanup. |
| A still image | Choose **Save SVG** for an accessible first frame. Use an empty label for a decorative image next to visible status text. |

For a single performer, the browser scripts range from **27 to 97 kB gzipped**. The full cast is **257 kB**. Use the full library when people can switch among all six characters. [Sizes and timing](docs/performance.md) · [Themes and labels](docs/api.md#appearance) · [Release files](https://github.com/Artsen/middle-management/releases/tag/v8.0.0)

## Sequences and app events

**Sequence** lets you choreograph all six performers. Choose actions, set the duration of each step in seconds, reorder them and repeat the sequence. Edit it while it runs, then press **Run again** to redirect the cast mid-gesture. Expand **JavaScript** to copy the settings for the first character.

**App events** lets you try [14 presets](docs/api.md#presets) without credentials or network access. Use `#sequence` or `#events` at the end of the playground URL to open either mode directly.

[![App events with the cast getting worried during a search. The user can report progress, retry or choose an outcome.](docs/images/events.png)](docs/gallery.md#app-events)

| Try this in App events | What to watch for |
| --- | --- |
| Start **Search** and wait seven seconds at 1×. | Searching → Thinking → Worried → Panicking. Press **Succeed** at any point for Relieved → Approved → Idle. |
| Start **Upload**, drag the slider, then choose **Stall** and **Resume**. | The characters react to the current percentage. Even at 100%, the app must confirm the outcome. |
| Press **Retry**, then **Send late success**. | The prior attempt cannot finish the new request. Open **Event history** to see the ignored reply. |
| Type `robot` into **Search 300 poses** and press **Find**. | A real local search counts rendered poses, reports progress, and finishes on its own. Try cancelling it halfway through. |

Use the [sequence editor](docs/gallery.md#sequence) for a fixed timeline. A [task](docs/api.md#tasks) can wait indefinitely for application events. Pausing freezes the animation clock. A running operation can still complete, and its status stays readable with reduced motion.

### Run a sequence

After mounting a character as `actor`, supply actions and durations in milliseconds. These durations include the transitions. A plain action name gets two seconds.

```js
const play = actor.sequence([
  'Scanning',
  { action: 'Sorting', ms: 3000 },
  'Packing',
  'Delivering',
  'Approved'
], { loops: 2 })

play.finished.then(result => console.log(result))
// Call play.cancel() to return to Idle early.
```

### Connect a real request

This example uses a same-origin endpoint that returns JSON. Replace the URL with your app's search route. Starting a new search cancels the previous request through its abort signal. Late results cannot finish a newer attempt.

```html
<div id="agent" aria-hidden="true" style="width:160px"></div>
<p id="status" role="status">Ready</p>
<button id="search">Search</button>
<button id="cancel">Cancel</button>
<script src="./middle.js"></script>
<script>
  const actor = MiddleManagement.mount(document.getElementById('agent'), 'octo')
  const label = document.getElementById('status')
  let current

  document.getElementById('search').onclick = () => {
    const job = actor.task('search', {
      onChange(status) {
        if (label.textContent !== status.label) label.textContent = status.label
      }
    })
    current = job
    const request = fetch('/api/search?q=coffee', { signal: job.signal })
      .then(response => {
        if (!response.ok) throw Error('Search failed')
        return response.json()
      })
    job.track(request)
  }
  document.getElementById('cancel').onclick = () => current?.cancel()
</script>
```

Read the [full search and retry example](docs/api.md#search-with-cancellation-and-retry) to render the results, or [wire up upload progress](docs/api.md#status-and-progress) with a native progress bar.

## Character tour

Choose **Play all** for the complete set of 50 actions. **New in v7** tours the 26 work, reaction and downtime additions. [Watch the v7 preview](https://github.com/Artsen/middle-management/releases/download/v7.0.0/v7-preview.mp4). **New in v6** still plays the ten earlier additions, from Searching through Facepalm. **Role swap** lets you choose the performer and action on each side.

[See the nine pose sheets](docs/gallery.md#action-sheets) · [Browse the 50 strips](docs/gallery.md#frame-strips)

## Try it offline

Open the standalone HTML from the release, or unzip the repository and open **[index.html](index.html)** in a browser. When running from source, keep `middle.js` beside it. All six start in Idle. Choose an action for everyone, direct one character from its menu, or turn them around with the direction button. **Compare** lets you step through the same beat across the cast.

[![The playground in Live mode with six independent actions and the shared controls.](docs/images/live.png)](docs/gallery.md#player-screenshots)

Open **[examples/request.html](examples/request.html)** to try a simulated AI request. Pick an outcome, start the request, then cancel it mid-gesture or let it finish. Both demos run locally without a build, a key or a network connection.

## Add one character

Copy [robot.js](characters/robot.js) next to an HTML page. You can also use the full `middle.js` here. This example mounts once and changes the action whenever someone clicks the button.

```html
<div id="agent" style="width: 160px">Robot ready</div>
<button id="task">Start typing</button>
<script src="./robot.js"></script>
<script>
  const agent = MiddleManagement.mount(
    document.querySelector('#agent'), 'robot', 'Idle', { facing: 'left' }
  )
  const task = document.querySelector('#task')
  task.onclick = () => {
    const start = agent.state !== 'Typing'
    agent.set(start ? 'Typing' : 'Approved')
    task.textContent = start ? 'Approve' : 'Start typing'
  }
</script>
```

Change the action whenever the underlying task changes. A second call to `set()` during a move continues from the current pose. Use `pause()`, `pause(false)` and `speed(0.5)` to control playback. Call `destroy()` when removing the view.

## Use it as a package

With SSH access to the private repository, install directly from GitHub. The tag selects this release.

```sh
npm install git+ssh://git@github.com/Artsen/middle-management.git#v8.0.0
```

You can also [download the tarball](https://github.com/Artsen/middle-management/releases/download/v8.0.0/artsen-middle-management-8.0.0.tgz) or run `npm pack` in the repository. Install it with `npm install /path/to/artsen-middle-management-8.0.0.tgz`. The core has no runtime dependencies. React and Vue are optional peers. [TypeScript declarations](index.d.ts) are included.

For one Robot, give it a host such as `<div id="robot" style="width:96px">Ready</div>`. This example turns a real save promise into a status animation. Show the current status in a separate `<p id="message" role="status"></p>`.

```js
import { mount } from '@artsen/middle-management/robot'

const actor = mount(document.querySelector('#robot'), 'robot', 'Idle', {
  theme: 'auto', label: ''
})
const message = document.querySelector('#message')

export function showSave(promise) {
  actor.task('save', {
    onChange: status => { message.textContent = status.label }
  }).track(promise)
}

// Call this when the view goes away.
export function dispose() { actor.destroy() }
```

Use the full cast when one view needs several performers.

```js
import { mount } from '@artsen/middle-management'

const lead = mount(document.querySelector('#lead'), 'boss', 'Idle', { facing: 'right' })
const worker = mount(document.querySelector('#worker'), 'alien', 'Idle', { facing: 'left' })

function onSearchStarted() {
  lead.set('Waiting')
  worker.set('Reading')
}

function onStreamStarted() {
  lead.set('Watch')
  worker.set('Writing')
}
```

CommonJS consumers can use `const { frameSVG } = require('@artsen/middle-management')`. Render individual frames without a DOM, or use [the full event example](docs/api.md#connect-app-events) for mounted playback with a text status.

## Face either way

```js
worker.face('right')           // Turn in place, even halfway through a move.
worker.face('left')
console.log(worker.facing)     // 'left'
```

[![Each of the six performers points left in the first row and right in the second.](docs/images/facing.png)](docs/api.md#direction)

Direction is independent of action. The whole drawing mirrors, including props and effects. A turn leaves the animation clock alone. Omit `facing` to use the original artwork. [Static frames and transitions](docs/api.md#direction) take the same option.

## Meet the cast

| Character ID | Signature move |
| --- | --- |
| [`boss`](idle/Boss.svg) | Pounds the keyboard with two angry fingers. |
| [`robot`](idle/Robot.svg) | Pulls a laptop from behind his back and starts sweating once he types. |
| [`octo`](idle/Octo.svg) | Types with several tentacles while keeping his coffee steady. |
| [`ghost`](idle/Ghost.svg) | Cups both sides of his head to catch every word. |
| [`skeleton`](idle/Skeleton.svg) | Taps his skull while thinking. |
| [`alien`](idle/Alien.svg) | Runs four laptops at once. |

Every character performs all 50 actions. `Success` is an alias for `Approved`.

| Playground group | Actions |
| --- | --- |
| Core | Idle, Orders, Waiting, Watch, Talking, Listening, Thinking, Reading, Writing, Typing, Experiment, Approved, Rejected, Error |
| Status | Searching, Sleeping, Waking, Worried, Panicking, Relieved, Crying, Confused, Celebrating, Facepalm |
| Work | Scanning, Digging, Building, Fixing, Calculating, Sorting, Painting, Packing, Delivering, Inspecting, Cleaning |
| Reactions | Suspicious, Surprised, Frustrated, Embarrassed, Amazed |
| Downtime | Bored, Drinking, Pacing, Peeking, Hiding, Dancing, Meditating, Dizzy, Shrugging, Waving |

[All 300 poses](docs/gallery.md#action-sheets) · [50 frame strips](docs/gallery.md#frame-strips) · [Beat timing](docs/api.md#routes-and-cue-timing) · [Mobile layout](docs/gallery.md#mobile)

## Run the checks

Use Node.js 24 and npm. The development tools render screenshots, check SVG geometry and exercise the offline pages in Chromium.

```sh
npm ci
npx playwright install chromium
npm run check
```

`npm run build` regenerates the character files and creates two standalone HTML files in `dist/`. [CI](https://github.com/Artsen/middle-management/actions/workflows/ci.yml) checks the library and uploads the demos and npm tarball as a workflow artifact. The package is private and available from GitHub. It is unpublished on the npm registry.

[Development guide](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Security](SECURITY.md) · [Rights and usage](NOTICE.md)
