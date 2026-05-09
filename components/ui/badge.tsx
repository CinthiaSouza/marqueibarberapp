import { cn } from '@/lib/utils'

interface BadgeProps {
  label: string
  variant?: 'yellow' | 'gold' | 'green' | 'red' | 'gray'
  className?: string
}

const variants = {
  yellow: 'bg-mb-yellow/15 text-mb-yellow',
  gold:   'bg-mb-gold/15 text-mb-gold',
  green:  'bg-mb-green/12 text-mb-green',
  red:    'bg-mb-red/12 text-mb-red',
  gray:   'bg-white/6 text-mb-gray',
}

export function Badge({ label, variant = 'yellow', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-[7px]',
      variants[variant],
      className
    )}>
      {label}
    </span>
  )
}
