import { createClient } from '@/lib/supabase/server'
import { AgendaView } from '@/components/admin/AgendaView'

export const revalidate = 0

export default async function AgendaPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles').select('id').eq('user_id', user!.id).single()

  const { data: shop } = await supabase
    .from('barbershops').select('id').eq('owner_id', profile!.id).single()

  // Próximos 7 dias
  const from = new Date()
  from.setHours(0, 0, 0, 0)
  const to = new Date(from)
  to.setDate(from.getDate() + 7)

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*, services(name, price, duration_min), barbershop_clients(name, phone)')
    .eq('barbershop_id', shop!.id)
    .gte('scheduled_at', from.toISOString())
    .lt('scheduled_at', to.toISOString())
    .order('scheduled_at')

  return <AgendaView barbershopId={shop!.id} initialAppointments={appointments ?? []} />
}
