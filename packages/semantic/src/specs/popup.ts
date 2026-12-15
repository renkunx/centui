import type { SemanticCase } from '../types'

/**
 * popup（CuPopup）语义契约。
 *
 * 约定：
 * - 关闭态沿用现有实现：根与内容盒以 display:none 隐藏
 * - 打开态内容盒暴露 role=dialog + aria-modal=true
 * - Vue 的 modelValue 与 React 的 value 由各端挂载适配器映射到同一份规格 props
 */
export const popupCases: SemanticCase[] = [
  {
    name: '默认关闭时 dialog 不可见',
    steps: [{ action: 'expect', target: { role: 'dialog' }, assertion: 'hidden' }],
  },
  {
    name: 'modelValue=false 时 dialog 不可见',
    props: { modelValue: false },
    steps: [{ action: 'expect', target: { role: 'dialog' }, assertion: 'hidden' }],
  },
  {
    name: 'modelValue=true 时 dialog 可见',
    props: { modelValue: true },
    children: '弹层内容',
    steps: [
      { action: 'expect', target: { role: 'dialog' }, assertion: 'visible' },
      {
        action: 'expect',
        target: { role: 'dialog' },
        assertion: 'text-equals',
        value: '弹层内容',
      },
    ],
  },
  {
    name: '打开后可按 role=dialog 定位',
    props: { modelValue: true },
    children: '弹层内容',
    steps: [{ action: 'expect', target: { role: 'dialog' }, assertion: 'exists' }],
  },
]
