'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

async function getShopId() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, shopId: null as null }

  const { data: profile } = await supabase
    .from('profiles').select('id').eq('user_id', user.id).single()
  if (!profile) return { supabase, shopId: null as null }

  const { data: shop } = await supabase
    .from('barbershops').select('id').eq('owner_id', profile.id).single()

  return { supabase, shopId: shop?.id ?? null }
}

export async function updateShopInfo(data: {
  name?: string
  phone?: string
  city?: string
  color_palette?: string
}) {
  const { supabase, shopId } = await getShopId()
  if (!shopId) return { error: 'Não autorizado' }

  const { error } = await supabase
    .from('barbershops')
    .update(data)
    .eq('id', shopId)

  if (error) return { error: error.message }
  revalidatePath('/configuracoes')
  return { ok: true }
}

export async function upsertWorkingHours(hours: {
  day_of_week: number
  is_open: boolean
  open_time: string
  close_time: string
  break_start?: string | null
  break_end?: string | null
}[]) {
  const { supabase, shopId } = await getShopId()
  if (!shopId) return { error: 'Não autorizado' }

  await supabase.from('working_hours').delete().eq('barbershop_id', shopId)

  const rows = hours.map(h => ({
    barbershop_id: shopId,
    barber_id: null,
    day_of_week: h.day_of_week,
    is_open: h.is_open,
    open_time: h.open_time,
    close_time: h.close_time,
    break_start: h.break_start ?? null,
    break_end: h.break_end ?? null,
  }))
  const { error } = await supabase.from('working_hours').insert(rows)

  if (error) return { error: error.message }
  revalidatePath('/configuracoes')
  return { ok: true }
}

export async function upsertService(data: {
  id?: string
  name: string
  category: string
  price: number
  duration_min: number
  active: boolean
}) {
  const { supabase, shopId } = await getShopId()
  if (!shopId) return { error: 'Não autorizado' }

  if (data.id) {
    const { error } = await supabase
      .from('services')
      .update({ name: data.name, category: data.category, price: data.price, duration_min: data.duration_min, active: data.active })
      .eq('id', data.id)
      .eq('barbershop_id', shopId)
    if (error) return { error: error.message }
  } else {
    const { name, category, price, duration_min, active } = data
    const { error } = await supabase
      .from('services')
      .insert({ name, category, price, duration_min, active, barbershop_id: shopId })
    if (error) return { error: error.message }
  }

  revalidatePath('/configuracoes')
  return { ok: true }
}

export async function deleteService(id: string) {
  const { supabase, shopId } = await getShopId()
  if (!shopId) return { error: 'Não autorizado' }

  const { error } = await supabase
    .from('services').delete().eq('id', id).eq('barbershop_id', shopId)

  if (error) return { error: error.message }
  revalidatePath('/configuracoes')
  return { ok: true }
}
