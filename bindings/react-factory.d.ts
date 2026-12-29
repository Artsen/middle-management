import type { ForwardRefExoticComponent, HTMLAttributes, RefAttributes } from 'react'
import type { Actor, Character } from '../index.js'
import type { Runtime, StatusActorProps as Common } from './controller.js'

export type StatusActorProps<K extends Character = Character> =
  Common<K> & Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'dangerouslySetInnerHTML'>
export type StatusActorComponent<K extends Character = Character> =
  ForwardRefExoticComponent<StatusActorProps<K> & RefAttributes<Actor>>

export declare function createStatusActor<K extends Character>(runtime: Runtime<K>): StatusActorComponent<K>
