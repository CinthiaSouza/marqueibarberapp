import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/cadastro')

  // Se já completou onboarding, vai pro painel
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (profile) {
    const { data: shop } = await supabase
      .from('barbershops')
      .select('onboarding_done_at')
      .eq('owner_id', profile.id)
      .single()

    if (shop?.onboarding_done_at) redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-mb-bg">
      {children}
    </div>
  )
}
