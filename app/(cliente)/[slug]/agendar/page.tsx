import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { BookingFlow } from '@/components/booking/BookingFlow'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function AgendarPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: shop } = await supabase
    .from('barbershops')
    .select('id, slug, name')
    .eq('slug', slug)
    .single()

  if (!shop) notFound()

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('barbershop_id', shop.id)
    .eq('active', true)
    .order('category')

  const { data: barbers } = await supabase
    .from('barbers')
    .select('id, name')
    .eq('barbershop_id', shop.id)
    .eq('invite_status', 'accepted')

  const { data: workingHours } = await supabase
    .from('working_hours')
    .select('*')
    .eq('barbershop_id', shop.id)
    .is('barber_id', null)

  return (
    <BookingFlow
      barbershop={shop}
      services={services ?? []}
      barbers={barbers ?? []}
      workingHours={workingHours ?? []}
    />
  )
}
