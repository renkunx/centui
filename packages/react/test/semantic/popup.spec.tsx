import { cleanup, render } from '@testing-library/react'
import { afterEach } from 'vitest'
import { popupCases } from '@centui/semantic'
import { CuPopup, type PopupProps } from '../../src'
import { runSemanticCases } from './runner'

afterEach(cleanup)

/**
 * Semantic L4：与 Vue 端共用 @centui/semantic 的 popup 规格，
 * React 的 value 由适配器映射到共享规格里的 modelValue。
 */
runSemanticCases(popupCases, (props, children) => {
  const { modelValue, ...rest } = props
  const { container } = render(
    <CuPopup
      {...(rest as Omit<PopupProps, 'value' | 'children'>)}
      value={modelValue as boolean | undefined}
    >
      {children}
    </CuPopup>,
  )
  return container
})
