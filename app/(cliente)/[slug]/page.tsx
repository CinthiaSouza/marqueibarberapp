import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { StarRating, Button } from '@/components/ui'
import { formatCurrency } from '@/lib/utils'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function BarbershopPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: shop } = await supabase
    .from('barbershops')
    .select('*')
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
    .select('id, name, role')
    .eq('barbershop_id', shop.id)

  // Agrupar serviços por categoria
  const byCategory = (services ?? []).reduce<Record<string, typeof services>>((acc, svc) => {
    if (!svc) return acc
    const cat = svc.category
    if (!acc[cat]) acc[cat] = []
    acc[cat]!.push(svc)
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-mb-bg pb-28">
      {/* Cover */}
      <div className="relative h-56 bg-mb-bg3">
        {shop.cover_url && (
          <img src={shop.cover_url} alt={shop.name} className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent" />
        <Link
          href="/"
          className="absolute top-14 left-4 w-10 h-10 rounded-[12px] bg-black/50 backdrop-blur-sm flex items-center justify-center"
        >
          <svg width="9" height="16" viewBox="0 0 9 16" fill="none">
            <path d="M7.5 1.5L1 8l6.5 6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>
      </div>

      {/* Info */}
      <div className="px-5 pt-5">
        <h1 className="text-white font-bold text-2xl mb-2">{shop.name}</h1>
        <div className="flex items-center gap-3 mb-2">
          <StarRating value={4.9} />
          <span className="text-mb-gray text-xs">(287)</span>
          <span className="text-mb-green text-xs font-semibold">Aberto</span>
        </div>
        {shop.city && (
          <p className="text-mb-gray text-sm mb-6">
            {shop.city} · Seg–Sáb, 9h–19h
          </p>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2.5 mb-7">
          {[
            { l: 'Avaliação', v: '4.9★' },
            { l: 'Clientes', v: '1.2k' },
            { l: 'Barbeiros', v: String(barbers?.length ?? 0) },
          ].map(s => (
            <div key={s.l} className="bg-mb-bg2 rounded-2xl p-3.5 text-center border border-white/7">
              <div className="text-mb-yellow font-bold text-lg">{s.v}</div>
              <div className="text-mb-gray text-[11px] mt-0.5">{s.l}</div>
            </div>
          ))}
        </div>

        {/* Serviços por categoria */}
        {Object.entries(byCategory).map(([cat, items]) => (
          <div key={cat} className="mb-6">
            <h2 className="text-white font-bold text-base mb-3">{cat}</h2>
            <div className="bg-mb-bg2 rounded-[18px] border border-white/7 overflow-hidden">
              {items?.map((svc, i) => (
                <div
                  key={svc!.id}
                  className={`flex justify-between items-center px-4 py-3.5 ${i < (items?.length ?? 0) - 1 ? 'border-b border-white/7' : ''}`}
                >
                  <div>
                    <p className="text-white font-semibold text-[14px]">{svc!.name}</p>
                    <p className="text-mb-gray text-[12px]">{svc!.duration_min} min</p>
                  </div>
                  <span className="text-mb-yellow font-bold text-[15px]">
                    {formatCurrency(Number(svc!.price))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* CTA fixo */}
      <div className="fixed bottom-0 left-0 right-0 px-5 pb-8 pt-4 bg-gradient-to-t from-mb-bg to-transparent">
        <Link href={`/${slug}/agendar`}>
          <Button>Agendar agora</Button>
        </Link>
      </div>
    </div>
  )
}
