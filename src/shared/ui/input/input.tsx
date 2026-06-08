'use client'

import { InputHTMLAttributes, useId } from 'react'
import { clsx } from 'clsx'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className, id, name, ...props }: InputProps) {
  // Используем useId для стабильного id между сервером и клиентом
  const generatedId = useId()
  const inputId = id || (name ? `input-${name}` : generatedId)
  const inputName = name || inputId

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <input
        id={inputId}
        name={inputName}
        className={clsx('input', error && 'border-red-500 focus:ring-red-500', className)}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}
