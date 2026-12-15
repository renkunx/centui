import { cleanup, render } from '@testing-library/react'
import { afterEach } from 'vitest'
import { buttonCases } from '@centui/semantic'
import { CuButton, type ButtonProps } from '../../src'
import { runSemanticCases } from './runner'

afterEach(cleanup)

/**
 * Semantic L4：与 Vue 端共用 @centui/semantic 的 button 规格，
 * 断言只依赖 role / accessible name / 可见文本 / 禁用态与 click 事件。
 */
runSemanticCases(buttonCases, (props, children) => {
  const events: Record<string, number> = {}
  const { container } = render(
    <CuButton
      {...(props as ButtonProps)}
      onClick={() => {
        events.click = (events.click ?? 0) + 1
      }}
    >
      {children}
    </CuButton>,
  )
  return { root: container, events }
})
