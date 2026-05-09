'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { PhaseShell } from './PhaseShell'
import { saveOnboardingStep } from '@/lib/actions/onboarding'
import { useOnboardingStore, type BarberEntry } from '@/store/onboarding'

const PRESET_SERVICES = ['Corte Masculino','Corte Infantil','Degradê','Barba Completa','Aparar Barba','Corte + Barba','Pigmentação','Design de Sobrancelha']

export function Phase5Equipe({ step }: { step: string }) {
  const router = useRouter()
  const { data, update } = useOnboardingStore()
  const [barbers, setBarbers] = useState<BarberEntry[]>(data.barbers ?? [])
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState<Omit<BarberEntry, 'id'>>({ name: '', phone: '', email: '', role: 'barber', services: [] })
  const [loading, setLoading] = useState(false)

  const toggleSvc = (svc: string) =>
    setForm(f => ({ ...f, services: f.services.includes(svc) ? f.services.filter(s => s !== svc) : [...f.services, svc] }))

  const addBarber = () => {
    if (!form.name.trim()) return
    setBarbers(prev => [...prev, { ...form, id: crypto.randomUUID() }])
    setForm({ name: '', phone: '', email: '', role: 'barber', services: [] })
    setAdding(false)
  }

  async function handleNext() {
    setLoading(true)
    update({ barbers })
    await saveOnboardingStep(5, { barbers })
    router.push('/onboarding/6-clube')
  }

  return (
    <PhaseShell
      step={step}
      prevStep="4-servicos"
      footer={
        <>
          <Button loading={loading} onClick={handleNext}>
            {barbers.length > 0 ? `Próximo · ${barbers.length} barbeiro${barbers.length > 1 ? 's' : ''}` : 'Próximo'}
          </Button>
          <button onClick={() => router.push('/onboarding/6-clube')}
            className="text-mb-dim text-[14px] underline underline-offset-2 cursor-pointer bg-transparent border-none py-1">
            Pular por agora
          </button>
        </>
      }
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">👥</div>
        <h2 className="text-white font-bold text-2xl mb-2">Sua equipe</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Cadastre os barbeiros. O convite é enviado por WhatsApp.</p>
      </div>

      {/* Lista */}
      <div className="space-y-3 mb-3">
        {barbers.map(b => (
          <div key={b.id} className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full shrink-0 flex items-center justify-center font-bold text-lg text-[#111] border-2 border-white/7"
                style={{ background: 'linear-gradient(135deg, #CF9B63, #7a4c1e)' }}>
                {b.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="text-white font-bold text-[15px]">{b.name}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-[7px] bg-mb-yellow/15 text-mb-yellow">
                    {b.role === 'admin' ? '⚡ Admin' : '✂️ Barbeiro'}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-[7px] bg-white/6 text-mb-gray">
                    Convite pendente
                  </span>
                </div>
              </div>
              <button onClick={() => setBarbers(prev => prev.filter(x => x.id !== b.id))}
                className="w-8 h-8 bg-mb-red/12 rounded-xl flex items-center justify-center cursor-pointer border-none">
                <X className="w-3.5 h-3.5 text-mb-red" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Formulário */}
      {adding ? (
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4 mb-3 space-y-3.5">
          <p className="text-white font-bold text-[14px]">Novo barbeiro</p>
          <Input label="Nome" placeholder="Nome completo" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="WhatsApp" placeholder="(11) 99999-9999" prefix="+55" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          <Input label="E-mail (opcional)" type="email" placeholder="para acesso ao app" value={form.email ?? ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />

          <div>
            <p className="text-xs font-bold text-mb-gray uppercase tracking-wide mb-2">Perfil</p>
            <div className="flex gap-2">
              {[{ v: 'barber', l: '✂️ Barbeiro' }, { v: 'admin', l: '⚡ Admin' }].map(r => (
                <button key={r.v} onClick={() => setForm(f => ({ ...f, role: r.v as 'barber' | 'admin' }))}
                  className={`px-4 py-2 rounded-xl font-bold text-[13px] cursor-pointer border transition-colors ${form.role === r.v ? 'bg-mb-yellow text-[#111] border-mb-yellow' : 'bg-mb-bg3 text-mb-gray border-white/7'}`}>
                  {r.l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-mb-gray uppercase tracking-wide mb-2">Serviços</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_SERVICES.map(s => (
                <button key={s} onClick={() => toggleSvc(s)}
                  className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold cursor-pointer border transition-colors ${form.services.includes(s) ? 'bg-mb-yellow text-[#111] border-mb-yellow' : 'bg-mb-bg3 text-mb-gray border-white/7'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={addBarber} className="flex-1 h-10 bg-mb-yellow rounded-xl text-[#111] font-bold text-[13px] cursor-pointer border-none">Adicionar</button>
            <button onClick={() => setAdding(false)} className="flex-1 h-10 bg-mb-bg3 rounded-xl text-mb-gray text-[13px] cursor-pointer border-none">Cancelar</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAdding(true)}
          className="w-full h-12 bg-transparent border-[1.5px] border-dashed border-white/14 rounded-2xl text-mb-yellow font-bold text-[14px] cursor-pointer flex items-center justify-center gap-2">
          + Adicionar barbeiro
        </button>
      )}
    </PhaseShell>
  )
}
