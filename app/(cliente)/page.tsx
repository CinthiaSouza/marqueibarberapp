import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { StarRating } from '@/components/ui'

export const revalidate = 60

export default async function HomePage() {
  const supabase = await createClient()

  const { data: barbershops } = await supabase
    .from('barbershops')
    .select('id, slug, name, city, cover_url, logo_url')
    .not('onboarding_done_at', 'is', null)
    .limit(20)

  return (
    <div className="min-h-screen bg-mb-bg pb-10">
      {/* Header */}
      <div className="px-5 pt-14 pb-5">
        <p className="text-mb-gray text-xs mb-1">Brasil</p>
        <h1 className="text-white font-bold text-2xl">Encontre sua barbearia</h1>
      </div>

      {/* Search */}
      <div className="px-5 mb-6">
        <div className="flex items-center gap-3 bg-mb-bg3 rounded-2xl h-12 px-4 border border-white/7">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <span className="text-mb-dim text-sm">Buscar barbearia ou cidade...</span>
        </div>
      </div>

      {/* Lista */}
      <div className="px-5 space-y-3">
        {!barbershops?.length && (
          <p className="text-mb-gray text-sm text-center pt-10">
            Nenhuma barbearia cadastrada ainda.
          </p>
        )}

        {barbershops?.map(shop => (
          <Link
            key={shop.id}
            href={`/${shop.slug}`}
            className="flex bg-mb-bg2 rounded-[18px] overflow-hidden border border-white/7 hover:border-white/15 transition-colors"
          >
            {/* Cover placeholder */}
            <div className="w-22 h-22 bg-mb-bg3 shrink-0 flex items-center justify-center">
              {shop.cover_url
                ? <img src={shop.cover_url} alt="" className="w-full h-full object-cover" />
                : <span className="text-2xl opacity-20">✂</span>
              }
            </div>
            <div className="flex-1 p-3.5 flex flex-col justify-center">
              <p className="text-white font-bold text-[14px]">{shop.name}</p>
              <p className="text-mb-gray text-[12px] mt-0.5">{shop.city}</p>
              <div className="mt-2">
                <StarRating value={4.9} size={12} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
