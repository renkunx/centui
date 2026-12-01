import { cleanup, render } from '@testing-library/react'
import { afterEach } from 'vitest'
import { checkBoxBaseCases } from '@centui/semantic'
import { CuCheckBaseBox, type CheckBaseBoxProps } from '../../src/components/check-base'
import { runSemanticCases } from './runner'

afterEach(cleanup)

/**
 * Semantic L4：与 Vue 端共用 @centui/semantic 的规格，
 * 断言只依赖 role / accessible name / 可见文本（React 侧实现为 CheckBoxBase.tsx）。
 */
runSemanticCases(checkBoxBaseCases, (props, children) => {
  const { container } = render(
    <CuCheckBaseBox {...(props as CheckBaseBoxProps)}>{children}</CuCheckBaseBox>,
  )
  return container
})
