'use client'

import { cn } from '@/lib/utils'
import { type InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  prefix?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, prefix, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={cn('text-[13px] font-semibold', error ? 'text-mb-red' : 'text-mb-gray')}
          >
            {label}
          </label>
        )}
        <div className={cn(
          'flex items-center gap-2 bg-mb-bg3 rounded-[13px] border h-[52px] px-4 transition-colors',
          error ? 'border-mb-red' : 'border-white/8 focus-within:border-white/20'
        )}>
          {prefix && <span className="text-[14px] text-mb-gray shrink-0">{prefix}</span>}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'flex-1 bg-transparent border-none outline-none text-[15px] text-white placeholder:text-mb-dim',
              className
            )}
            {...props}
          />
        </div>
        {(hint || error) && (
          <span className={cn('text-[12px]', error ? 'text-mb-red' : 'text-mb-dim')}>
            {error ?? hint}
          </span>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'
