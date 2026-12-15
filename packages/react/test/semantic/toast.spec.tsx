import { act, cleanup, render } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach } from 'vitest'
import { toastCases, toastImperativeCases } from '@centui/semantic'
import { CuToast, Toast, type ToastExposed, type ToastProps } from '../../src'
import { runSemanticCases } from './runner'

afterEach(async () => {
  cleanup()
  Toast.destroy()
  await new Promise(resolve => setTimeout(resolve, 0))
  document.body.innerHTML = ''
})

/**
 * Semantic L4：与 Vue 端共用 @centui/semantic 的 toast 规格，
 * 覆盖组件式（挂载后调用 show）与命令式（Toast 工厂）两种形态。
 */
runSemanticCases(toastCases, (props, children) => {
  const ref = createRef<ToastExposed>()
  const { container } = render(
    <CuToast ref={ref} {...(props as ToastProps)}>
      {children}
    </CuToast>,
  )
  act(() => {
    ref.current?.show()
  })
  return container
})

runSemanticCases(toastImperativeCases, props => {
  act(() => {
    Toast({ content: props.content as string, duration: 0 })
  })
  return document.body
})
