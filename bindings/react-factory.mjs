'use client'

import {
  createElement, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState
} from 'react'
import { connect, fields, poster } from './controller.mjs'

export function createStatusActor(runtime) {
  return forwardRef(function StatusActor(props, ref) {
    const host = useRef(null)
    const control = useRef(null)
    const [initial] = useState(() => ({ __html: poster(runtime, props) }))
    const useHostEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
    useHostEffect(() => () => {
      control.current?.destroy()
      control.current = null
    }, [])
    useHostEffect(() => {
      if (control.current) control.current.update(props)
      else control.current = connect(host.current, runtime, props)
    })
    useImperativeHandle(ref, () => control.current.actor, [props.character])

    const attributes = { ...props }
    for (const key of fields) delete attributes[key]
    delete attributes.children
    attributes.style = { display:'inline-block', width:'8em', maxWidth:'100%', ...props.style }
    return createElement('span', { ...attributes, ref: host, dangerouslySetInnerHTML: initial })
  })
}
