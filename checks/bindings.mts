// Compile consumer code against both the full cast and a single-character import.
import { createElement, createRef } from 'react'
import { h, ref } from 'vue'
import { type Actor } from '@artsen/middle-management'
import robot from '@artsen/middle-management/robot'
import { defineStatusActor } from '@artsen/middle-management/element'
import { defineStatusActor as defineRobot } from '@artsen/middle-management/element/factory'
import { StatusActor as ReactActor } from '@artsen/middle-management/react'
import { createStatusActor as createReact } from '@artsen/middle-management/react/factory'
import { StatusActor as VueActor, type StatusActorRef } from '@artsen/middle-management/vue'
import { createStatusActor as createVue } from '@artsen/middle-management/vue/factory'

const props = {
  character:'robot', action:'Typing', speed:1.2, paused:true,
  label:'Writing', theme:'dark', stroke:'#fff', fill:'#000', facing:'right'
} as const
const reactRef = createRef<Actor>()
const vueRef = ref<StatusActorRef | null>(null)
createElement(ReactActor, { ...props, ref:reactRef, className:'loading' })
h(VueActor, { ...props, ref:vueRef, class:'loading' })
reactRef.current?.set('Idle')
vueRef.value?.actor?.speed(2)

defineStatusActor()
const el = document.createElement('mm-actor')
el.paused = true
el.character = 'alien'
el.action = 'Waving'
el.actor?.task('ai').stall()
const RobotElement = defineRobot(robot, 'mm-robot')
if (RobotElement) {
  const indicator = new RobotElement()
  indicator.character = 'robot'
  // @ts-expect-error A single-character runtime has no other actors.
  indicator.character = 'ghost'
}
const ReactRobot = createReact(robot)
const VueRobot = createVue(robot)
createElement(ReactRobot, props)
h(VueRobot, props)
// @ts-expect-error No ghost rig in a Robot-only binding.
createElement(ReactRobot, { character:'ghost' })
// @ts-expect-error The exposed instance carries the single-character prop union.
const bad: InstanceType<typeof VueRobot>['$props'] = { character:'alien' }
// @ts-expect-error Unknown action.
createElement(ReactActor, { action:'Flash' })
// @ts-expect-error Invalid theme.
el.theme = 'neon'
