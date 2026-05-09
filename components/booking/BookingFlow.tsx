'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Service, Barber, WorkingHours } from '@/lib/types/database.types'
import { useBookingStore } from '@/store/booking'
import { StepService } from './StepService'
import { StepDateTime } from './StepDateTime'
import { StepConfirm } from './StepConfirm'
import { BookingSuccess } from './BookingSuccess'

interface Props {
  barbershop: { id: string; slug: string; name: string }
  services: Service[]
  barbers: Pick<Barber, 'id' | 'name'>[]
  workingHours: WorkingHours[]
}

export function BookingFlow({ barbershop, services, barbers, workingHours }: Props) {
  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)
  const router = useRouter()
  const { booking, update, reset } = useBookingStore()

  // Inicializa dados da barbearia no store
  if (!booking.barbershopId) {
    update({
      barbershopId: barbershop.id,
      barbershopSlug: barbershop.slug,
      barbershopName: barbershop.name,
    })
  }

  if (done) {
    return <BookingSuccess booking={booking} onHome={() => { reset(); router.push('/') }} />
  }

  return (
    <div className="min-h-screen bg-mb-bg">
      {step === 1 && (
        <StepService
          services={services}
          barbershopName={barbershop.name}
          onBack={() => router.push(`/${barbershop.slug}`)}
          onNext={(svc) => { update(svc); setStep(2) }}
        />
      )}
      {step === 2 && (
        <StepDateTime
          workingHours={workingHours}
          barbers={barbers}
          booking={booking}
          onBack={() => setStep(1)}
          onNext={(dt) => { update(dt); setStep(3) }}
        />
      )}
      {step === 3 && (
        <StepConfirm
          booking={booking}
          onBack={() => setStep(2)}
          onSuccess={(user) => { update(user); setDone(true) }}
        />
      )}
    </div>
  )
}
