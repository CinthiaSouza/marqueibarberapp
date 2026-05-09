import { cn } from '@/lib/utils'
import { type HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: boolean
}

export function Card({ className, padding = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-mb-bg2 rounded-[18px] border border-white/7',
        padding && 'p-4',
        className
      )}
      {...props}
    />
  )
}
