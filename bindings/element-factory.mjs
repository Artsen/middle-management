import { connect, fields } from './controller.mjs'

const registrations = new WeakMap()

// Registration is explicit. SSR may import this module without a DOM.
export function defineStatusActor(runtime, tag = 'mm-actor') {
  if (typeof customElements === 'undefined') return
  const existing = customElements.get(tag)
  if (existing) {
    if (registrations.get(existing) === runtime) return existing
    throw Error('Choose another element name. ' + tag + ' is already registered.')
  }
  class StatusActorElement extends HTMLElement {
    static get observedAttributes() { return fields }
    #control
    #stage
    constructor() {
      super()
      const root = this.attachShadow({ mode: 'open' })
      const style = root.appendChild(this.ownerDocument.createElement('style'))
      style.textContent = ':host{display:inline-block;width:8em;max-width:100%}:host([hidden]){display:none}svg{display:block}'
      this.#stage = root.appendChild(this.ownerDocument.createElement('span'))
      this.#stage.setAttribute('part','stage')
    }
    get actor() { return this.#control?.actor ?? null }
    connectedCallback() {
      if (this.#control) return
      // Properties assigned before registration must no longer shadow the
      // live accessors. Reflect them before reading the initial attributes.
      for (const name of fields) {
        if (!Object.hasOwn(this, name)) continue
        const value = this[name]
        delete this[name]
        this[name] = value
      }
      this.#control = connect(this.#stage, runtime, this)
    }
    attributeChangedCallback() { this.#control?.update(this) }
    disconnectedCallback() {
      this.#control?.destroy()
      this.#control = null
    }
  }
  // Attribute and property updates use the same path. Never stringify a null
  // palette value, and preserve label="" to mark decorative artwork.
  for (const name of fields) {
    Object.defineProperty(StatusActorElement.prototype, name, {
      get() {
        const value = this.getAttribute(name)
        if (name === 'paused') return value !== null
        if (value === null) return undefined
        return name === 'speed' ? Number(value) : value
      },
      set(value) {
        if (name === 'paused') this.toggleAttribute(name, !!value)
        else if (value == null) this.removeAttribute(name)
        else this.setAttribute(name, String(value))
      }
    })
  }
  registrations.set(StatusActorElement, runtime)
  customElements.define(tag, StatusActorElement)
  return StatusActorElement
}
