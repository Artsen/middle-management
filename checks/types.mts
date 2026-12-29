// Compile only. Exercise the public package entry point as a consumer would.
import M, {
  mount, frameSVG, transitionSVG, route, canAnimate, duration, states,
  pairs, characters, actions, cues, beatAt,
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
actor.destroy()

// @ts-expect-error Character IDs are lowercase.
M.mount(document.createElement('div'), 'Robot')
// @ts-expect-error This state is unknown.
actor.set('Researching')
// @ts-expect-error Reading has a scan cue, Typing does not.
cues('alien', 'Typing').scan
// @ts-expect-error The active target is read-only.
actor.state = 'Waiting'
