'use client'

import { cn } from '@/lib/utils'
import { type ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'whatsapp'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center font-bold rounded-[14px] transition-opacity cursor-pointer disabled:cursor-not-allowed select-none'

    const variants = {
      primary: 'bg-mb-yellow text-[#111] disabled:bg-mb-yellow/35 disabled:text-[#111]/35',
      outline: 'bg-transparent text-white border border-white/14 hover:bg-white/5',
      ghost: 'bg-transparent text-mb-gray hover:text-white',
      danger: 'bg-mb-red-tint text-mb-red border border-mb-red/25',
      whatsapp: 'bg-mb-whatsapp text-white',
    }

    const sizes = {
      sm: 'h-10 px-4 text-sm',
      md: 'h-[52px] px-6 text-[15px] w-full',
      lg: 'h-14 px-8 text-base w-full',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading ? (
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ) : children}
      </button>
    )
  }
)
Button.displayName = 'Button'
