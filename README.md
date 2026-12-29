# Middle Management

[![CI](https://github.com/Artsen/middle-management/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Artsen/middle-management/actions/workflows/ci.yml)
[![Version 6.0.0](docs/badges/version.svg)](CHANGELOG.md)
[![144 SVG loops](docs/badges/loops.svg)](docs/gallery.md)
[![TypeScript declarations included](docs/badges/types.svg)](index.d.ts)
[![Zero runtime dependencies](docs/badges/deps.svg)](package.json)

**Give your loading screens a little character.** The Boss scans the horizon with binoculars. Octo peers through three magnifying glasses without spilling his coffee. The Skeleton picks up his own skull for a better look.

Middle Management turns application events into animated black-and-white SVG. Choose one of six performers and any of 24 actions. Use it for a search, a file transfer, an AI request or any other wait.

[![All six characters search, celebrate in sequence and start looking again.](docs/images/personality.gif)](docs/gallery.md)

**[Download the playground](https://github.com/Artsen/middle-management/releases/download/v6.0.0/middle-management.html)** · [Roadmap](ROADMAP.md) · [Download ZIP](https://github.com/Artsen/middle-management/archive/refs/heads/main.zip) · [Gallery](docs/gallery.md) · [API reference](docs/api.md) · [Connect app events](docs/api.md#connect-app-events) · [Contributing](CONTRIBUTING.md)

## New in v6

**60 new performances** bring the cast to 144 loops. Choose **New in v6** in the playground to tour Searching, Sleeping, Waking, Worried, Panicking, Relieved, Crying, Confused, Celebrating and Facepalm. In **Role swap** you can now choose both the performer and the action on each side.

[Watch all ten actions](https://github.com/Artsen/middle-management/releases/download/v6.0.0/v6-preview.mp4) · [See the pose sheets](docs/gallery.md#action-sheets) · [Get the package](https://github.com/Artsen/middle-management/releases/tag/v6.0.0)

## Try it offline

Open the standalone HTML from the release, or unzip the repository and open **[index.html](index.html)** in a browser. When running from source, keep `middle.js` beside it. All six start in Idle. Choose an action for everyone, direct one character from its menu, or turn them around with the direction button. **Compare** lets you step through the same beat across the cast.

[![The playground in Live mode with six independent actions and the shared controls.](docs/images/live.png)](docs/gallery.md#player-screenshots)

Open **[examples/request.html](examples/request.html)** to try a simulated AI request. Pick an outcome, start the request, then cancel it mid-gesture or let it finish. Both demos run locally without a build, a key or a network connection.

## Add one character

Copy `middle.js` next to an HTML page. This example mounts once and changes the action whenever someone clicks the button.

```html
<div id="agent" style="width: 160px"></div>
<button id="task">Start typing</button>
<script src="./middle.js"></script>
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
npm install git+ssh://git@github.com/Artsen/middle-management.git#v6.0.0
```

For a local install, run `npm pack` in the repository, then run `npm install /path/to/artsen-middle-management-6.0.0.tgz` in your app. The package has no runtime dependencies and includes [TypeScript declarations](index.d.ts).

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

Every character performs all 24 actions. `Success` is an alias for `Approved`.

| Purpose | Actions |
| --- | --- |
| Stand by | Idle, Waiting, Watch, Sleeping, Waking |
| Communicate | Orders, Talking, Listening |
| Work | Searching, Thinking, Reading, Writing, Typing, Experiment |
| Respond | Approved, Rejected, Error |
| React | Worried, Panicking, Relieved, Crying, Confused, Celebrating, Facepalm |

[All 144 poses](docs/gallery.md#action-sheets) · [24 frame strips](docs/gallery.md#frame-strips) · [Beat timing](docs/api.md#routes-and-cue-timing) · [Mobile layout](docs/gallery.md#mobile)

## Run the checks

Use Node.js 24 and npm. The development tools render screenshots, check SVG geometry and exercise the offline pages in Chromium.

```sh
npm ci
npx playwright install chromium
npm run check
```

`npm run build` creates two standalone HTML files in `dist/`. [CI](https://github.com/Artsen/middle-management/actions/workflows/ci.yml) checks the library and uploads the demos and npm tarball as a workflow artifact. The package is private and available from GitHub. It is unpublished on the npm registry.

[Development guide](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Security](SECURITY.md) · [Rights and usage](NOTICE.md)
