/** The six case-sensitive IDs accepted by the renderer. */
export declare const characters: readonly [
  'boss', 'robot', 'octo', 'ghost', 'skeleton', 'alien'
]
export type Character = typeof characters[number]

/** Ordered beats shared by all performers. Cue frame numbers depend on the performer. */
export declare const actions: {
  readonly Idle: readonly ['rest']
  readonly Orders: readonly ['look', 'prepare', 'point', 'emphasize']
  readonly Waiting: readonly ['glance', 'fold', 'settle', 'sigh']
  readonly Watch: readonly ['glance', 'raise', 'check', 'tap']
  readonly Talking: readonly ['look', 'gesture', 'speak', 'emphasize']
  readonly Listening: readonly ['notice', 'lean', 'listen', 'respond']
  readonly Thinking: readonly ['pause', 'ponder', 'wonder', 'resolve']
  readonly Reading: readonly ['reach', 'open', 'scan', 'turn']
  readonly Writing: readonly ['reach', 'ready', 'write', 'finish']
  readonly Typing: readonly ['reach', 'retrieve', 'open', 'type']
  readonly Experiment: readonly ['lift', 'tilt', 'pour', 'react']
  readonly Approved: readonly ['smile', 'lift', 'show', 'celebrate']
  readonly Rejected: readonly ['frown', 'lift', 'turn', 'emphasize']
  readonly Error: readonly ['zap', 'second', 'third', 'smoke']
  readonly Searching: readonly ['notice', 'equip', 'sweep', 'inspect']
  readonly Sleeping: readonly ['droop', 'settle', 'doze', 'snore']
  readonly Waking: readonly ['stir', 'open', 'stretch', 'focus']
  readonly Worried: readonly ['sense', 'glance', 'tense', 'fret']
  readonly Panicking: readonly ['alarm', 'recoil', 'flail', 'scramble']
  readonly Relieved: readonly ['brace', 'release', 'exhale', 'recover']
  readonly Crying: readonly ['wince', 'well', 'spill', 'sob']
  readonly Confused: readonly ['pause', 'tilt', 'puzzle', 'question']
  readonly Celebrating: readonly ['windup', 'spring', 'cheer', 'shower']
  readonly Facepalm: readonly ['realize', 'raise', 'cover', 'sink']
  readonly Scanning: readonly ['target', 'align', 'sweep', 'detect']
  readonly Digging: readonly ['grip', 'plant', 'scoop', 'toss']
  readonly Building: readonly ['aim', 'lift', 'strike', 'check']
  readonly Fixing: readonly ['inspect', 'grip', 'turn', 'test']
  readonly Calculating: readonly ['count', 'key', 'solve', 'check']
  readonly Sorting: readonly ['choose', 'lift', 'shift', 'stack']
  readonly Painting: readonly ['aim', 'dip', 'brush', 'admire']
  readonly Packing: readonly ['open', 'fill', 'fold', 'seal']
  readonly Delivering: readonly ['lift', 'balance', 'carry', 'offer']
  readonly Inspecting: readonly ['notice', 'raise', 'focus', 'verify']
  readonly Cleaning: readonly ['spot', 'reach', 'scrub', 'shine']
  readonly Suspicious: readonly ['notice', 'narrow', 'lean', 'watch']
  readonly Surprised: readonly ['notice', 'startle', 'recoil', 'stare']
  readonly Frustrated: readonly ['tense', 'clench', 'strain', 'vent']
  readonly Embarrassed: readonly ['realize', 'flinch', 'hide', 'peek']
  readonly Amazed: readonly ['notice', 'widen', 'marvel', 'sparkle']
  readonly Bored: readonly ['wait', 'droop', 'slump', 'sigh']
  readonly Drinking: readonly ['reach', 'raise', 'sip', 'savor']
  readonly Pacing: readonly ['shift', 'step', 'turn', 'return']
  readonly Peeking: readonly ['duck', 'edge', 'peek', 'retreat']
  readonly Hiding: readonly ['startle', 'duck', 'cover', 'freeze']
  readonly Dancing: readonly ['bounce', 'swing', 'step', 'groove']
  readonly Meditating: readonly ['settle', 'center', 'inhale', 'exhale']
  readonly Dizzy: readonly ['stumble', 'sway', 'spin', 'steady']
  readonly Shrugging: readonly ['pause', 'turn', 'lift', 'wonder']
  readonly Waving: readonly ['spot', 'raise', 'wave', 'greet']
}
export type Action = keyof typeof actions
export type Beat<A extends Action = Action> = typeof actions[A][number]
export type Cues<A extends Action> =
  A extends Action ? Readonly<Record<Beat<A>, number>> : never

// Validate literal names without losing the exact cue names for each action.
type CanonicalNames = { [A in Action as Lowercase<A>]: A } & { success: 'Approved' }
type Input<S extends string> = S & (Lowercase<S> extends keyof CanonicalNames ? unknown : never)
type Canonical<S extends string> = CanonicalNames[Lowercase<S> & keyof CanonicalNames]

export declare const states: Readonly<Record<Character, readonly Action[]>>
/** One example move per character. Use route() for actual navigation. */
export declare const pairs: Readonly<Record<Character, readonly [Action, Action]>>
/** Seconds per uninterrupted state change at normal speed. */
export declare const duration: 1

export type Facing = 'left' | 'right'
export type Theme = 'light' | 'dark' | 'auto'
export interface AppearanceOptions {
  /** Defaults to light. Auto samples the browser color preference and follows changes when mounted. */
  theme?: Theme
  /** Opaque #rgb or #rrggbb. Replaces the black ink in the source art. */
  stroke?: string
  /** Opaque #rgb or #rrggbb. Replaces the white paper, leaving the surroundings transparent. */
  fill?: string
  /** A nonempty string names this image. An empty string marks it decorative. */
  label?: string
}
export interface FacingOptions extends AppearanceOptions {
  /** Omitting this preserves the original drawing for that performer. */
  facing?: Facing
}
export declare const defaultFacing: Readonly<Record<Character, Facing>>

