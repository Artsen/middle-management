import { defineComponent, h, onBeforeUnmount, onMounted, onUpdated, shallowRef } from 'vue'
import { connect, fields, poster } from './controller.mjs'

export function createStatusActor(runtime) {
  return defineComponent({
    name: 'StatusActor',
    props: { ...Object.fromEntries(fields.map(key => [key, String])), speed: Number, paused: Boolean },
    setup(props, { expose }) {
      const host = shallowRef(null)
      const initial = poster(runtime, props)
      let control
      expose({ get actor() { return control?.actor ?? null } })
      onMounted(() => { control = connect(host.value, runtime, props) })
      onUpdated(() => control.update(props))
      onBeforeUnmount(() => control.destroy())
      return () => h('span', {
        ref: host, style: { display:'inline-block', width:'8em', maxWidth:'100%' }, innerHTML: initial
      })
    }
  })
}
