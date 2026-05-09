'use client'

import { ChevronLeft } from 'lucide-react'

interface BackButtonProps {
  onPress?: () => void
  href?: string
}

export function BackButton({ onPress }: BackButtonProps) {
  return (
    <button
      onClick={onPress}
      className="w-10 h-10 rounded-[12px] bg-white/7 border-none flex items-center justify-center cursor-pointer shrink-0 hover:bg-white/12 transition-colors"
    >
      <ChevronLeft className="w-5 h-5 text-white" strokeWidth={2.5} />
    </button>
  )
}
