'use client'

import { HTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface ToggleProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
}

export function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  className,
  ...props
}: ToggleProps) {
  const handleClick = () => {
    if (!disabled) {
      onChange(!checked)
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={handleClick}
      className={clsx(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2',
        {
          'bg-gray-500': checked && !disabled,
          'bg-gray-300': !checked && !disabled,
          'bg-gray-200 cursor-not-allowed opacity-50': disabled,
        },
        className
      )}
      {...props}
    >
      <span
        className={clsx(
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
          {
            'translate-x-6': checked,
            'translate-x-1': !checked,
          }
        )}
      />
      {label && (
        <span className="sr-only">{label}</span>
      )}
    </button>
  )
}
