import { createClient } from '@/lib/supabase/server'
import { formatCurrency } from '@/lib/utils'

export const revalidate = 0

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name')
    .eq('user_id', user!.id)
    .single()

  const { data: shop } = await supabase
    .from('barbershops')
    .select('id, name')
    .eq('owner_id', profile!.id)
    .single()

  // Agendamentos de hoje
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  const { data: todayAppts } = await supabase
    .from('appointments')
    .select('id, scheduled_at, status, services(name, price), barbershop_clients(name)')
    .eq('barbershop_id', shop!.id)
    .gte('scheduled_at', today.toISOString())
    .lt('scheduled_at', tomorrow.toISOString())
    .order('scheduled_at')

  // Receita do mês
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const { data: doneAppts } = await supabase
    .from('appointments')
    .select('services(price)')
    .eq('barbershop_id', shop!.id)
    .eq('status', 'done')
    .gte('scheduled_at', startOfMonth.toISOString())

  const monthRevenue = (doneAppts ?? []).reduce((sum, a) => {
    return sum + (a.services ? Number(a.services.price) : 0)
  }, 0)

  const totalToday = (todayAppts ?? []).length
  const confirmed = (todayAppts ?? []).filter(a => a.status === 'confirmed').length

  return (
    <div className="pt-14 px-5">
      {/* Header */}
      <div className="pt-5 pb-6">
        <p className="text-mb-gray text-sm mb-1">Painel da barbearia</p>
        <h1 className="text-white font-bold text-2xl">{shop?.name}</h1>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { label: 'Hoje', value: String(totalToday), sub: `${confirmed} confirmados` },
          { label: 'Receita do mês', value: formatCurrency(monthRevenue), sub: 'serviços concluídos' },
        ].map(kpi => (
          <div key={kpi.label} className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
            <p className="text-mb-gray text-[12px] mb-1">{kpi.label}</p>
            <p className="text-mb-yellow font-bold text-2xl">{kpi.value}</p>
            <p className="text-mb-dim text-[11px] mt-0.5">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Agendamentos de hoje */}
      <div>
        <h2 className="text-white font-bold text-base mb-3">Agenda de hoje</h2>
        {!todayAppts?.length && (
          <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-6 text-center">
            <p className="text-mb-gray text-sm">Nenhum agendamento para hoje</p>
          </div>
        )}
        <div className="space-y-2.5">
          {todayAppts?.map(appt => {
            const time = new Date(appt.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
            const statusColors: Record<string, string> = {
              pending: 'text-mb-yellow bg-mb-yellow/15',
              confirmed: 'text-mb-green bg-mb-green/12',
              done: 'text-mb-gray bg-white/6',
              cancelled: 'text-mb-red bg-mb-red/12',
            }
            const statusLabels: Record<string, string> = {
              pending: 'Pendente', confirmed: 'Confirmado', done: 'Concluído', cancelled: 'Cancelado',
            }
            return (
              <div key={appt.id} className="bg-mb-bg2 rounded-[18px] border border-white/7 px-4 py-3.5 flex items-center gap-3.5">
                <div className="w-12 h-12 bg-mb-bg3 rounded-2xl flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-base">{time}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-[14px] truncate">
                    {appt.barbershop_clients?.name ?? 'Cliente'}
                  </p>
                  <p className="text-mb-gray text-[12px]">{appt.services?.name ?? 'Serviço'}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-[7px] ${statusColors[appt.status] ?? ''}`}>
                    {statusLabels[appt.status] ?? appt.status}
                  </span>
                  {appt.services && (
                    <span className="text-mb-yellow font-bold text-[13px]">
                      {formatCurrency(Number(appt.services.price))}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
