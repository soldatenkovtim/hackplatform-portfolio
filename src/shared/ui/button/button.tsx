'use client'

import { ButtonHTMLAttributes, ReactNode, useCallback, useRef, useEffect } from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  onClick,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  
  // Сохраняем onClick в ref, чтобы он не терялся
  const onClickRef = useRef(onClick)
  useEffect(() => {
    onClickRef.current = onClick
  }, [onClick])

  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    if (onClick) {
      onClick(e)
    }
  }, [onClick, disabled])

  // Извлекаем все возможные конфликтующие пропсы
  const {
    onClick: _onClickFromProps, // Игнорируем, используем наш onClick
    style: propsStyle,
    onMouseDown: _onMouseDown,
    onMouseUp: _onMouseUp,
    ...restProps
  } = props as any

  // Убеждаемся, что onClick не попал в restProps
  delete (restProps as any).onClick

  // Объединяем стили, если они есть
  const mergedStyle = propsStyle ? { ...propsStyle } : undefined

  // Создаем финальный объект пропсов, где onClick идет ПОСЛЕ restProps
  const buttonProps = {
    ref: buttonRef,
    type,
    className: clsx(
      'btn',
      {
        'btn-primary': variant === 'primary',
        'btn-secondary': variant === 'secondary',
        'btn-ghost': variant === 'ghost',
        'px-4 py-2 text-sm': size === 'sm',
        'px-6 py-3': size === 'md',
        'px-8 py-4 text-lg': size === 'lg',
        'opacity-50 cursor-not-allowed': disabled,
      },
      className
    ),
    disabled,
    style: mergedStyle,
    ...restProps,
    // onClick НЕ передаем вообще, если disabled
    onClick: disabled ? undefined : (onClick ? handleClick : undefined),
  }

  return (
    <button {...buttonProps}>
      {children}
    </button>
  )
}
