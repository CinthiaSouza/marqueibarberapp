'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { PhaseShell } from './PhaseShell'
import { saveOnboardingStep } from '@/lib/actions/onboarding'
import { useOnboardingStore } from '@/store/onboarding'
import type { WorkingHourEntry } from '@/store/onboarding'

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

function defaultHours(): WorkingHourEntry[] {
  return DAYS.map((_, i) => ({
    day_of_week: i,
    open_time: '09:00',
    close_time: '19:00',
    is_open: i >= 1 && i <= 6, // Seg-Sáb
  }))
}

const TIMES = Array.from({ length: 28 }, (_, i) => {
  const h = Math.floor(i / 2) + 7
  const m = i % 2 === 0 ? '00' : '30'
  return `${String(h).padStart(2, '0')}:${m}`
})

function TimeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="bg-mb-bg4 border border-white/7 rounded-xl text-white text-[13px] font-semibold px-2.5 py-1.5 cursor-pointer outline-none">
      {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
    </select>
  )
}

export function Phase3Funcionamento({ step }: { step: string }) {
  const router = useRouter()
  const { data, update } = useOnboardingStore()
  const [hours, setHours] = useState<WorkingHourEntry[]>(data.workingHours ?? defaultHours())
  const [expanded, setExpanded] = useState<number | null>(1)
  const [loading, setLoading] = useState(false)

  const setField = (dow: number, key: keyof WorkingHourEntry, val: unknown) => {
    setHours(prev => prev.map(h => h.day_of_week === dow ? { ...h, [key]: val } : h))
  }

  async function handleNext() {
    setLoading(true)
    update({ workingHours: hours })
    await saveOnboardingStep(3, { workingHours: hours })
    router.push('/onboarding/4-servicos')
  }

  return (
    <PhaseShell
      step={step}
      prevStep="2-identidade"
      footer={<Button loading={loading} onClick={handleNext}>Próximo</Button>}
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">🕐</div>
        <h2 className="text-white font-bold text-2xl mb-2">Horários de funcionamento</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Configure quando sua barbearia abre por dia da semana.</p>
      </div>

      <div className="space-y-2.5">
        {hours.map(h => {
          const isOpen = expanded === h.day_of_week
          return (
            <div key={h.day_of_week}>
              <div
                onClick={() => h.is_open && setExpanded(isOpen ? null : h.day_of_week)}
                className={`flex items-center gap-3 bg-mb-bg2 rounded-2xl px-4 py-3.5 border border-white/7 ${h.is_open ? 'cursor-pointer' : ''} ${isOpen ? 'rounded-b-none' : ''}`}
              >
                {/* Toggle */}
                <div
                  onClick={e => { e.stopPropagation(); setField(h.day_of_week, 'is_open', !h.is_open) }}
                  className={`relative w-10 h-6 rounded-full cursor-pointer transition-colors shrink-0 ${h.is_open ? 'bg-mb-yellow' : 'bg-mb-bg4'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${h.is_open ? 'left-[18px] bg-[#111]' : 'left-0.5 bg-white/40'}`} />
                </div>
                <span className={`font-bold text-[15px] flex-1 ${h.is_open ? 'text-white' : 'text-mb-dim'}`}>{DAYS[h.day_of_week]}</span>
                {h.is_open
                  ? <span className="text-mb-gray text-[13px]">{h.open_time} – {h.close_time}</span>
                  : <span className="text-mb-dim text-[12px]">Fechado</span>
                }
              </div>

              {isOpen && h.is_open && (
                <div className="bg-mb-bg2 rounded-b-2xl border border-t-0 border-white/7 px-4 py-3.5 space-y-3.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-mb-gray text-[13px] w-14">Abre</span>
                    <TimeSelect value={h.open_time} onChange={v => setField(h.day_of_week, 'open_time', v)} />
                    <span className="text-mb-dim text-[13px]">às</span>
                    <TimeSelect value={h.close_time} onChange={v => setField(h.day_of_week, 'close_time', v)} />
                    <span className="text-mb-gray text-[13px]">fecha</span>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <div>
                      <p className="text-white font-semibold text-[15px]">Intervalo</p>
                      <p className="text-mb-gray text-[12px]">Almoço ou pausa</p>
                    </div>
                    <div
                      onClick={() => setField(h.day_of_week, 'break_start', h.break_start ? undefined : '13:00')}
                      className={`relative w-[50px] h-7 rounded-full cursor-pointer transition-colors ${h.break_start ? 'bg-mb-yellow' : 'bg-mb-bg4'}`}
                    >
                      <div className={`absolute top-1 w-5 h-5 rounded-full transition-all ${h.break_start ? 'left-[26px] bg-[#111]' : 'left-1 bg-white/45'}`} />
                    </div>
                  </div>
                  {h.break_start && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-mb-gray text-[13px] w-14">Das</span>
                      <TimeSelect value={h.break_start} onChange={v => setField(h.day_of_week, 'break_start', v)} />
                      <span className="text-mb-dim text-[13px]">às</span>
                      <TimeSelect value={h.break_end ?? '14:00'} onChange={v => setField(h.day_of_week, 'break_end', v)} />
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </PhaseShell>
  )
}
