'use client'

import { useLayoutEffect, useRef, useState } from 'react'

interface CollabFloatingFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  hasError?: boolean
}

export function CollabFloatingField({
  label,
  value,
  onChange,
  multiline = false,
  hasError = false,
}: CollabFloatingFieldProps) {
  const [focused, setFocused] = useState(false)
  const raised = focused || value.length > 0
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const mirrorRef = useRef<HTMLSpanElement>(null)
  const [placeholderHeight, setPlaceholderHeight] = useState(24)

  useLayoutEffect(() => {
    if (mirrorRef.current) setPlaceholderHeight(mirrorRef.current.offsetHeight)
  }, [label])

  useLayoutEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = '0px'
    const contentHeight = el.scrollHeight
    el.style.height = `${raised ? contentHeight : Math.max(contentHeight, placeholderHeight)}px`
  }, [value, raised, placeholderHeight, multiline])

  const fieldClass =
    'w-full bg-transparent outline-none text-white text-[16px] leading-6 tracking-[-0.128px] placeholder:text-[#a4a4b2] p-0 m-0 border-0'

  return (
    <div
      className="relative w-full rounded-lg px-4 transition-all duration-150"
      style={{
        backgroundColor: 'rgba(79, 79, 89, 0.26)',
        border: hasError ? '1px solid #ef4444' : '1px solid transparent',
        paddingTop: raised ? 8 : 16,
        paddingBottom: raised ? 12 : 16,
      }}
    >
      <span
        className="block break-words transition-all duration-150"
        style={{
          maxHeight: raised ? 'none' : 0,
          overflow: raised ? 'visible' : 'hidden',
          opacity: raised ? 1 : 0,
          marginBottom: raised ? 2 : 0,
          color: '#a4a4b2',
          fontSize: 12,
          lineHeight: '16px',
          letterSpacing: '-0.06px',
        }}
      >
        {label}
      </span>

      {multiline ? (
        <>
          <span
            ref={mirrorRef}
            aria-hidden
            className="invisible pointer-events-none whitespace-pre-wrap break-words text-[16px] leading-6 tracking-[-0.128px]"
            style={{ position: 'absolute', left: 16, right: 16, top: 0 }}
          >
            {label}
          </span>
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            placeholder={raised ? '' : label}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(event) => onChange(event.target.value)}
            className={`${fieldClass} block resize-none overflow-hidden align-top`}
          />
        </>
      ) : (
        <input
          type="text"
          value={value}
          placeholder={raised ? '' : label}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClass}
        />
      )}
    </div>
  )
}
