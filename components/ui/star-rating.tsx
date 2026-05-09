import { cn } from '@/lib/utils'

interface StarRatingProps {
  value: number
  size?: number
  className?: string
}

export function StarRating({ value, size = 13, className }: StarRatingProps) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <svg width={size} height={size} viewBox="0 0 12 12">
        <path
          d="M6 1l1.3 2.6 2.9.4-2.1 2 .5 2.9L6 7.5 3.4 8.9l.5-2.9L2 4l2.9-.4z"
          fill="#F5C028"
        />
      </svg>
      <span className="font-bold text-white leading-none" style={{ fontSize: size }}>
        {value}
      </span>
    </div>
  )
}
