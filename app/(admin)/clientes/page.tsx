import { createClient } from '@/lib/supabase/server'
import { ClientesView } from '@/components/admin/ClientesView'

export const revalidate = 0

export default async function ClientesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles').select('id').eq('user_id', user!.id).single()

  const { data: shop } = await supabase
    .from('barbershops').select('id').eq('owner_id', profile!.id).single()

  const { data: clients } = await supabase
    .from('barbershop_clients')
    .select('*')
    .eq('barbershop_id', shop!.id)
    .order('created_at', { ascending: false })

  // Contar visitas concluídas por cliente
  const { data: apptCounts } = await supabase
    .from('appointments')
    .select('client_id')
    .eq('barbershop_id', shop!.id)
    .eq('status', 'done')

  const countMap: Record<string, number> = {}
  for (const a of apptCounts ?? []) {
    countMap[a.client_id] = (countMap[a.client_id] ?? 0) + 1
  }

  return <ClientesView clients={clients ?? []} countMap={countMap} />
}
