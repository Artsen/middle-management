import type { Actor, Character } from '../index.js'
import type { Runtime, StatusActorProps } from './controller.js'

export interface StatusActorElement<K extends Character = Character> extends HTMLElement, StatusActorProps<K> {
  readonly actor: Actor | null
}

export declare function defineStatusActor<K extends Character>(
  runtime: Runtime<K>, tag?: string
): (new () => StatusActorElement<K>) | undefined
