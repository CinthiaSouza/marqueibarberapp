import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AdminNav } from '@/components/admin/AdminNav'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name, role')
    .eq('user_id', user.id)
    .single()

  if (!profile || (profile.role !== 'owner' && profile.role !== 'barber')) {
    redirect('/auth/login')
  }

  // Owner: verifica se onboarding está completo
  if (profile.role === 'owner') {
    const { data: shop } = await supabase
      .from('barbershops')
      .select('onboarding_done_at, onboarding_step')
      .eq('owner_id', profile.id)
      .maybeSingle()

    if (!shop) redirect('/onboarding/1-conta')
    if (!shop.onboarding_done_at) redirect(`/onboarding/${shop.onboarding_step}-${stepSlug(shop.onboarding_step)}`)
  }

  return (
    <div className="min-h-screen bg-mb-bg pb-24">
      {children}
      <AdminNav />
    </div>
  )
}

function stepSlug(n: number) {
  return ['conta','identidade','funcionamento','servicos','equipe','clube','clientes','finalizacao'][n - 1] ?? 'conta'
}
