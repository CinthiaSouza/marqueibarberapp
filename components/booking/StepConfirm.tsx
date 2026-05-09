'use client'

import { useState } from 'react'
import type { BookingState } from '@/store/booking'
import { Button, Input, OrDivider, BackButton } from '@/components/ui'
import { StepPill } from './StepPill'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency } from '@/lib/utils'

interface Props {
  booking: Partial<BookingState>
  onBack: () => void
  onSuccess: (user: { userName: string; userPhone: string }) => void
}

export function StepConfirm({ booking, onBack, onSuccess }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const nameOk = name.trim().length >= 2
  const phoneOk = phone.replace(/\D/g, '').length >= 10
  const ready = nameOk && phoneOk

  const dateLabel = booking.selectedDate
    ? new Date(booking.selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', {
        day: 'numeric', month: 'long',
      })
    : '—'

  async function handleConfirm() {
    if (!ready) return
    setLoading(true)
    setError('')

    const supabase = createClient()
    const cleanPhone = phone.replace(/\D/g, '')

    // Find or create a barbershop_clients record (used as client_id in appointments)
    const { data: existing } = await supabase
      .from('barbershop_clients')
      .select('id')
      .eq('barbershop_id', booking.barbershopId!)
      .eq('phone', cleanPhone)
      .maybeSingle()

    let clientId: string

    if (existing) {
      clientId = existing.id
    } else {
      const { data: newClient, error: clientError } = await supabase
        .from('barbershop_clients')
        .insert({
          barbershop_id: booking.barbershopId!,
          user_id: null,
          name: name.trim(),
          phone: cleanPhone,
          birthday: null,
          source: 'booking',
        })
        .select('id')
        .single()

      if (clientError || !newClient) {
        setError('Erro ao registrar cliente. Tente novamente.')
        setLoading(false)
        return
      }
      clientId = newClient.id
    }

    // Cria agendamento
    const { error: apptError } = await supabase.from('appointments').insert({
      barbershop_id: booking.barbershopId!,
      client_id: clientId,
      barber_id: booking.barberId ?? null,
      service_id: booking.serviceId!,
      scheduled_at: `${booking.selectedDate}T${booking.selectedTime}:00`,
      status: 'pending',
      notes: null,
    })

    if (apptError) {
      setError('Erro ao criar agendamento. Tente novamente.')
      setLoading(false)
      return
    }

    onSuccess({ userName: name, userPhone: phone })
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="h-14" />

      <div className="flex items-center justify-between px-5 py-3.5">
        <BackButton onPress={onBack} />
        <p className="text-white font-bold text-base">Confirmar</p>
        <StepPill step={3} total={3} />
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-2">
        {/* Ticket */}
        <div className="bg-mb-bg2 rounded-[20px] overflow-hidden border border-white/7 mb-6">
          <div className="bg-mb-yellow px-4 py-3.5 flex justify-between items-center">
            <div>
              <p className="text-[11px] font-bold text-black/45 uppercase tracking-wide">Agendamento</p>
              <p className="text-[17px] font-bold text-[#111]">{booking.barbershopName}</p>
            </div>
            <p className="text-[22px] font-bold text-[#111]">{formatCurrency(booking.servicePrice ?? 0)}</p>
          </div>

          {/* Perfuração */}
          <div className="flex items-center -mx-px">
            <div className="w-[18px] h-[18px] rounded-full bg-mb-bg border border-white/7 -ml-px shrink-0" />
            <div className="flex-1 border-t-2 border-dashed border-white/7" />
            <div className="w-[18px] h-[18px] rounded-full bg-mb-bg border border-white/7 -mr-px shrink-0" />
          </div>

          <div className="px-4 py-4 space-y-3">
            {[
              { l: 'Serviço', v: booking.serviceName ?? '—' },
              { l: 'Data', v: dateLabel },
              { l: 'Horário', v: booking.selectedTime ?? '—' },
              { l: 'Profissional', v: booking.barberName ?? 'Qualquer' },
            ].map(row => (
              <div key={row.l} className="flex justify-between items-center">
                <span className="text-mb-gray text-[13px]">{row.l}</span>
                <span className="text-white font-bold text-[13px]">{row.v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Login social */}
        <div className="space-y-2.5 mb-5">
          <Button variant="outline" className="gap-2.5">
            <GoogleIcon /> Continuar com Google
          </Button>
        </div>

        <OrDivider />

        <div className="space-y-4 mt-5">
          <Input
            label="Seu nome"
            placeholder="Ex: Lucas Ferreira"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <Input
            label="WhatsApp"
            type="tel"
            placeholder="(11) 99999-9999"
            prefix="+55"
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
          {error && <p className="text-mb-red text-sm">{error}</p>}
        </div>
      </div>

      <div className="px-5 py-4 pb-8 border-t border-white/7">
        <Button disabled={!ready} loading={loading} onClick={handleConfirm}>
          Confirmar agendamento
        </Button>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}
