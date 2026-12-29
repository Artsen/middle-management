import type { DefineComponent } from 'vue'
import type { Actor, Character } from '../index.js'
import type { Runtime, StatusActorProps } from './controller.js'

export type { StatusActorProps } from './controller.js'
export interface StatusActorRef { readonly actor: Actor | null }
export type StatusActorComponent<K extends Character = Character> =
  DefineComponent<StatusActorProps<K>, StatusActorRef>

export declare function createStatusActor<K extends Character>(runtime: Runtime<K>): StatusActorComponent<K>
