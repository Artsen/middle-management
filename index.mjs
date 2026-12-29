// The browser and module entry points use the exact same SVG runtime.
import './middle.js'

const MiddleManagement = globalThis.MiddleManagement
export default MiddleManagement
export const {
  mount, frameSVG, transitionSVG, route, canAnimate, duration,
  states, pairs, characters, actions, cues, beatAt, defaultFacing, presets
} = MiddleManagement
