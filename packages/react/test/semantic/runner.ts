import { within } from '@testing-library/react'
import type { AriaRole } from 'react'
import { expect, it } from 'vitest'
import type { Assertion, Locator, SemanticCase } from '@centui/semantic'

/** 宿主可选暴露的事件计数（由各端 spec 适配器把组件回调/emit 记入） */
export interface SemanticHost {
  root: HTMLElement
  events?: Record<string, number>
}

/** 宿主挂载契约：props + children 文案 → RTL 容器元素或宿主（附事件记录） */
export type SemanticMount = (
  props: Record<string, unknown>,
  children?: string,
) => HTMLElement | SemanticHost

const normalize = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim()

function normalizeHost(result: HTMLElement | SemanticHost): SemanticHost {
  return result instanceof HTMLElement ? { root: result } : result
}

/** 语义查询：role / accessible name 交给 RTL（dom-accessibility-api）计算 */
function query(root: HTMLElement, locator: Locator): HTMLElement[] {
  const scoped = within(root)
  if (locator.role !== undefined) {
    const role = locator.role as AriaRole
    const options = {
      ...(locator.name === undefined ? {} : { name: locator.name }),
      // 统一包含隐藏元素：可见性由 visible/hidden 断言显式判断，避免两端查询口径漂移
      hidden: true,
    }
    const matches = scoped.queryAllByRole(role, options)
    return locator.text === undefined
      ? matches
      : matches.filter(el => normalize(el.textContent) === normalize(locator.text))
  }
  if (locator.text !== undefined) {
    return scoped.queryAllByText(locator.text)
  }
  return []
}

/** 可见性：自身或祖先被 aria-hidden / hidden / display:none / visibility:hidden 隐藏 */
function isHidden(el: HTMLElement): boolean {
  let node: HTMLElement | null = el
  while (node) {
    if (
      node.getAttribute('aria-hidden') === 'true' ||
      node.hasAttribute('hidden') ||
      node.style.display === 'none' ||
      node.style.visibility === 'hidden'
    ) {
      return true
    }
    const style = window.getComputedStyle(node)
    if (style.display === 'none' || style.visibility === 'hidden') {
      return true
    }
    node = node.parentElement
  }
  return false
}

/** 禁用语义：ARIA aria-disabled 或原生 disabled（如原生 <button>）任一成立 */
function isDisabled(el: HTMLElement): boolean {
  return (
    el.getAttribute('aria-disabled') === 'true' ||
    el.hasAttribute('disabled') ||
    (el as HTMLButtonElement).disabled === true
  )
}

function holds(
  el: HTMLElement | null,
  assertion: Assertion,
  value: string | undefined,
  host: SemanticHost,
): boolean {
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
      return isDisabled(el)
    case 'text-equals':
      return normalize(el.textContent) === normalize(value)
    case 'visible':
      return !isHidden(el)
    case 'hidden':
      return isHidden(el)
    case 'event-fired':
      return (host.events?.[value ?? 'click'] ?? 0) > 0
  }
}

/** 把框架无关的语义规格翻译成 @testing-library/react 的 DOM 断言 */
export function runSemanticCases(cases: readonly SemanticCase[], mount: SemanticMount): void {
  for (const testCase of cases) {
    it(testCase.name, () => {
      const host = normalizeHost(mount(testCase.props ?? {}, testCase.children))

      for (const [index, step] of testCase.steps.entries()) {
        const target = step.target
        const where = `step ${index + 1} · ${JSON.stringify(target)}`

        if (step.action === 'click') {
          const [el] = query(host.root, target)
          expect(el, `click 目标不存在: ${where}`).toBeDefined()
          el!.click()
          continue
        }

        const [el] = query(host.root, target)
        expect(
          holds(el ?? null, step.assertion, step.value, host),
          `断言失败: ${where} → ${step.assertion}${step.value === undefined ? '' : ` (${step.value})`}`,
        ).toBe(true)
      }
    })
  }
}
