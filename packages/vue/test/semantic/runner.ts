import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import type { Assertion, Locator, SemanticCase } from '@centui/semantic'

/** 宿主挂载契约：props + 默认插槽文案 → 根 DOM 元素 */
export type SemanticMount = (props: Record<string, unknown>, children?: string) => HTMLElement

const normalize = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim()

/**
 * 语义查询：只按 role / accessible name / 文本匹配，不读实现类名。
 * 浏览器级 accessible name 计算在 jsdom 下不可用，这里按 ARIA 的
 * "name from author > name from content" 简化实现（aria-label 优先，其次内容文本）。
 */
function query(root: HTMLElement, locator: Locator): HTMLElement[] {
  const candidates = [root, ...Array.from(root.querySelectorAll('*'))].filter(
    (el): el is HTMLElement => el instanceof HTMLElement,
  )
  return candidates.filter(el => {
    if (locator.role !== undefined && el.getAttribute('role') !== locator.role) {
      return false
    }
    const text = normalize(el.textContent)
    if (locator.text !== undefined && text !== normalize(locator.text)) {
      return false
    }
    if (locator.name !== undefined) {
      const name = normalize(el.getAttribute('aria-label') ?? text)
      if (name !== normalize(locator.name)) {
        return false
      }
    }
    return true
  })
}

function holds(el: HTMLElement | null, assertion: Assertion, value?: string): boolean {
  if (assertion === 'not-exists') {
    return el === null
  }
  if (!el) {
    return false
  }
  switch (assertion) {
    case 'exists':
      return true
    case 'checked':
      return el.getAttribute('aria-checked') === 'true'
    case 'unchecked':
      return el.getAttribute('aria-checked') === 'false'
    case 'disabled':
      return el.getAttribute('aria-disabled') === 'true'
    case 'text-equals':
      return normalize(el.textContent) === normalize(value)
  }
}

/** 把框架无关的语义规格翻译成 @vue/test-utils 的 DOM 断言 */
export function runSemanticCases(cases: readonly SemanticCase[], mount: SemanticMount): void {
  for (const testCase of cases) {
    it(testCase.name, async () => {
      const root = mount(testCase.props ?? {}, testCase.children)

      for (const [index, step] of testCase.steps.entries()) {
        const target = step.target
        const where = `step ${index + 1} · ${JSON.stringify(target)}`

        if (step.action === 'click') {
          const [el] = query(root, target)
          expect(el, `click 目标不存在: ${where}`).toBeDefined()
          el!.click()
          await nextTick()
          continue
        }

        const [el] = query(root, target)
        expect(
          holds(el ?? null, step.assertion, step.value),
          `断言失败: ${where} → ${step.assertion}${step.value === undefined ? '' : ` (${step.value})`}`,
        ).toBe(true)
      }
    })
  }
}
