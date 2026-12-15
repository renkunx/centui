import { mount } from '@vue/test-utils'
import { popupCases } from '@centui/semantic'
import { CuPopup } from '../../src'
import { runSemanticCases } from './runner'

/**
 * Semantic L4：与 React 端共用 @centui/semantic 的 popup 规格，
 * 断言只依赖 role=dialog 与显隐状态。
 */
runSemanticCases(popupCases, (props, children) => {
  const wrapper = mount(CuPopup, {
    props,
    slots: children === undefined ? undefined : { default: children },
  })
  return wrapper.element as HTMLElement
})
