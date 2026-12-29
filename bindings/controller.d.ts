import type { Character, Action, Actor, Facing, FacingOptions } from '../index.js'

export interface StatusActorProps<K extends Character = Character> extends FacingOptions {
  /** Defaults to the first (or only) character in this runtime. */
  character?: K
  action?: Action | 'Success'
  speed?: number
  paused?: boolean
}

/** Accepted by the factory entry points. Only the selected renderer needs to ship. */
export interface Runtime<K extends Character> {
  readonly characters: readonly K[]
  readonly defaultFacing: Readonly<Record<K, Facing>>
  mount(host: Element, character: K, action: Action, options: FacingOptions): Actor
  frameSVG(character: K, action: Action, seconds: number, held: number, options: FacingOptions): string
}
