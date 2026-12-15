/**
 * 框架无关的语义规格数据结构。
 *
 * 规格只描述用户可感知的语义：ARIA role、accessible name、可见文本与选中/禁用态，
 * 不引用任何 CSS 类名或 DOM 结构，因此同一份规格可以在 Vue / React 两端执行，
 * 用于发现两端行为漂移（见 packages/vue/test/semantic、packages/react/test/semantic）。
 */
export interface SemanticCase {
  /** 用例名，用于测试标题 */
  name: string
  /** 组件初始 props（两端共用） */
  props?: Record<string, unknown>
  /** 默认插槽文案（Vue slot / React children），与 props 共同决定可见文本 */
  children?: string
  /** 步骤：按顺序执行 */
  steps: SemanticStep[]
}

export type SemanticStep =
  | { action: 'click'; target: Locator }
  | { action: 'expect'; target: Locator; assertion: Assertion; value?: string }

/** 语义定位器：role / accessible name / 可见文本，三者同时给出时取交集 */
export interface Locator {
  role?: string
  /** accessible name（aria-label 或内容文本） */
  name?: string
  text?: string
}

export type Assertion =
  | 'exists'
  | 'not-exists'
  | 'checked'
  | 'unchecked'
  | 'disabled'
  | 'text-equals'
  | 'visible'
  | 'hidden'
  | 'event-fired'
