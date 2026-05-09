'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Check, X } from 'lucide-react'
import { Button } from '@/components/ui'
import { PhaseShell } from './PhaseShell'
import { saveOnboardingStep } from '@/lib/actions/onboarding'
import { useOnboardingStore, type ServiceEntry } from '@/store/onboarding'
import { formatCurrency } from '@/lib/utils'

const PRESET: { cat: string; items: Omit<ServiceEntry, 'id'>[] }[] = [
  { cat: 'Corte', items: [
    { name: 'Corte Masculino', price: 45, duration_min: 30, category: 'Corte', active: true },
    { name: 'Corte Infantil',  price: 35, duration_min: 25, category: 'Corte', active: true },
    { name: 'Degradê',        price: 50, duration_min: 35, category: 'Corte', active: true },
  ]},
  { cat: 'Barba', items: [
    { name: 'Barba Completa', price: 30, duration_min: 20, category: 'Barba', active: true },
    { name: 'Aparar Barba',   price: 20, duration_min: 15, category: 'Barba', active: true },
  ]},
  { cat: 'Combo', items: [
    { name: 'Corte + Barba', price: 65, duration_min: 50, category: 'Combo', active: true },
  ]},
  { cat: 'Tratamentos', items: [
    { name: 'Pigmentação', price: 80, duration_min: 40, category: 'Tratamentos', active: false },
    { name: 'Hidratação',  price: 60, duration_min: 30, category: 'Tratamentos', active: false },
  ]},
  { cat: 'Sobrancelha', items: [
    { name: 'Design de Sobrancelha', price: 25, duration_min: 15, category: 'Sobrancelha', active: true },
  ]},
]

function flatPreset(): ServiceEntry[] {
  return PRESET.flatMap(g => g.items.map((s, i) => ({ ...s, id: `${g.cat}-${i}` })))
}

export function Phase4Servicos({ step }: { step: string }) {
  const router = useRouter()
  const { data, update } = useOnboardingStore()
  const [services, setServices] = useState<ServiceEntry[]>(data.services ?? flatPreset())
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editVals, setEditVals] = useState({ name: '', price: '', duration_min: '' })
  const [loading, setLoading] = useState(false)

  const activeCount = services.filter(s => s.active).length

  const toggle = (id: string) =>
    setServices(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s))

  const startEdit = (s: ServiceEntry) => {
    setEditingId(s.id!)
    setEditVals({ name: s.name, price: String(s.price), duration_min: String(s.duration_min) })
  }

  const saveEdit = () => {
    setServices(prev => prev.map(s => s.id === editingId ? {
      ...s,
      name: editVals.name,
      price: parseFloat(editVals.price) || s.price,
      duration_min: parseInt(editVals.duration_min) || s.duration_min,
    } : s))
    setEditingId(null)
  }

  async function handleNext() {
    setLoading(true)
    update({ services })
    await saveOnboardingStep(4, { services })
    router.push('/onboarding/5-equipe')
  }

  // Agrupar por categoria
  const byCategory = services.reduce<Record<string, ServiceEntry[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = []
    acc[s.category]!.push(s)
    return acc
  }, {})

  return (
    <PhaseShell
      step={step}
      prevStep="3-funcionamento"
      footer={<Button loading={loading} onClick={handleNext}>Próximo · {activeCount} serviços ativos</Button>}
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">📋</div>
        <h2 className="text-white font-bold text-2xl mb-2">Cardápio de serviços</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Ative, edite ou remova os serviços. Pode mudar depois.</p>
      </div>

      {/* Banner de ativos */}
      <div className="flex items-center gap-2.5 bg-mb-yellow/12 border border-mb-yellow/20 rounded-2xl px-4 py-3 mb-5">
        <Check className="w-4 h-4 text-mb-yellow shrink-0" />
        <span className="text-mb-yellow font-semibold text-[13px]">{activeCount} serviços ativos no cardápio</span>
      </div>

      <div className="space-y-5">
        {Object.entries(byCategory).map(([cat, items]) => (
          <div key={cat}>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-white font-bold text-[14px]">{cat}</span>
              <div className="flex gap-3">
                <button onClick={() => setServices(p => p.map(s => s.category === cat ? { ...s, active: true } : s))}
                  className="text-mb-yellow text-[11px] font-bold bg-transparent border-none cursor-pointer">Manter todos</button>
                <button onClick={() => setServices(p => p.map(s => s.category === cat ? { ...s, active: false } : s))}
                  className="text-mb-dim text-[11px] bg-transparent border-none cursor-pointer">Remover todos</button>
              </div>
            </div>

            <div className="bg-mb-bg2 rounded-[18px] border border-white/7 overflow-hidden">
              {items.map((svc, i) => (
                <div key={svc.id} className={i < items.length - 1 ? 'border-b border-white/7' : ''}>
                  {editingId === svc.id ? (
                    <div className="px-4 py-3 space-y-2.5">
                      <input value={editVals.name} onChange={e => setEditVals(v => ({ ...v, name: e.target.value }))}
                        className="w-full bg-mb-bg3 border border-white/7 rounded-xl px-3 py-2 text-white text-[14px] outline-none" />
                      <div className="flex gap-2.5">
                        <input value={editVals.price} onChange={e => setEditVals(v => ({ ...v, price: e.target.value }))} placeholder="Preço"
                          className="flex-1 bg-mb-bg3 border border-white/7 rounded-xl px-3 py-2 text-white text-[14px] outline-none" />
                        <input value={editVals.duration_min} onChange={e => setEditVals(v => ({ ...v, duration_min: e.target.value }))} placeholder="Min"
                          className="flex-1 bg-mb-bg3 border border-white/7 rounded-xl px-3 py-2 text-white text-[14px] outline-none" />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={saveEdit} className="flex-1 h-9 bg-mb-yellow rounded-xl text-[#111] font-bold text-[13px] cursor-pointer border-none">Salvar</button>
                        <button onClick={() => setEditingId(null)} className="flex-1 h-9 bg-mb-bg3 rounded-xl text-mb-gray text-[13px] cursor-pointer border-none">Cancelar</button>
                      </div>
                    </div>
                  ) : (
                    <div className={`flex items-center gap-3 px-4 py-3.5 ${svc.active ? '' : 'opacity-45'}`}>
                      <div onClick={() => toggle(svc.id!)}
                        className={`w-5 h-5 rounded-full shrink-0 cursor-pointer border-[1.5px] transition-colors ${svc.active ? 'bg-mb-green border-mb-green' : 'bg-mb-bg4 border-white/15'}`} />
                      <div className="flex-1">
                        <p className="text-white font-semibold text-[14px]">{svc.name}</p>
                        <p className="text-mb-gray text-[11px]">{svc.duration_min} min</p>
                      </div>
                      <span className="text-mb-yellow font-bold text-[14px]">{formatCurrency(svc.price)}</span>
                      <button onClick={() => startEdit(svc)} className="w-8 h-8 bg-mb-bg3 rounded-xl flex items-center justify-center cursor-pointer border-none">
                        <Pencil className="w-3.5 h-3.5 text-mb-gray" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </PhaseShell>
  )
}
