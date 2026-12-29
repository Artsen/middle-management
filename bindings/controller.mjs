// All three hosts delegate animation and task lifetimes to the same mount().
// Only changed props are replayed. A parent rerender must not cancel a task.
export const fields = ['character','action','facing','speed','paused','theme','stroke','fill','label']

function normalize(runtime, props) {
  const {
    character = runtime.characters[0], action = 'Idle',
    facing = runtime.defaultFacing[character], speed = 1, paused = false,
    theme, stroke, fill, label
  } = props
  return { character, action, facing, speed, paused, theme, stroke, fill, label }
}
const appearance = ({theme, stroke, fill, label}) => ({theme, stroke, fill, label})

// Retain this initial markup across updates. The mounted actor owns the DOM
// after hydration. A stable light fallback avoids server/client differences
// for 'auto', which follows the system once the live actor mounts.
export function poster(runtime, props) {
  const p = normalize(runtime, props)
  const options = { ...appearance(p), facing: p.facing, label: p.label ?? p.character + ' ' + p.action }
  if (options.theme === 'auto') options.theme = 'light'
  return runtime.frameSVG(p.character, p.action, 0, 0, options)
}

export function connect(host, runtime, props) {
  const motion = host.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
  let last, actor = null
  function pause() {
    actor?.pause(!!last.paused || !!motion?.matches)
  }
  function update(props) {
    const next = normalize(runtime, props)
    if (!Number.isFinite(next.speed) || next.speed <= 0) throw RangeError('Speed must be positive and finite.')
    const prev = last
    if (!actor || next.character !== prev.character) {
      actor?.destroy()
      actor = null
      actor = runtime.mount(host, next.character, next.action, { ...appearance(next), facing: next.facing })
      last = next
      actor.speed(next.speed)
      pause()
      return
    }
    if (['theme','stroke','fill','label'].some(key => next[key] !== prev[key])) {
      actor.appearance(appearance(next))
    }
    if (next.facing !== prev.facing) actor.face(next.facing)
    if (next.speed !== prev.speed) actor.speed(next.speed)
    last = next
    if (next.paused !== prev.paused) pause()
    if (next.action !== prev.action) actor.set(next.action)
  }
  update(props)
  motion?.addEventListener?.('change', pause)
  return {
    get actor() { return actor },
    update,
    destroy() {
      motion?.removeEventListener?.('change', pause)
      actor?.destroy()
      actor = null
    }
  }
}
