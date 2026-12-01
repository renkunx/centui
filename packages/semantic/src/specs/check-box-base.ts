import type { SemanticCase } from '../types'

/**
 * check-base（CuCheckBaseBox）语义契约。
 *
 * 约定：
 * - 盒子形态以 role=checkbox 暴露；选中/禁用分别落在 aria-checked / aria-disabled
 * - 可见文案走默认插槽（Vue CheckBoxBase 只渲染 slot，React 走 children ?? label），
 *   所以文案用例同时给 props.label 与 children，两端渲染出同一段文本
 */
export const checkBoxBaseCases: SemanticCase[] = [
  {
    name: '渲染 role=checkbox 的元素',
    steps: [{ action: 'expect', target: { role: 'checkbox' }, assertion: 'exists' }],
  },
  {
    name: 'isChecked=false 时 aria-checked=false',
    props: { isChecked: false },
    steps: [{ action: 'expect', target: { role: 'checkbox' }, assertion: 'unchecked' }],
  },
  {
    name: 'isChecked=true 时 aria-checked=true',
    props: { isChecked: true },
    steps: [{ action: 'expect', target: { role: 'checkbox' }, assertion: 'checked' }],
  },
  {
    name: 'disabled=true 时 aria-disabled=true',
    props: { disabled: true },
    steps: [{ action: 'expect', target: { role: 'checkbox' }, assertion: 'disabled' }],
  },
  {
    name: 'label 可经 accessible name 定位',
    props: { label: '月结算' },
    children: '月结算',
    steps: [
      { action: 'expect', target: { role: 'checkbox', name: '月结算' }, assertion: 'exists' },
      {
        action: 'expect',
        target: { role: 'checkbox' },
        assertion: 'text-equals',
        value: '月结算',
      },
    ],
  },
  {
    name: '未选中时不渲染选中角标文本',
    props: { isChecked: false },
    children: '月结算',
    steps: [
      {
        action: 'expect',
        target: { role: 'checkbox' },
        assertion: 'text-equals',
        value: '月结算',
      },
    ],
  },
  {
    name: '受控组件点击后状态不变',
    props: { isChecked: false },
    steps: [
      { action: 'click', target: { role: 'checkbox' } },
      { action: 'expect', target: { role: 'checkbox' }, assertion: 'unchecked' },
    ],
  },
]
