import { createClient } from '@/lib/supabase/server'
import { ConfiguracoesView } from '@/components/admin/ConfiguracoesView'

export const revalidate = 0

export default async function ConfiguracoesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles').select('id').eq('user_id', user!.id).single()

  const { data: shop } = await supabase
    .from('barbershops')
    .select('id, name, phone, city, color_palette, slug')
    .eq('owner_id', profile!.id)
    .single()

  const { data: workingHours } = await supabase
    .from('working_hours')
    .select('*')
    .eq('barbershop_id', shop!.id)
    .order('day_of_week')

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('barbershop_id', shop!.id)
    .order('category')
    .order('name')

  const { data: barbers } = await supabase
    .from('barbers')
    .select('id, name, phone, email, role, invite_status')
    .eq('barbershop_id', shop!.id)
    .order('name')

  return (
    <ConfiguracoesView
      shop={shop!}
      workingHours={workingHours ?? []}
      services={services ?? []}
      barbers={barbers ?? []}
    />
  )
}
