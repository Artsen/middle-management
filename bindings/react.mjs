'use client'

import runtime from '../index.mjs'
import { createStatusActor } from './react-factory.mjs'

export const StatusActor = createStatusActor(runtime)
