// Compile only. Exercise the public package entry point as a consumer would.
import M, {
  mount, frameSVG, transitionSVG, route, canAnimate, duration, states,
  pairs, characters, actions, cues, beatAt, presets,
  type Playback, type PlaybackResult, type Preset, type PresetDefinition,
  type SequenceOptions, type SequenceStep, type StepEvent, type TimedStep,
  type Task, type TaskOptions, type TaskStatus,
  type Action, type Actor, type API, type Beat, type Character, type Facing, defaultFacing
} from '@artsen/middle-management'

const api: API = globalThis.MiddleManagement
const kind: Character = characters[0]
const [from, to] = pairs[kind]
const actor: Actor = mount(document.createElement('div'), kind)
actor.set('sUcCeSs')
actor.set(states[kind][1])
actor.speed(1.2)
actor.pause()
actor.pause(false)
const facing: Facing = actor.facing
actor.face(defaultFacing[kind])
M.mount(document.createElement('div'), 'robot', 'Idle', { facing: 'right' })
frameSVG(kind, 'Typing', 2, 1, { facing })
transitionSVG(kind, from, to, 0.5, 2, { facing: 'left' })
// @ts-expect-error Only left or right.
actor.face('up')
// @ts-expect-error Direction is read-only.
actor.facing = 'left'
const target: Action = actor.state
const [first]: Action[] = route(kind, from, target)
const ok: boolean = canAnimate(kind, first, to)
const svg: string = frameSVG(kind, 'typing', 4, 1)
const change: string = transitionSVG(kind, from, to, 0.5, duration)
const onset: number = M.cues('robot', 'TYPING').type
const approval: number = cues('boss', 'Success').celebrate
const beat: Beat<'Typing'> | 'rest' = beatAt('robot', 'Typing', onset / 60)
const firstBeat: 'look' = api.actions.Orders[0]
const idle: 'rest' = actions.Idle[0]
const celebration: number = cues('octo', 'Celebrating').shower
const newAction: Action = 'Facepalm'
actor.set(newAction)
actor.set('searching')
const readout: number = cues('robot', 'sCaNnInG').detect
const delivered: Beat<'Delivering'> | 'rest' = beatAt('octo', 'Delivering', 0.67)
const lastBeat: 'greet' = actions.Waving[3]
const inspection: readonly Action[] = route('skeleton', 'FIXING', 'Inspecting')
actor.sequence(['Suspicious', 'Peeking', { action: 'Hiding', ms: 1200 }, 'Shrugging'])
// @ts-expect-error Inspecting owns verify. Scanning owns detect.
cues('ghost', 'Inspecting').detect

const controller = new AbortController()
const step: TimedStep = { action: 'Reading', ms: 1500 }
const steps: readonly SequenceStep[] = ['Searching', step, 'Idle']
const sequenceOptions: SequenceOptions = {
  loops: Infinity,
  signal: controller.signal,
  onStep({ index, iteration, action }: StepEvent) {
    const message: string = [index + 1, iteration, actions[action].length].join('/')
  }
}
const playback: Playback = actor.sequence(steps, sequenceOptions)
const pending: Promise<PlaybackResult> = playback.finished
if (playback.active) playback.cancel()
actor.sequence(['Waking', { action: 'Typing', ms: 2350 }], { loops: 2 })
const preset: Preset = 'search'
const definition: PresetDefinition = presets[preset]
const recovery: Action = api.presets['404'].success[0]
const threshold: number = M.presets.upload.progress[0].at
actor.sequence(definition.steps)

const options: TaskOptions = {
  label: 'Searching drafts',
  signal: controller.signal,
  onChange(status) {
    const value: number | null = status.progress
    const phase: TaskStatus['phase'] = status.phase
    const label: string = status.label
    const action: Action = status.action
    const key: Preset = status.preset
  }
}
const task: Task = actor.task(preset, options)
const signal: AbortSignal = task.signal
task.progress(30, '3 of 10')
task.stall()
task.progress(null)
if (task.active) task.fail('Failed to load drafts')
const retry: Task = task.retry()
retry.track(Promise.resolve(['a', 'b']))
retry.succeed()
actor.task('500').cancel()

// @ts-expect-error Unknown action.
actor.sequence(['Resuming'])
// @ts-expect-error A timed step needs milliseconds.
actor.sequence([{ action: 'Reading' }])
// @ts-expect-error Pass a numeric loop count or Infinity.
actor.sequence(['Idle'], { loops: true })
// @ts-expect-error Completion is observed through the promise.
playback.active = false
// @ts-expect-error A preset uses its key, not the action name.
actor.task('Searching')
// @ts-expect-error The percentage must be a number or null.
task.progress('90%')
// @ts-expect-error A task observes an operation already in progress.
task.track(() => Promise.resolve(0))
// @ts-expect-error An observed snapshot cannot be modified.
task.status.phase = 'failed'
// @ts-expect-error Progress mappings are immutable.
presets.download.progress[0].at = 85
// @ts-expect-error Action arrays are immutable.
presets.ai.success.push('Celebrating')
actor.destroy()

// @ts-expect-error Character IDs are lowercase.
M.mount(document.createElement('div'), 'Robot')
// @ts-expect-error This state is unknown.
actor.set('Researching')
// @ts-expect-error Reading has a scan cue, Typing does not.
cues('alien', 'Typing').scan
// @ts-expect-error The active target is read-only.
actor.state = 'Waiting'

const themed: import('@artsen/middle-management').AppearanceOptions = {
  theme: 'auto', stroke: '#311', fill: '#fff', label: 'Checking your draft'
}
actor.appearance(themed)
actor.appearance()
frameSVG(kind, 'Scanning', 1, 1, { ...themed, facing: 'left' })
transitionSVG(kind, 'Scanning', 'Idle', .7, 1, { theme: 'dark' })
// @ts-expect-error Unknown theme
actor.appearance({ theme: 'night' })
