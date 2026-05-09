'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Input } from '@/components/ui'
import { PhaseShell } from './PhaseShell'
import { saveOnboardingStep } from '@/lib/actions/onboarding'
import { useOnboardingStore, type ClientEntry } from '@/store/onboarding'

export function Phase7Clientes({ step }: { step: string }) {
  const router = useRouter()
  const { data, update } = useOnboardingStore()
  const [clients, setClients] = useState<ClientEntry[]>(data.importedClients ?? [])
  const [mode, setMode] = useState<'manual' | null>(null)
  const [form, setForm] = useState({ name: '', phone: '', birthday: '' })
  const [loading, setLoading] = useState(false)

  const addClient = () => {
    if (!form.name.trim() || !form.phone.trim()) return
    setClients(prev => [...prev, { ...form }])
    setForm({ name: '', phone: '', birthday: '' })
    setMode(null)
  }

  async function handleNext() {
    setLoading(true)
    update({ importedClients: clients })
    await saveOnboardingStep(7, { clients })
    router.push('/onboarding/8-finalizacao')
  }

  return (
    <PhaseShell
      step={step}
      prevStep="6-clube"
      footer={
        <>
          <Button loading={loading} onClick={handleNext}>
            {clients.length > 0 ? `Próximo · ${clients.length} cliente${clients.length > 1 ? 's' : ''}` : 'Próximo'}
          </Button>
          <button onClick={() => router.push('/onboarding/8-finalizacao')}
            className="text-mb-dim text-[14px] underline underline-offset-2 cursor-pointer bg-transparent border-none py-1">
            Pular por agora
          </button>
        </>
      }
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">📱</div>
        <h2 className="text-white font-bold text-2xl mb-2">Sua base de clientes</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Importe quem já é cliente. Totalmente opcional.</p>
      </div>

      {/* Opções */}
      {!mode && (
        <div className="space-y-2.5 mb-5">
          <button onClick={() => setMode('manual')}
            className="w-full flex items-center gap-3.5 bg-mb-bg2 border border-white/7 rounded-2xl px-4 py-4.5 cursor-pointer text-left hover:border-white/15 transition-colors">
            <div className="w-11 h-11 rounded-[13px] bg-mb-bg3 flex items-center justify-center text-xl shrink-0">✍️</div>
            <div>
              <p className="text-white font-bold text-[15px]">Cadastrar manualmente</p>
              <p className="text-mb-gray text-[12px] mt-0.5">Adicionar um por um</p>
            </div>
            <svg className="ml-auto" width="7" height="13" viewBox="0 0 7 13"><path d="M1 1l5 5.5L1 12" stroke="rgba(255,255,255,0.25)" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </button>
        </div>
      )}

      {/* Formulário */}
      {mode === 'manual' && (
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4 mb-4 space-y-3.5">
          <p className="text-white font-bold text-[14px]">Novo cliente</p>
          <Input label="Nome" placeholder="Nome completo" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="WhatsApp" placeholder="(11) 99999-9999" prefix="+55" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          <Input label="Aniversário (opcional)" placeholder="DD/MM/AAAA" value={form.birthday} onChange={e => setForm(f => ({ ...f, birthday: e.target.value }))} />
          <div className="flex gap-2">
            <button onClick={addClient} className="flex-1 h-10 bg-mb-yellow rounded-xl text-[#111] font-bold text-[13px] cursor-pointer border-none">Adicionar</button>
            <button onClick={() => setMode(null)} className="flex-1 h-10 bg-mb-bg3 rounded-xl text-mb-gray text-[13px] cursor-pointer border-none">Cancelar</button>
          </div>
        </div>
      )}

      {/* Lista de clientes */}
      {clients.length > 0 && !mode && (
        <div>
          <p className="text-xs font-bold text-mb-gray uppercase tracking-wide mb-3">{clients.length} cliente{clients.length > 1 ? 's' : ''} na base</p>
          <div className="space-y-2">
            {clients.slice(0, 5).map((c, i) => (
              <div key={i} className="flex items-center gap-3 bg-mb-bg2 rounded-[13px] px-3.5 py-3 border border-white/7">
                <div className="w-9 h-9 rounded-full bg-mb-bg3 flex items-center justify-center font-bold text-mb-gold text-[15px] shrink-0">
                  {c.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white font-semibold text-[14px]">{c.name}</p>
                  <p className="text-mb-gray text-[12px]">{c.phone}</p>
                </div>
              </div>
            ))}
            {clients.length > 5 && (
              <p className="text-mb-dim text-[13px] text-center mt-1.5">+{clients.length - 5} mais...</p>
            )}
          </div>
          <button onClick={() => setMode('manual')}
            className="w-full mt-3 h-11 bg-transparent border border-dashed border-white/14 rounded-2xl text-mb-yellow font-bold text-[13px] cursor-pointer">
            + Adicionar mais
          </button>
        </div>
      )}
    </PhaseShell>
  )
}
