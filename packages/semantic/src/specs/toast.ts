import type { SemanticCase } from '../types'

/**
 * toast（CuToast）语义契约。
 *
 * 约定：
 * - 组件式与命令式共用同一组 role=status + 文案断言
 * - 组件式由各端挂载适配器在挂载后调用组件实例 show()（Toast 初始隐藏，需先展示）
 * - 命令式由各端挂载适配器调用 Toast 工厂并挂到 document.body
 */
export const toastCases: SemanticCase[] = [
  {
    name: '组件式：渲染 role=status 的元素',
    props: { content: '保存成功' },
    steps: [{ action: 'expect', target: { role: 'status' }, assertion: 'exists' }],
  },
  {
    name: '组件式：文案正确显示',
    props: { content: '保存成功' },
    steps: [
      { action: 'expect', target: { role: 'status' }, assertion: 'visible' },
      {
        action: 'expect',
        target: { role: 'status' },
        assertion: 'text-equals',
        value: '保存成功',
      },
    ],
  },
  {
    name: '组件式：插槽文案正确显示',
    children: '自定义提示',
    steps: [
      { action: 'expect', target: { role: 'status' }, assertion: 'visible' },
      {
        action: 'expect',
        target: { role: 'status' },
        assertion: 'text-equals',
        value: '自定义提示',
      },
    ],
  },
]

export const toastImperativeCases: SemanticCase[] = [
  {
    name: '命令式：Toast 渲染 role=status 并显示文案',
    props: { content: '已提交' },
    steps: [
      { action: 'expect', target: { role: 'status' }, assertion: 'visible' },
      {
        action: 'expect',
        target: { role: 'status' },
        assertion: 'text-equals',
        value: '已提交',
      },
    ],
  },
]
