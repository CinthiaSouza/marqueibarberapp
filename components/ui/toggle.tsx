'use client'

import { cn } from '@/lib/utils'

interface ToggleProps {
  on: boolean
  onChange: (val: boolean) => void
  label?: string
  sub?: string
  className?: string
}

export function Toggle({ on, onChange, label, sub, className }: ToggleProps) {
  const inner = (
    <div
      onClick={() => onChange(!on)}
      className={cn(
        'relative w-[50px] h-7 rounded-full cursor-pointer shrink-0 transition-colors duration-200',
        on ? 'bg-mb-yellow' : 'bg-mb-bg4'
      )}
    >
      <div className={cn(
        'absolute top-1 w-5 h-5 rounded-full transition-all duration-200',
        on ? 'left-[26px] bg-[#111]' : 'left-1 bg-white/45'
      )} />
    </div>
  )

  if (!label) return inner

  return (
    <div className={cn('flex items-center gap-3.5 py-3.5 border-b border-white/7', className)}>
      <div className="flex-1">
        <div className="text-[15px] font-semibold text-white">{label}</div>
        {sub && <div className="text-[12px] text-mb-gray mt-0.5">{sub}</div>}
      </div>
      {inner}
    </div>
  )
}
