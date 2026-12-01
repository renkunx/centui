import type { ReactNode } from 'react'
import { CuIcon } from '../icon/Icon'
import { CuTag } from '../tag/Tag'

export interface CheckBaseBoxProps {
  className?: string
  label?: string
  disabled?: boolean
  isChecked?: boolean
  /** lt | rt */
  iconPosition?: string
  /** a11y：box 形态由具体变体声明 checkbox/radio */
  role?: 'checkbox' | 'radio'
  onClick?: () => void
  children?: ReactNode
}

/**
 * Check / Radio 盒子形态的公共外壳（对齐 Vue 侧 check-base/CheckBoxBase.vue）：
 * 布局 + 选中角标 + a11y 语义，点击行为由使用方注入。
 */
export function CuCheckBaseBox({
  className,
  label = '',
  disabled = false,
  isChecked = false,
  iconPosition = 'rt',
  role = 'checkbox',
  onClick,
  children,
}: CheckBaseBoxProps) {
  return (
    <div
      onClick={onClick}
      className={[
        'cu-check-base-box',
        className,
        iconPosition,
        disabled ? 'is-disabled' : '',
        isChecked ? 'is-checked' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role={role}
      aria-checked={isChecked}
      aria-disabled={disabled}
    >
      {children ?? label}
      {isChecked ? (
        <CuTag size="tiny" shape="quarter" type="fill">
          <CuIcon name="right" size="xs" />
        </CuTag>
      ) : null}
    </div>
  )
}
