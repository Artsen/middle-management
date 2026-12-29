# Web Component, React and Vue

[Install the package](../README.md#use-it-as-a-package) · [Playback API](api.md) · [Playground](../index.html)

For a fixed character, use a factory with a single-character import. The examples below all give a Robot the same job. Use the full-cast entry point when your app also lets people change the character. These are ESM imports for a bundler or an import map. Install the framework you use in your app. The Web Component has no framework dependency.

## Web Component

```html
<mm-robot action="Scanning" label="Checking files" style="width: 96px">
  Checking files
</mm-robot>

<script type="module">
  import robot from '@artsen/middle-management/robot'
  import { defineStatusActor } from '@artsen/middle-management/element/factory'

  defineStatusActor(robot, 'mm-robot')
  const indicator = document.querySelector('mm-robot')
  indicator.action = 'Inspecting'
  indicator.label = 'Verifying files'
</script>
```

For all six characters, import `{ defineStatusActor }` from `@artsen/middle-management/element` and call `defineStatusActor()` to upgrade `<mm-actor character="robot">`. Use a distinct tag for each runtime. Repeated registration with the same runtime and tag is safe. Registration only runs in a browser.

Text or a static image inside the tag remains visible until registration. The live actor renders in an open shadow root. Use the element’s `.actor` after connection to [run a sequence or a task](api.md#connect-app-events). Removing the element destroys the actor and clears that property. Reconnecting starts a new actor from its attributes.

## React

```jsx
'use client'

import { useRef } from 'react'
import robot from '@artsen/middle-management/robot'
import { createStatusActor } from '@artsen/middle-management/react/factory'

const StatusActor = createStatusActor(robot)

export function FileCheck({ verifying }) {
  const actor = useRef(null)
  return (
    <StatusActor ref={actor} style={{ width: 96 }}
      action={verifying ? 'Inspecting' : 'Scanning'}
      label={verifying ? 'Verifying files' : 'Checking files'} />
  )
}
```

For the full cast, use `import { StatusActor } from '@artsen/middle-management/react'` and pass `character="robot"`. Create the component outside the render function so React preserves it across updates. The forwarded ref holds the [Actor](api.md) directly, so an event handler can call `actor.current?.task('upload')`. For TypeScript, import `type Actor` from `@artsen/middle-management` and use `useRef<Actor | null>(null)`.

## Vue

```vue
<script setup>
import { shallowRef } from 'vue'
import robot from '@artsen/middle-management/robot'
import { createStatusActor } from '@artsen/middle-management/vue/factory'

defineProps({ verifying: Boolean })
const StatusActor = createStatusActor(robot)
const indicator = shallowRef(null)
</script>

<template>
  <StatusActor ref="indicator" style="width: 96px"
    :action="verifying ? 'Inspecting' : 'Scanning'"
    :label="verifying ? 'Verifying files' : 'Checking files'" />
</template>
```

For the full cast, use `import { StatusActor } from '@artsen/middle-management/vue'` and pass `character="robot"`. After mounting, use `indicator.value?.actor?.task('upload')`. A typed template ref can use `StatusActorRef` from the same module.

## Props and behavior

The Web Component accepts both attributes and properties. React and Vue accept these props and ordinary HTML attributes on a `span`. All three default to an inline block 8 em wide that fits its container. Set an explicit width in `style` to size the SVG.

| Name | Default | Behavior |
| --- | --- | --- |
| `character` | First character in the runtime | One of `boss`, `robot`, `octo`, `ghost`, `skeleton`, `alien`. A single-character build supplies its own default. A different character gets a new actor. |
| `action` | `Idle` | Choose a [shared action](api.md#cast-and-actions). Changing it interrupts the current task or sequence. |
| `facing` | Original direction | `left` or `right`. Mirroring keeps the current frame. |
| `speed` | `1` | Positive finite playback multiplier. In Vue, bind a number with `:speed="1.5"`. |
| `paused` | `false` | Freeze playback. For the Web Component, remove the boolean attribute to resume. The string `paused="false"` still counts as present. |
| `theme` | `light` | `light`, `dark` or `auto` to follow the system. |
| `stroke`, `fill` | Theme colors | Opaque `#rgb` or `#rrggbb` overrides. Both paints need to contrast with each other. Keep the outline visible against the app background. |
| `label` | Character and action | Supply a meaningful image name or pass an empty string to hide decorative art from assistive technology. |

Changing direction, colors, label or speed preserves the live actor and its current task. The wrappers only apply props that change. Use an imperative ref for event-driven playback and leave the `action` prop unchanged until a deliberate interruption. On unmount, the binding releases the animation clock, pending playback and preference listeners.

The bindings respect the browser’s reduced-motion preference, including changes while mounted. A new action displays its settled pose while paused. Keep the app’s status text independent of the animation, for example with a visible `<span role="status">Checking files</span>` next to an actor with `label=""`. Avoid announcing every frame.

React and Vue render a labeled SVG during server rendering. With `theme="auto"`, the initial server image uses the light palette. The actor follows the browser’s preference after hydration. A standalone SVG from the playground also works without a framework or JavaScript.

## TypeScript compatibility

React and Vue are optional peers. The React binding supports React 18 or later. The Vue binding supports Vue 3.3 or later. Install the framework your app uses.

If a single TypeScript project loads both React 18 types and Vue 3.3, their global JSX declarations can conflict over `key` and `IntrinsicElements`. We verified each binding separately with React 18.3.1 and Vue 3.3.13. The combined strict type check passed with React 18.3.1 and Vue 3.4.38, and with React 19.3.1 and Vue 3.5.48. Use one of these pairings or separate the two application type checks.
