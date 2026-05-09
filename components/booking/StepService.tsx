'use client'

import { useState } from 'react'
import type { Service } from '@/lib/types/database.types'
import { Button, BackButton } from '@/components/ui'
import { StepPill } from './StepPill'
import { formatCurrency } from '@/lib/utils'

interface Props {
  services: Service[]
  barbershopName: string
  onBack: () => void
  onNext: (data: { serviceId: string; serviceName: string; servicePrice: number; serviceDuration: number }) => void
}

export function StepService({ services, barbershopName, onBack, onNext }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const chosen = services.find(s => s.id === selectedId)

  return (
    <div className="flex flex-col h-screen">
      <div className="h-14" />

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5">
        <BackButton onPress={onBack} />
        <div className="text-center">
          <p className="text-white font-bold text-base">Qual serviço?</p>
          <p className="text-mb-gray text-xs mt-0.5">{barbershopName}</p>
        </div>
        <StepPill step={1} total={3} />
      </div>

      {/* Lista de serviços */}
      <div className="flex-1 overflow-y-auto px-5 py-2 space-y-2.5">
        {services.map(svc => {
          const active = selectedId === svc.id
          return (
            <div
              key={svc.id}
              onClick={() => setSelectedId(svc.id)}
              className={`relative rounded-[18px] p-4 flex items-center gap-4 cursor-pointer transition-colors ${
                active
                  ? 'bg-mb-yellow/13 border-[1.5px] border-mb-yellow'
                  : 'bg-mb-bg2 border-[1.5px] border-white/7 hover:border-white/15'
              }`}
            >
              {/* Preço/duração */}
              <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center shrink-0 ${active ? 'bg-mb-yellow' : 'bg-mb-bg3'}`}>
                <span className={`font-bold text-[15px] leading-tight ${active ? 'text-[#111]' : 'text-white'}`}>
                  {formatCurrency(Number(svc.price))}
                </span>
                <span className={`text-[10px] mt-0.5 ${active ? 'text-black/50' : 'text-mb-dim'}`}>
                  {svc.duration_min} min
                </span>
              </div>

              <div className="flex-1">
                <p className={`font-bold text-base ${active ? 'text-mb-yellow' : 'text-white'}`}>{svc.name}</p>
                <p className="text-mb-gray text-xs mt-0.5">{svc.duration_min} min de atendimento</p>
              </div>

              {active && (
                <div className="w-5 h-5 rounded-full bg-mb-yellow flex items-center justify-center shrink-0">
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l3 3 5-6" stroke="#111" strokeWidth="2" strokeLinecap="round" fill="none"/>
                  </svg>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* CTA */}
      <div className="px-5 py-4 pb-8 border-t border-white/7">
        <Button
          disabled={!chosen}
          onClick={() => chosen && onNext({
            serviceId: chosen.id,
            serviceName: chosen.name,
            servicePrice: Number(chosen.price),
            serviceDuration: chosen.duration_min,
          })}
        >
          {chosen ? `Próximo · ${formatCurrency(Number(chosen.price))}` : 'Selecione um serviço'}
        </Button>
      </div>
    </div>
  )
}
