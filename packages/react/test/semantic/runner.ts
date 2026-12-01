import { within } from '@testing-library/react'
import type { AriaRole } from 'react'
import { expect, it } from 'vitest'
import type { Assertion, Locator, SemanticCase } from '@centui/semantic'

/** 宿主挂载契约：props + children 文案 → RTL 容器元素 */
export type SemanticMount = (props: Record<string, unknown>, children?: string) => HTMLElement

const normalize = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim()

/** 语义查询：role / accessible name 交给 RTL（dom-accessibility-api）计算 */
function query(root: HTMLElement, locator: Locator): HTMLElement[] {
  const scoped = within(root)
  if (locator.role !== undefined) {
    const role = locator.role as AriaRole
    return locator.name === undefined
      ? scoped.queryAllByRole(role)
      : scoped.queryAllByRole(role, { name: locator.name })
  }
  if (locator.text !== undefined) {
    return scoped.queryAllByText(locator.text)
  }
  return []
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

/** 把框架无关的语义规格翻译成 @testing-library/react 的 DOM 断言 */
export function runSemanticCases(cases: readonly SemanticCase[], mount: SemanticMount): void {
  for (const testCase of cases) {
    it(testCase.name, () => {
      const root = mount(testCase.props ?? {}, testCase.children)

      for (const [index, step] of testCase.steps.entries()) {
        const target = step.target
        const where = `step ${index + 1} · ${JSON.stringify(target)}`

        if (step.action === 'click') {
          const [el] = query(root, target)
          expect(el, `click 目标不存在: ${where}`).toBeDefined()
          el!.click()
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
