import { mount } from '@vue/test-utils'
import { afterEach } from 'vitest'
import { toastCases, toastImperativeCases } from '@centui/semantic'
import { CuToast, Toast } from '../../src'
import { runSemanticCases } from './runner'

afterEach(() => {
  Toast.hide()
  document.body.innerHTML = ''
})

/**
 * Semantic L4：与 React 端共用 @centui/semantic 的 toast 规格，
 * 覆盖组件式（挂载后调用 show）与命令式（Toast 工厂）两种形态。
 */
runSemanticCases(toastCases, (props, children) => {
  const wrapper = mount(CuToast, {
    props,
    slots: children === undefined ? undefined : { default: children },
  })
  ;(wrapper.vm as unknown as { show: () => void }).show()
  return wrapper.element as HTMLElement
})

runSemanticCases(toastImperativeCases, props => {
  Toast({ content: props.content as string, duration: 0 })
  return document.body
})
