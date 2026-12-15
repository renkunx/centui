import { mount } from '@vue/test-utils'
import { buttonCases } from '@centui/semantic'
import { CuButton } from '../../src'
import { runSemanticCases } from './runner'

/**
 * Semantic L4：与 React 端共用 @centui/semantic 的 button 规格，
 * 断言只依赖 role / accessible name / 可见文本 / 禁用态与 click 事件。
 */
runSemanticCases(buttonCases, (props, children) => {
  const events: Record<string, number> = {}
  const onClick = () => {
    events.click = (events.click ?? 0) + 1
  }
  const wrapper = mount(CuButton, {
    props,
    attrs: { onClick },
    slots: { default: children ?? '' },
  })
  return { root: wrapper.element as HTMLElement, events }
})
