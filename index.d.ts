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
  readonly Error: readonly ['zap', 'second', 'third', 'smoke']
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
export interface FacingOptions {
  /** Omitting this preserves the original drawing for that performer. */
  facing?: Facing
}
export declare const defaultFacing: Readonly<Record<Character, Facing>>

export interface Actor {
  readonly facing: Facing
  /** Mirror the current frame immediately without restarting playback. */
  face(direction: Facing): void
  /** The requested destination, including while moving. */
  readonly state: Action
  /** Redirect from the current sample. While paused, show the target immediately. */
  set<S extends string>(action: Input<S>): void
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
