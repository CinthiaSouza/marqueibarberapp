'use client'

import { useState, useMemo } from 'react'
import type { Barber, WorkingHours } from '@/lib/types/database.types'
import type { BookingState } from '@/store/booking'
import { Button, BackButton } from '@/components/ui'
import { StepPill } from './StepPill'
import { formatCurrency } from '@/lib/utils'

interface Props {
  workingHours: WorkingHours[]
  barbers: Pick<Barber, 'id' | 'name'>[]
  booking: Partial<BookingState>
  onBack: () => void
  onNext: (data: { barberId: string | null; barberName: string; selectedDate: string; selectedTime: string }) => void
}

const SLOT_INTERVAL = 30 // minutos

function generateSlots(open: string, close: string, breakStart?: string | null, breakEnd?: string | null): string[] {
  const slots: string[] = []
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const toStr = (min: number) =>
    `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

  let cur = toMin(open)
  const end = toMin(close)
  const bStart = breakStart ? toMin(breakStart) : null
  const bEnd = breakEnd ? toMin(breakEnd) : null

  while (cur < end) {
    const inBreak = bStart !== null && bEnd !== null && cur >= bStart && cur < bEnd
    if (!inBreak) slots.push(toStr(cur))
    cur += SLOT_INTERVAL
  }
  return slots
}

function getNextDays(workingHours: WorkingHours[], count = 14) {
  const days: { date: Date; iso: string; label: string; dow: string; available: boolean }[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = 0; i < count; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const dow = d.getDay() // 0=Dom
    const wh = workingHours.find(w => w.day_of_week === dow)
    const iso = d.toISOString().split('T')[0]!
    const dowLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
    days.push({
      date: d,
      iso,
      label: String(d.getDate()),
      dow: dowLabels[dow]!,
      available: wh?.is_open ?? false,
    })
  }
  return days
}

export function StepDateTime({ workingHours, barbers, booking, onBack, onNext }: Props) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null)

  const days = useMemo(() => getNextDays(workingHours), [workingHours])

  const slots = useMemo(() => {
    if (!selectedDate) return []
    const d = new Date(selectedDate + 'T00:00:00')
    const dow = d.getDay()
    const wh = workingHours.find(w => w.day_of_week === dow && w.is_open)
    if (!wh) return []
    return generateSlots(wh.open_time, wh.close_time, wh.break_start, wh.break_end)
  }, [selectedDate, workingHours])

  const canContinue = selectedDate && selectedTime

  const barberLabel = selectedBarber
    ? barbers.find(b => b.id === selectedBarber)?.name ?? 'Qualquer profissional'
    : 'Qualquer profissional'

  return (
    <div className="flex flex-col h-screen">
      <div className="h-14" />

      <div className="flex items-center justify-between px-5 py-3.5">
        <BackButton onPress={onBack} />
        <div className="text-center">
          <p className="text-white font-bold text-base">Quando?</p>
          <p className="text-mb-gray text-xs mt-0.5">
            {booking.serviceName} · {formatCurrency(booking.servicePrice ?? 0)}
          </p>
        </div>
        <StepPill step={2} total={3} />
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Calendário horizontal */}
        <div className="mb-5">
          <p className="px-5 text-[13px] font-semibold text-mb-gray mb-3">
            {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
          </p>
          <div className="flex gap-2 px-5 overflow-x-auto scrollbar-none">
            {days.map(day => {
              const active = selectedDate === day.iso
              return (
                <div
                  key={day.iso}
                  onClick={() => { if (day.available) { setSelectedDate(day.iso); setSelectedTime(null) } }}
                  className={`shrink-0 w-14 rounded-2xl py-2.5 text-center cursor-pointer transition-colors ${
                    !day.available ? 'opacity-30 cursor-not-allowed' : ''
                  } ${active ? 'bg-mb-yellow' : 'bg-mb-bg2 border border-white/7'}`}
                >
                  <p className={`text-[11px] font-semibold mb-1.5 ${active ? 'text-black/55' : 'text-mb-gray'}`}>
                    {day.dow}
                  </p>
                  <p className={`text-xl font-bold ${active ? 'text-[#111]' : 'text-white'}`}>
                    {day.label}
                  </p>
                  {!day.available && <p className="text-[9px] text-mb-dim mt-1">Fechado</p>}
                </div>
              )
            })}
          </div>
        </div>

        {/* Grade de horários */}
        <div className="px-5 mb-6">
          <p className="text-[13px] font-semibold text-mb-gray mb-3">
            {selectedDate ? `Horários disponíveis` : 'Selecione uma data primeiro'}
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {slots.map(t => {
              const active = selectedTime === t
              return (
                <button
                  key={t}
                  disabled={!selectedDate}
                  onClick={() => setSelectedTime(t)}
                  className={`h-12 rounded-2xl text-[15px] font-semibold transition-colors ${
                    active
                      ? 'bg-mb-yellow text-[#111]'
                      : 'bg-white/4 border border-white/8 text-white hover:border-white/20'
                  } disabled:opacity-30 disabled:cursor-not-allowed`}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </div>

        {/* Barbeiro (opcional) */}
        <div className="px-5 pb-4">
          <p className="text-[13px] font-semibold text-mb-gray mb-3">
            Profissional <span className="font-normal text-mb-dim">(opcional)</span>
          </p>
          <div className="flex gap-2.5 overflow-x-auto scrollbar-none">
            {/* Qualquer */}
            <div
              onClick={() => setSelectedBarber(null)}
              className="shrink-0 text-center cursor-pointer w-16"
            >
              <div className={`w-12 h-12 rounded-full mx-auto mb-1.5 flex items-center justify-center border-2 transition-colors ${
                !selectedBarber ? 'bg-mb-yellow border-mb-yellow' : 'bg-mb-bg3 border-white/7'
              }`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={!selectedBarber ? '#111' : 'rgba(255,255,255,0.5)'} strokeWidth="2" strokeLinecap="round">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
                </svg>
              </div>
              <p className={`text-[10px] font-semibold leading-tight ${!selectedBarber ? 'text-mb-yellow' : 'text-mb-gray'}`}>
                Qualquer
              </p>
            </div>
            {barbers.map(b => {
              const active = selectedBarber === b.id
              return (
                <div key={b.id} onClick={() => setSelectedBarber(b.id)} className="shrink-0 text-center cursor-pointer w-16">
                  <div className={`w-12 h-12 rounded-full mx-auto mb-1.5 bg-mb-bg3 flex items-center justify-center border-2 transition-colors ${active ? 'border-mb-yellow' : 'border-white/7'}`}>
                    <span className={`font-bold text-base ${active ? 'text-mb-yellow' : 'text-mb-gray'}`}>
                      {b.name.charAt(0)}
                    </span>
                  </div>
                  <p className={`text-[10px] font-semibold leading-tight ${active ? 'text-mb-yellow' : 'text-white'}`}>
                    {b.name.split(' ')[0]}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="px-5 py-4 pb-8 border-t border-white/7">
        <Button
          disabled={!canContinue}
          onClick={() => canContinue && onNext({
            barberId: selectedBarber,
            barberName: barberLabel,
            selectedDate,
            selectedTime,
          })}
        >
          {canContinue
            ? `Próximo · ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} · ${selectedTime}`
            : 'Selecione data e horário'
          }
        </Button>
      </div>
    </div>
  )
}
