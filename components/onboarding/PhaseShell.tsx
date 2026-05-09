'use client'

import Link from 'next/link'
import { BackButton } from '@/components/ui'
import { OnboardProgress } from './OnboardProgress'

interface Props {
  step: string
  prevStep?: string
  children: React.ReactNode
  footer: React.ReactNode
}

export function PhaseShell({ step, prevStep, children, footer }: Props) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="h-14" />

      {/* Top bar */}
      <div className="flex items-center gap-3 px-6 pb-5">
        {prevStep
          ? <Link href={`/onboarding/${prevStep}`}><BackButton /></Link>
          : <div className="w-10" />
        }
        <OnboardProgress step={step} />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 pb-4">
        {children}
      </div>

      {/* Footer fixo */}
      <div className="shrink-0 px-6 pb-9 pt-4 border-t border-white/7 bg-mb-bg flex flex-col gap-2.5">
        {footer}
      </div>
    </div>
  )
}
