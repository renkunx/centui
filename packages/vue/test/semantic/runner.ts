import { expect, it } from 'vitest'
import { nextTick } from 'vue'
import type { Assertion, Locator, SemanticCase } from '@centui/semantic'

/** 宿主可选暴露的事件计数（由各端 spec 适配器把组件回调/emit 记入） */
export interface SemanticHost {
  root: HTMLElement
  events?: Record<string, number>
}

/** 宿主挂载契约：props + 默认插槽文案 → 根 DOM 元素或宿主（附事件记录） */
export type SemanticMount = (
  props: Record<string, unknown>,
  children?: string,
) => HTMLElement | SemanticHost

const normalize = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim()

function normalizeHost(result: HTMLElement | SemanticHost): SemanticHost {
  return result instanceof HTMLElement ? { root: result } : result
}

/** 隐式 role：原生 <button> 等元素无需显式 role 属性也具备语义角色 */
function roleOf(el: HTMLElement): string | null {
  const explicit = el.getAttribute('role')
  if (explicit) {
    return explicit.trim().split(/\s+/)[0] ?? null
  }
  const tag = el.tagName.toLowerCase()
  if (tag === 'button') {
    return 'button'
  }
  return null
}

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
    if (locator.role !== undefined && roleOf(el) !== locator.role) {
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

/** 把框架无关的语义规格翻译成 @vue/test-utils 的 DOM 断言 */
export function runSemanticCases(cases: readonly SemanticCase[], mount: SemanticMount): void {
  for (const testCase of cases) {
    it(testCase.name, async () => {
      const host = normalizeHost(mount(testCase.props ?? {}, testCase.children))
      await nextTick()
      await nextTick()

      for (const [index, step] of testCase.steps.entries()) {
        const target = step.target
        const where = `step ${index + 1} · ${JSON.stringify(target)}`

        if (step.action === 'click') {
          const [el] = query(host.root, target)
          expect(el, `click 目标不存在: ${where}`).toBeDefined()
          el!.click()
          await nextTick()
          await nextTick()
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
