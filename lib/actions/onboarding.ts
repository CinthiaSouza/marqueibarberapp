'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { slugify } from '@/lib/utils'
import type { Database } from '@/lib/types/database.types'

type ShopUpdate = Database['public']['Tables']['barbershops']['Update']

export async function saveOnboardingStep(step: number, data: Record<string, unknown>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) return { error: 'Perfil não encontrado' }

  // Verifica se já tem barbearia
  const { data: existing } = await supabase
    .from('barbershops')
    .select('id, slug')
    .eq('owner_id', profile.id)
    .single()

  if (!existing) {
    // Cria barbearia na fase 2 (nome)
    if (step === 2 && data.name) {
      const slug = slugify(data.name as string)
      const { error } = await supabase.from('barbershops').insert({
        slug,
        name: data.name as string,
        owner_id: profile.id,
        onboarding_step: step,
        color_palette: (data.colorPalette as string) ?? 'classic',
        city: (data.city as string) ?? null,
        phone: null,
        logo_url: null,
        cover_url: null,
        cnpj: null,
        razao_social: null,
        address: null,
        onboarding_done_at: null,
      })
      if (error) return { error: error.message }
    }
    return { ok: true }
  }

  // Atualiza barbearia existente — campos opcionais
  const updates: ShopUpdate = { onboarding_step: step }

  if (data.name)          updates.name          = data.name as string
  if (data.colorPalette)  updates.color_palette = data.colorPalette as string
  if (data.city)          updates.city          = data.city as string
  if (data.address)       updates.address       = data.address as Database['public']['Tables']['barbershops']['Row']['address']
  if (data.cnpj)          updates.cnpj          = data.cnpj as string
  if (data.razaoSocial)   updates.razao_social  = data.razaoSocial as string
  if (data.phone)         updates.phone         = data.phone as string

  if (step === 8) {
    updates.onboarding_done_at = new Date().toISOString()

    // Atualiza role do profile para owner (caso cadastro via Google)
    await supabase
      .from('profiles')
      .update({ role: 'owner' })
      .eq('id', profile.id)
  }

  const { error } = await supabase
    .from('barbershops')
    .update(updates)
    .eq('id', existing.id)

  if (error) return { error: error.message }

  // Serviços (fase 4)
  if (step === 4 && Array.isArray(data.services)) {
    await supabase.from('services').delete().eq('barbershop_id', existing.id)
    const rows = (data.services as Array<{ name: string; category: string; price: number; duration_min: number; active: boolean }>)
      .filter(s => s.active)
      .map(s => ({ ...s, barbershop_id: existing.id }))
    if (rows.length) await supabase.from('services').insert(rows)
  }

  // Horários (fase 3)
  if (step === 3 && Array.isArray(data.workingHours)) {
    await supabase.from('working_hours').delete().eq('barbershop_id', existing.id).is('barber_id', null)
    const rows = (data.workingHours as Array<{ day_of_week: number; open_time: string; close_time: string; break_start?: string; break_end?: string; is_open: boolean }>)
      .map(w => ({
        barbershop_id: existing.id,
        barber_id: null,
        day_of_week: w.day_of_week,
        open_time: w.open_time,
        close_time: w.close_time,
        break_start: w.break_start ?? null,
        break_end: w.break_end ?? null,
        is_open: w.is_open,
      }))
    await supabase.from('working_hours').insert(rows)
  }

  // Barbeiros (fase 5)
  if (step === 5 && Array.isArray(data.barbers)) {
    for (const b of data.barbers as Array<{ name: string; phone: string; email?: string; role: string; services: string[] }>) {
      await supabase.from('barbers').upsert({
        barbershop_id: existing.id,
        user_id: null,
        name: b.name,
        phone: b.phone,
        email: b.email ?? null,
        role: b.role as 'barber' | 'admin',
        services: b.services,
        invite_token: crypto.randomUUID(),
        invite_status: 'pending',
      })
    }
  }

  // Planos (fase 6)
  if (step === 6 && Array.isArray(data.plans)) {
    await supabase.from('subscription_plans').delete().eq('barbershop_id', existing.id)
    const rows = (data.plans as Array<{ name: string; description?: string; price: number; frequency_per_month: number; services: string[]; credit_policy: string }>)
      .map(p => ({
        barbershop_id: existing.id,
        active: true,
        name: p.name,
        description: p.description ?? null,
        price: p.price,
        frequency_per_month: p.frequency_per_month,
        services: p.services,
        credit_policy: p.credit_policy as 'expire' | 'accumulate',
      }))
    if (rows.length) await supabase.from('subscription_plans').insert(rows)
  }

  // Clientes (fase 7)
  if (step === 7 && Array.isArray(data.clients)) {
    for (const c of data.clients as Array<{ name: string; phone: string; birthday?: string }>) {
      await supabase.from('barbershop_clients').upsert({
        barbershop_id: existing.id,
        user_id: null,
        name: c.name,
        phone: c.phone.replace(/\D/g, ''),
        birthday: c.birthday ?? null,
        source: 'import',
      }, { onConflict: 'barbershop_id,phone' })
    }
  }

  revalidatePath('/dashboard')
  return { ok: true }
}
