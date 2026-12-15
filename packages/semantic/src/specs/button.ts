import type { SemanticCase } from '../types'

/**
 * button（CuButton）语义契约。
 *
 * 约定：
 * - 原生 <button> 以隐式 role=button 暴露，accessible name 来自内容文本
 * - 禁用态由原生 disabled 属性表达（type=disabled 或 inactive=true）
 * - 点击回调由各端挂载适配器把 onClick / click 监听记为 click 事件
 */
export const buttonCases: SemanticCase[] = [
  {
    name: '渲染 role=button 的元素',
    steps: [{ action: 'expect', target: { role: 'button' }, assertion: 'exists' }],
  },
  {
    name: '可按 accessible name 定位',
    children: '确认支付',
    steps: [
      { action: 'expect', target: { role: 'button', name: '确认支付' }, assertion: 'exists' },
    ],
  },
  {
    name: '文本内容正确',
    children: '确认支付',
    steps: [
      {
        action: 'expect',
        target: { role: 'button' },
        assertion: 'text-equals',
        value: '确认支付',
      },
    ],
  },
  {
    name: 'type=disabled 时禁用',
    props: { type: 'disabled' },
    children: '确认支付',
    steps: [
      {
        action: 'expect',
        target: { role: 'button', name: '确认支付' },
        assertion: 'disabled',
      },
    ],
  },
  {
    name: 'inactive=true 时禁用',
    props: { inactive: true },
    children: '确认支付',
    steps: [
      {
        action: 'expect',
        target: { role: 'button', name: '确认支付' },
        assertion: 'disabled',
      },
    ],
  },
  {
    name: '点击时触发 click 回调',
    children: '确认支付',
    steps: [
      { action: 'click', target: { role: 'button', name: '确认支付' } },
      {
        action: 'expect',
        target: { role: 'button', name: '确认支付' },
        assertion: 'event-fired',
        value: 'click',
      },
    ],
  },
]
