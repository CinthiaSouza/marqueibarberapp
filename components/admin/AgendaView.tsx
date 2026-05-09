'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@/lib/utils'

type Appointment = {
  id: string
  scheduled_at: string
  status: string
  services: { name: string; price: number; duration_min: number } | null
  barbershop_clients: { name: string; phone: string | null } | null
}

interface Props {
  barbershopId: string
  initialAppointments: Appointment[]
}

const STATUS_COLORS: Record<string, string> = {
  pending:   'text-mb-yellow bg-mb-yellow/15',
  confirmed: 'text-mb-green bg-mb-green/12',
  done:      'text-mb-gray bg-white/6',
  cancelled: 'text-mb-red bg-mb-red/12',
}
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendente', confirmed: 'Confirmado', done: 'Concluído', cancelled: 'Cancelado',
}

// Agrupar por data
function groupByDate(appts: Appointment[]) {
  return appts.reduce<Record<string, Appointment[]>>((acc, a) => {
    const date = new Date(a.scheduled_at).toLocaleDateString('pt-BR', {
      weekday: 'long', day: 'numeric', month: 'long',
    })
    if (!acc[date]) acc[date] = []
    acc[date]!.push(a)
    return acc
  }, {})
}

export function AgendaView({ barbershopId, initialAppointments }: Props) {
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments)
  const supabase = createClient()

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel(`agenda-${barbershopId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'appointments',
        filter: `barbershop_id=eq.${barbershopId}`,
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setAppointments(prev => [...prev, payload.new as Appointment].sort(
            (a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
          ))
        } else if (payload.eventType === 'UPDATE') {
          setAppointments(prev => prev.map(a => a.id === (payload.new as Appointment).id ? { ...a, status: (payload.new as Appointment).status } : a))
        } else if (payload.eventType === 'DELETE') {
          setAppointments(prev => prev.filter(a => a.id !== payload.old.id))
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [barbershopId]) // eslint-disable-line

  async function updateStatus(id: string, status: 'pending' | 'confirmed' | 'done' | 'cancelled') {
    await supabase.from('appointments').update({ status }).eq('id', id)
  }

  const grouped = groupByDate(appointments)

  return (
    <div className="pt-14 px-5">
      <div className="pt-5 pb-5 flex items-center justify-between">
        <div>
          <p className="text-mb-gray text-sm mb-1">Próximos 7 dias</p>
          <h1 className="text-white font-bold text-2xl">Agenda</h1>
        </div>
        <div className="w-2 h-2 rounded-full bg-mb-green animate-pulse" title="Tempo real" />
      </div>

      {!appointments.length && (
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-8 text-center mt-4">
          <p className="text-4xl mb-3">📅</p>
          <p className="text-mb-gray text-sm">Nenhum agendamento nos próximos 7 dias</p>
        </div>
      )}

      <div className="space-y-6">
        {Object.entries(grouped).map(([date, appts]) => (
          <div key={date}>
            <p className="text-mb-gray text-[12px] font-bold uppercase tracking-wide mb-3 capitalize">{date}</p>
            <div className="space-y-2.5">
              {appts.map(appt => {
                const time = new Date(appt.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                return (
                  <div key={appt.id} className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 bg-mb-bg3 rounded-2xl flex items-center justify-center shrink-0 font-bold text-white text-sm">
                        {time}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-bold text-[15px]">{appt.barbershop_clients?.name ?? 'Cliente'}</p>
                        <p className="text-mb-gray text-[12px] mt-0.5">
                          {appt.services?.name} · {appt.services?.duration_min} min
                        </p>
                        {appt.barbershop_clients?.phone && (
                          <p className="text-mb-dim text-[11px] mt-0.5">{appt.barbershop_clients?.phone}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-[7px] ${STATUS_COLORS[appt.status] ?? ''}`}>
                          {STATUS_LABELS[appt.status] ?? appt.status}
                        </span>
                        {appt.services && (
                          <span className="text-mb-yellow font-bold text-[13px]">
                            {formatCurrency(Number(appt.services.price))}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Ações de status */}
                    {(appt.status === 'pending' || appt.status === 'confirmed') && (
                      <div className="flex gap-2 mt-3 pt-3 border-t border-white/7">
                        {appt.status === 'pending' && (
                          <button onClick={() => updateStatus(appt.id, 'confirmed')}
                            className="flex-1 h-9 bg-mb-green/12 border border-mb-green/25 rounded-xl text-mb-green font-semibold text-[13px] cursor-pointer">
                            Confirmar
                          </button>
                        )}
                        {appt.status === 'confirmed' && (
                          <button onClick={() => updateStatus(appt.id, 'done')}
                            className="flex-1 h-9 bg-mb-yellow/12 border border-mb-yellow/25 rounded-xl text-mb-yellow font-semibold text-[13px] cursor-pointer">
                            Concluir
                          </button>
                        )}
                        <button onClick={() => updateStatus(appt.id, 'cancelled')}
                          className="flex-1 h-9 bg-mb-red/12 border border-mb-red/25 rounded-xl text-mb-red font-semibold text-[13px] cursor-pointer">
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
