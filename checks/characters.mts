// Every entry coexists with the full cast without redeclaring its global.
import M, { type Character, type Actor } from '@artsen/middle-management'
import boss from '@artsen/middle-management/boss'
import robot, { mount, type Character as Robot } from '@artsen/middle-management/robot'
import octo from '@artsen/middle-management/octo'
import ghost from '@artsen/middle-management/ghost'
import skeleton from '@artsen/middle-management/skeleton'
import alien from '@artsen/middle-management/alien'

const ids: readonly ['boss', 'robot', 'octo', 'ghost', 'skeleton', 'alien'] = [
  boss.characters[0], robot.characters[0], octo.characters[0],
  ghost.characters[0], skeleton.characters[0], alien.characters[0]
]
for (const id of ids) M.frameSVG(id, 'Waving')
const kind: Robot = 'robot'
const same: Character = kind
const actor: Actor = mount(document.body, same, 'Reading', {theme: 'dark'})
actor.sequence(['Waiting', 'Waving'])
actor.destroy()
robot.frameSVG(kind, 'Success')
robot.transitionSVG(kind, 'Approved', 'Error', .3)
robot.states.robot.includes('Writing')
// @ts-expect-error A single-rig entry does not contain the other actors.
robot.frameSVG('boss', 'Idle')
// @ts-expect-error A single-rig entry does not expose other state lists.
boss.states.ghost
// @ts-expect-error The subpath also narrows named exports.
mount(document.body, 'skeleton')