export interface TimedStep {
  readonly action: Action
  /** Milliseconds of playback time, including the transition. Minimum 1. */
  readonly ms: number
}
/** A bare action occupies 2,000 ms. */
export type SequenceStep = Action | TimedStep
export interface StepEvent {
  readonly action: Action
  /** Zero-based index within the sequence. */
  readonly index: number
  /** One-based pass through the sequence. */
  readonly iteration: number
}
export interface SequenceOptions {
  /** Total passes. Defaults to one. Use Infinity for continuous playback. */
  loops?: number
  signal?: AbortSignal
  onStep?: (step: StepEvent) => void
}
export type PlaybackResult = 'completed' | 'cancelled' | 'interrupted' | 'destroyed'
export interface Playback {
  readonly active: boolean
  readonly finished: Promise<PlaybackResult>
  /** Stop this sequence and return to Idle if still active. */
  cancel(): void
}

export interface PresetDefinition {
  readonly title: string
  readonly label: string
  readonly steps: readonly TimedStep[]
  readonly progress: readonly { readonly at: number, readonly action: Action }[]
  readonly stalled: Action
  readonly success: readonly Action[]
  readonly failure: readonly Action[]
  readonly done: string
  readonly failed: string
}
/** Read-only event mappings available on every character. */
export declare const presets: Readonly<Record<
  'search' | 'ai' | 'upload' | 'download' | 'install' | 'connect' | 'auth' |
  'payment' | 'save' | 'image' | 'empty' | 'offline' | '404' | '500',
  PresetDefinition
>>
export type Preset = keyof typeof presets
export interface TaskStatus {
  readonly preset: Preset
  readonly phase: 'running' | 'stalled' | 'succeeded' | 'failed' | 'cancelled' | 'interrupted' | 'destroyed'
  readonly action: Action
  /** Application-reported percentage, or null when the total is unknown. */
  readonly progress: number | null
  readonly label: string
}
export interface TaskOptions {
  signal?: AbortSignal
  label?: string
  /** Called synchronously with the initial status and each change. */
  onChange?: (status: TaskStatus) => void
}
export interface Task {
  readonly active: boolean
  readonly status: TaskStatus
  /** Pass to abortable work to stop it on cancellation, replacement or teardown. */
  readonly signal: AbortSignal
  /** Report 0–100 or pass null to resume indeterminate playback. */
  progress(percent: number | null, label?: string): void
  stall(label?: string): void
  succeed(label?: string): void
  fail(label?: string): void
  cancel(): void
  /** Start a fresh attempt with the same preset and options. */
  retry(): Task
  /** Observe an existing operation. Keep the original promise to consume its value. */
  track(promise: PromiseLike<unknown>): void
}

export interface Actor {
  readonly facing: Facing
  /** Mirror the current frame immediately without restarting playback. */
  face(direction: Facing): void
  /** Replace visual options on this exact frame. Omitted fields return to their defaults. */
  appearance(options?: AppearanceOptions): void
  /** The requested destination, including while moving. */
  readonly state: Action
  /** Redirect from the current sample. While paused, show the target immediately. */
  set<S extends string>(action: Input<S>): void
  /** Play a nonempty list on this actor's animation clock. */
  sequence(steps: readonly SequenceStep[], options?: SequenceOptions): Playback
  /** Start an event-driven status display for one operation. */
  task(preset: Preset, options?: TaskOptions): Task
  /** Omit the argument to pause. Pass false to resume. */
  pause(stop?: boolean): void
  /** Positive, finite playback multiplier. */
  speed(rate: number): void
  /** Cancel playback and remove this actor's SVG. */
  destroy(): void
}

/** Replace the host's contents with one independently controlled SVG actor. */
export declare function mount<S extends string = 'Idle'>(
  element: Element, kind: Character, initial?: Input<S>, options?: FacingOptions
): Actor

/** Render one settled pose. Both clock arguments use seconds. */
export declare function frameSVG<S extends string>(
  kind: Character, action: Input<S>, seconds?: number, heldSeconds?: number, options?: FacingOptions
): string

/** Sample a move at normalized progress, optionally using a separate loop clock. */
export declare function transitionSVG<F extends string, T extends string>(
  kind: Character, from: Input<F>, to: Input<T>, progress: number, seconds?: number, options?: FacingOptions
): string

export declare function route<F extends string, T extends string>(
  kind: Character, from: Input<F>, to: Input<T>
): Action[]

export declare function canAnimate<F extends string, T extends string>(
  kind: Character, from: Input<F>, to: Input<T>
): boolean

/** Cue onsets in the 60-frame entry from Idle. */
export declare function cues<S extends string>(
  kind: Character, action: Input<S>
): Cues<Canonical<S>>

/** Active beat on entry from Idle, or rest before the first cue. */
export declare function beatAt<S extends string>(
  kind: Character, action: Input<S>, progress: number
): Beat<Canonical<S>> | 'rest'

export interface API {
  presets: typeof presets
  defaultFacing: typeof defaultFacing
  mount: typeof mount
  frameSVG: typeof frameSVG
  transitionSVG: typeof transitionSVG
  route: typeof route
  canAnimate: typeof canAnimate
  duration: typeof duration
  states: typeof states
  pairs: typeof pairs
  characters: typeof characters
  actions: typeof actions
  cues: typeof cues
  beatAt: typeof beatAt
}

declare const MiddleManagement: API
export default MiddleManagement

declare global {
  var MiddleManagement: API
}
