import { mount } from '@vue/test-utils'
import { checkBoxBaseCases } from '@centui/semantic'
import CheckBoxBase from '../../src/components/check-base/CheckBoxBase.vue'
import { runSemanticCases } from './runner'

/**
 * Semantic L4：与 React 端共用 @centui/semantic 的规格，
 * 断言只依赖 role / accessible name / 可见文本（Vue 侧参照物为 CheckBoxBase.vue）。
 */
runSemanticCases(checkBoxBaseCases, (props, children) => {
  const wrapper = mount(CheckBoxBase, {
    props,
    slots: { default: children ?? '' },
  })
  return wrapper.element as HTMLElement
})
