import type { StatusActorElement } from './element-factory.js'
export type { StatusActorElement } from './element-factory.js'

export declare function defineStatusActor(tag?: string): (new () => StatusActorElement) | undefined

declare global {
  interface HTMLElementTagNameMap {
    'mm-actor': StatusActorElement
  }
}
