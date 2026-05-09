'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Input } from '@/components/ui'
import { PhaseShell } from './PhaseShell'
import { saveOnboardingStep } from '@/lib/actions/onboarding'
import { useOnboardingStore, type PlanEntry } from '@/store/onboarding'
import { formatCurrency } from '@/lib/utils'

const PRESET_SVCS = ['Corte Masculino','Corte Infantil','Degradê','Barba Completa','Aparar Barba','Corte + Barba']

export function Phase6Clube({ step }: { step: string }) {
  const router = useRouter()
  const { data, update } = useOnboardingStore()
  const [plans, setPlans] = useState<PlanEntry[]>(data.plans ?? [])
  const [creditPolicy, setCreditPolicy] = useState<'expire' | 'accumulate'>(data.creditPolicy ?? 'expire')
  const [adding, setAdding] = useState(false)
  const [pf, setPf] = useState({ name: '', description: '', price: '', frequency_per_month: 2, services: [] as string[] })
  const [loading, setLoading] = useState(false)

  const toggleSvc = (s: string) =>
    setPf(f => ({ ...f, services: f.services.includes(s) ? f.services.filter(x => x !== s) : [...f.services, s] }))

  const addPlan = () => {
    if (!pf.name.trim() || !pf.price) return
    setPlans(prev => [...prev, {
      id: crypto.randomUUID(), ...pf,
      price: parseFloat(pf.price), credit_policy: creditPolicy, active: true,
    }])
    setPf({ name: '', description: '', price: '', frequency_per_month: 2, services: [] })
    setAdding(false)
  }

  async function handleNext() {
    setLoading(true)
    update({ plans, creditPolicy })
    await saveOnboardingStep(6, { plans, creditPolicy })
    router.push('/onboarding/7-clientes')
  }

  return (
    <PhaseShell
      step={step}
      prevStep="5-equipe"
      footer={
        <>
          <Button loading={loading} onClick={handleNext}>
            {plans.length > 0 ? `Próximo · ${plans.length} plano${plans.length > 1 ? 's' : ''}` : 'Próximo'}
          </Button>
          <button onClick={() => router.push('/onboarding/7-clientes')}
            className="text-mb-dim text-[14px] underline underline-offset-2 cursor-pointer bg-transparent border-none py-1">
            Pular e configurar depois
          </button>
        </>
      }
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">🏆</div>
        <h2 className="text-white font-bold text-2xl mb-2">Clube de Assinaturas</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Receita recorrente mensal garantida.</p>
      </div>

      {/* Planos */}
      <div className="space-y-3 mb-3">
        {plans.map(p => (
          <div key={p.id} className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-white font-bold text-[15px]">{p.name}</p>
                {p.description && <p className="text-mb-gray text-[12px] mt-0.5">{p.description}</p>}
              </div>
              <div className="text-right shrink-0 ml-3">
                <p className="text-mb-yellow font-bold text-[20px]">{formatCurrency(p.price)}</p>
                <p className="text-mb-dim text-[11px]">{p.frequency_per_month}x/mês</p>
              </div>
            </div>
            {p.services.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {p.services.map(s => (
                  <span key={s} className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-mb-bg3 border border-white/7 text-mb-gray">{s}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Form */}
      {adding ? (
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4 mb-3 space-y-3.5">
          <p className="text-white font-bold text-[14px]">Novo plano</p>
          <Input label="Nome do plano" placeholder="Ex: Plano Completo" value={pf.name} onChange={e => setPf(f => ({ ...f, name: e.target.value }))} />
          <Input label="Descrição" placeholder="Breve descrição para o cliente" value={pf.description} onChange={e => setPf(f => ({ ...f, description: e.target.value }))} />
          <div className="flex gap-2.5">
            <Input label="Preço/mês (R$)" placeholder="159" value={pf.price} onChange={e => setPf(f => ({ ...f, price: e.target.value }))} style={{ flex: 1 }} />
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="text-[13px] font-semibold text-mb-gray">Freq./mês</label>
              <div className="flex items-center gap-2 h-[52px]">
                <button onClick={() => setPf(f => ({ ...f, frequency_per_month: Math.max(1, f.frequency_per_month - 1) }))}
                  className="w-9 h-9 rounded-xl bg-mb-bg3 border border-white/7 text-white text-lg cursor-pointer">−</button>
                <span className="font-bold text-[18px] text-white min-w-[24px] text-center">{pf.frequency_per_month}</span>
                <button onClick={() => setPf(f => ({ ...f, frequency_per_month: Math.min(8, f.frequency_per_month + 1) }))}
                  className="w-9 h-9 rounded-xl bg-mb-bg3 border border-white/7 text-white text-lg cursor-pointer">+</button>
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-mb-gray uppercase tracking-wide mb-2">Serviços incluídos</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_SVCS.map(s => (
                <button key={s} onClick={() => toggleSvc(s)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer border transition-colors ${pf.services.includes(s) ? 'bg-mb-yellow text-[#111] border-mb-yellow' : 'bg-mb-bg3 text-mb-gray border-white/7'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={addPlan} className="flex-1 h-10 bg-mb-yellow rounded-xl text-[#111] font-bold text-[13px] cursor-pointer border-none">Criar plano</button>
            <button onClick={() => setAdding(false)} className="flex-1 h-10 bg-mb-bg3 rounded-xl text-mb-gray text-[13px] cursor-pointer border-none">Cancelar</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAdding(true)}
          className="w-full h-12 bg-transparent border-[1.5px] border-dashed border-white/14 rounded-2xl text-mb-yellow font-bold text-[14px] cursor-pointer mb-5 flex items-center justify-center gap-2">
          + Criar plano
        </button>
      )}

      {/* Política de créditos */}
      <div>
        <p className="text-xs font-bold text-mb-gray uppercase tracking-wide mb-2">Créditos não utilizados</p>
        <div className="flex gap-2">
          {[{ v: 'expire', l: 'Expiram no mês' }, { v: 'accumulate', l: 'Acumulam' }].map(opt => (
            <button key={opt.v} onClick={() => setCreditPolicy(opt.v as 'expire' | 'accumulate')}
              className={`px-4 py-2 rounded-xl font-bold text-[13px] cursor-pointer border transition-colors ${creditPolicy === opt.v ? 'bg-mb-yellow text-[#111] border-mb-yellow' : 'bg-mb-bg3 text-mb-gray border-white/7'}`}>
              {opt.l}
            </button>
          ))}
        </div>
      </div>
    </PhaseShell>
  )
}
