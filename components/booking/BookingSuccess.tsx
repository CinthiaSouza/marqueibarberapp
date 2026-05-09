'use client'

import type { BookingState } from '@/store/booking'
import { Button } from '@/components/ui'
import { formatCurrency } from '@/lib/utils'

interface Props {
  booking: Partial<BookingState>
  onHome: () => void
}

export function BookingSuccess({ booking, onHome }: Props) {
  const dateLabel = booking.selectedDate
    ? new Date(booking.selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', {
        day: 'numeric', month: 'long',
      })
    : '—'

  const whatsappMsg = encodeURIComponent(
    `Olá! Confirmando meu agendamento:\n✂️ ${booking.serviceName}\n📅 ${dateLabel} às ${booking.selectedTime}\n🏪 ${booking.barbershopName}`
  )

  return (
    <div className="min-h-screen bg-mb-bg flex flex-col items-center justify-center px-6 py-10">
      {/* Ícone animado */}
      <div className="w-24 h-24 rounded-full bg-mb-yellow/12 border-2 border-mb-yellow flex items-center justify-center mb-6 animate-[popIn_0.6s_cubic-bezier(0.175,0.885,0.32,1.275)]">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <path d="M7 20l9 9 17-17" stroke="#F5C028" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      <div className="text-center mb-7">
        <h2 className="text-white font-bold text-3xl mb-2">Agendado! 🎉</h2>
        <p className="text-mb-gray text-sm leading-relaxed">
          Seu horário está confirmado.<br />Você receberá um lembrete no WhatsApp.
        </p>
      </div>

      {/* Mini ticket */}
      <div className="w-full bg-mb-bg2 rounded-[20px] overflow-hidden border border-white/7 mb-6">
        <div className="bg-mb-yellow px-4 py-3 flex justify-between items-center">
          <p className="font-bold text-[15px] text-[#111]">{booking.barbershopName}</p>
          <p className="font-bold text-lg text-[#111]">{formatCurrency(booking.servicePrice ?? 0)}</p>
        </div>
        <div className="px-4 py-3.5 space-y-2.5">
          {[
            ['✂️ Serviço', booking.serviceName ?? '—'],
            ['📅 Data', `${dateLabel} · ${booking.selectedTime}`],
            ['👤 Barbeiro', booking.barberName ?? 'Qualquer'],
          ].map(([l, v]) => (
            <div key={l} className="flex justify-between">
              <span className="text-mb-gray text-xs">{l}</span>
              <span className="text-white font-bold text-xs">{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full space-y-2.5">
        <Button variant="whatsapp" className="gap-2">
          <WhatsAppIcon />
          Confirmar no WhatsApp
        </Button>
        <Button variant="outline" onClick={onHome}>
          Voltar ao início
        </Button>
      </div>
    </div>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}
