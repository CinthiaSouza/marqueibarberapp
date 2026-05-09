'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Input } from '@/components/ui'
import { PhaseShell } from './PhaseShell'
import { saveOnboardingStep } from '@/lib/actions/onboarding'
import { useOnboardingStore } from '@/store/onboarding'

const PALETTES = [
  { id: 'classic',  name: 'Classic Gold',   primary: '#F5C028', bg: '#111111', desc: 'Tradicional e sofisticado' },
  { id: 'midnight', name: 'Midnight Blue',  primary: '#4A90E2', bg: '#0D1117', desc: 'Moderno e urbano' },
  { id: 'crimson',  name: 'Crimson Barber', primary: '#E53E3E', bg: '#120A0A', desc: 'Ousado e marcante' },
  { id: 'forest',   name: 'Forest Green',   primary: '#38A169', bg: '#0A120D', desc: 'Natural e acolhedor' },
  { id: 'slate',    name: 'Slate Premium',  primary: '#A0AEC0', bg: '#0F1117', desc: 'Minimalista e premium' },
  { id: 'ember',    name: 'Ember Orange',   primary: '#ED8936', bg: '#110D07', desc: 'Quente e enérgico' },
]

export function Phase2Identidade({ step }: { step: string }) {
  const router = useRouter()
  const { data, update } = useOnboardingStore()

  const [name, setName] = useState(data.salonName ?? '')
  const [palette, setPalette] = useState(data.colorPalette ?? 'classic')
  const [city, setCity] = useState(data.city ?? '')
  const [loading, setLoading] = useState(false)

  const ok = name.trim().length >= 3

  async function handleNext() {
    if (!ok) return
    setLoading(true)
    update({ salonName: name, colorPalette: palette, city })
    await saveOnboardingStep(2, { name, colorPalette: palette, city })
    router.push('/onboarding/3-funcionamento')
  }

  const selectedPalette = PALETTES.find(p => p.id === palette)!

  return (
    <PhaseShell
      step={step}
      prevStep="1-conta"
      footer={
        <Button disabled={!ok} loading={loading} onClick={handleNext}>Próximo</Button>
      }
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">✂️</div>
        <h2 className="text-white font-bold text-2xl mb-2">Identidade da barbearia</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Nome, paleta de cores e cidade.</p>
      </div>

      <div className="space-y-5">
        <Input
          label="Nome da barbearia"
          placeholder="Ex: Barbearia Estilo"
          value={name}
          onChange={e => setName(e.target.value)}
          hint="Mínimo 3 caracteres"
        />

        {/* Prévia */}
        {name.trim().length >= 2 && (
          <div style={{ background: selectedPalette.bg, border: `2px solid ${selectedPalette.primary}33` }}
            className="rounded-[18px] p-4">
            <p className="text-white font-bold text-lg">{name}</p>
            <div style={{ background: selectedPalette.primary }}
              className="mt-3 inline-block rounded-xl px-4 py-2 text-[13px] font-bold text-[#111]">
              Agendar agora
            </div>
          </div>
        )}

        {/* Paletas */}
        <div>
          <p className="text-xs font-bold text-mb-gray uppercase tracking-wide mb-3">Paleta de cores</p>
          <div className="grid grid-cols-2 gap-2.5">
            {PALETTES.map(p => (
              <div
                key={p.id}
                onClick={() => setPalette(p.id)}
                style={{ background: p.bg, border: `2px solid ${palette === p.id ? p.primary : 'rgba(255,255,255,0.07)'}` }}
                className="rounded-2xl p-3.5 cursor-pointer relative overflow-hidden transition-colors"
              >
                <div className="flex gap-1.5 mb-2.5">
                  {[p.primary, `${p.primary}80`, `${p.primary}33`].map((c, i) => (
                    <div key={i} style={{ background: c }} className="w-4 h-4 rounded-full" />
                  ))}
                </div>
                <p className="text-white font-bold text-[13px]">{p.name}</p>
                <p className="text-white/40 text-[11px] mt-0.5">{p.desc}</p>
                {palette === p.id && (
                  <div style={{ background: p.primary }} className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center">
                    <svg width="10" height="8" viewBox="0 0 10 8"><path d="M1 4l3 3 5-6" stroke="#111" strokeWidth="1.8" strokeLinecap="round" fill="none"/></svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <Input
          label="Cidade"
          placeholder="Ex: São Paulo"
          value={city}
          onChange={e => setCity(e.target.value)}
        />
      </div>
    </PhaseShell>
  )
}
