import runtime from '../index.mjs'
import { defineStatusActor as register } from './element-factory.mjs'

export function defineStatusActor(tag = 'mm-actor') {
  return register(runtime, tag)
}
