import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/utils'

export const revalidate = 0

type DoneAppt = {
  id: string
  scheduled_at: string
  services: { name: string; price: number } | null
  barbershop_clients: { name: string } | null
}

export default async function FaturamentoPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles').select('id').eq('user_id', user!.id).single()

  const { data: shop } = await supabase
    .from('barbershops').select('id').eq('owner_id', profile!.id).single()

  const today = new Date()
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)
  const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59)

  // Mês atual — todos os concluídos
  const { data: currentMonth } = await supabase
    .from('appointments')
    .select('id, scheduled_at, services(name, price), barbershop_clients(name)')
    .eq('barbershop_id', shop!.id)
    .eq('status', 'done')
    .gte('scheduled_at', startOfMonth.toISOString())
    .order('scheduled_at', { ascending: false })

  // Mês passado — apenas receita total
  const { data: lastMonth } = await supabase
    .from('appointments')
    .select('services(price)')
    .eq('barbershop_id', shop!.id)
    .eq('status', 'done')
    .gte('scheduled_at', startOfLastMonth.toISOString())
    .lte('scheduled_at', endOfLastMonth.toISOString())

  const appts = (currentMonth ?? []) as unknown as DoneAppt[]

  const monthRevenue = appts.reduce((sum, a) => sum + (a.services ? Number(a.services.price) : 0), 0)
  const lastRevenue = (lastMonth ?? []).reduce((sum, a) => {
    return sum + (a.services ? Number(a.services.price) : 0)
  }, 0)

  const delta = lastRevenue > 0
    ? Math.round(((monthRevenue - lastRevenue) / lastRevenue) * 100)
    : null

  // Receita por serviço (top 5)
  const byService: Record<string, { name: string; count: number; revenue: number }> = {}
  for (const a of appts) {
    if (!a.services) continue
    const key = a.services.name
    if (!byService[key]) byService[key] = { name: key, count: 0, revenue: 0 }
    byService[key]!.count += 1
    byService[key]!.revenue += Number(a.services.price)
  }
  const topServices = Object.values(byService)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  // Receita por dia (últimos 14 dias)
  const dailyMap: Record<string, number> = {}
  for (const a of appts) {
    const d = new Date(a.scheduled_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    dailyMap[d] = (dailyMap[d] ?? 0) + (a.services ? Number(a.services.price) : 0)
  }

  const monthName = today.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <div className="pt-14 px-5 pb-6">
      <div className="pt-5 pb-5">
        <p className="text-mb-gray text-sm mb-1 capitalize">{monthName}</p>
        <h1 className="text-white font-bold text-2xl">Faturamento</h1>
      </div>

      {/* KPI principal */}
      <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-5 mb-4">
        <p className="text-mb-gray text-[12px] mb-1">Receita do mês</p>
        <p className="text-mb-yellow font-bold text-4xl">{formatCurrency(monthRevenue)}</p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-mb-gray text-[12px]">{appts.length} serviços concluídos</span>
          {delta !== null && (
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-[7px] ${delta >= 0 ? 'text-mb-green bg-mb-green/12' : 'text-mb-red bg-mb-red/12'}`}>
              {delta >= 0 ? '+' : ''}{delta}% vs mês anterior
            </span>
          )}
        </div>
      </div>

      {/* Grid — ticket médio + mês anterior */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
          <p className="text-mb-gray text-[12px] mb-1">Ticket médio</p>
          <p className="text-white font-bold text-xl">
            {appts.length > 0 ? formatCurrency(monthRevenue / appts.length) : '—'}
          </p>
        </div>
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
          <p className="text-mb-gray text-[12px] mb-1">Mês anterior</p>
          <p className="text-white font-bold text-xl">{formatCurrency(lastRevenue)}</p>
        </div>
      </div>

      {/* Top serviços */}
      {topServices.length > 0 && (
        <div className="mb-6">
          <h2 className="text-white font-bold text-base mb-3">Serviços mais rentáveis</h2>
          <div className="space-y-2">
            {topServices.map((svc, i) => {
              const pct = monthRevenue > 0 ? Math.round((svc.revenue / monthRevenue) * 100) : 0
              return (
                <div key={svc.name} className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-mb-dim text-[12px] font-bold w-4">#{i + 1}</span>
                      <div>
                        <p className="text-white font-semibold text-[14px]">{svc.name}</p>
                        <p className="text-mb-gray text-[11px]">{svc.count}x realizado</p>
                      </div>
                    </div>
                    <p className="text-mb-yellow font-bold text-[15px]">{formatCurrency(svc.revenue)}</p>
                  </div>
                  <div className="h-1 bg-white/6 rounded-full overflow-hidden">
                    <div className="h-full bg-mb-yellow rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Histórico de transações */}
      <div>
        <h2 className="text-white font-bold text-base mb-3">Histórico do mês</h2>
        {!appts.length && (
          <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-6 text-center">
            <p className="text-mb-gray text-sm">Nenhum serviço concluído este mês</p>
          </div>
        )}
        <div className="space-y-2.5">
          {appts.map(appt => {
            const date = new Date(appt.scheduled_at).toLocaleDateString('pt-BR', {
              day: '2-digit', month: '2-digit',
            })
            const time = new Date(appt.scheduled_at).toLocaleTimeString('pt-BR', {
              hour: '2-digit', minute: '2-digit',
            })
            return (
              <div key={appt.id} className="bg-mb-bg2 rounded-[18px] border border-white/7 px-4 py-3.5 flex items-center gap-3.5">
                <div className="w-11 h-11 bg-mb-bg3 rounded-2xl flex flex-col items-center justify-center shrink-0">
                  <span className="text-white font-bold text-[11px] leading-none">{date}</span>
                  <span className="text-mb-gray text-[10px] leading-none mt-0.5">{time}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-[14px] truncate">
                    {appt.barbershop_clients?.name ?? 'Cliente'}
                  </p>
                  <p className="text-mb-gray text-[12px]">{appt.services?.name ?? 'Serviço'}</p>
                </div>
                {appt.services && (
                  <span className="text-mb-yellow font-bold text-[14px] shrink-0">
                    {formatCurrency(Number(appt.services.price))}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
