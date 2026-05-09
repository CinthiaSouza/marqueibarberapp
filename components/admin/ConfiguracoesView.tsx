'use client'

import { useState, useTransition } from 'react'
import { Pencil, Check, X, Plus, Trash2 } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { updateShopInfo, upsertWorkingHours, upsertService, deleteService } from '@/lib/actions/settings'
import type { WorkingHours, Service, Barber } from '@/lib/types/database.types'

type Shop = { id: string; name: string; phone: string | null; city: string | null; color_palette: string; slug: string }

const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const TABS = ['Barbearia', 'Horários', 'Serviços', 'Equipe'] as const
type Tab = typeof TABS[number]

const TIMES = Array.from({ length: 28 }, (_, i) => {
  const h = Math.floor(i / 2) + 7
  const m = i % 2 === 0 ? '00' : '30'
  return `${String(h).padStart(2, '0')}:${m}`
})

function TimeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="bg-mb-bg3 border border-white/7 rounded-xl text-white text-[13px] font-semibold px-2.5 py-1.5 cursor-pointer outline-none">
      {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
    </select>
  )
}

// ---- Tab: Barbearia ----
function TabBarbearia({ shop }: { shop: Shop }) {
  const [name, setName] = useState(shop.name)
  const [phone, setPhone] = useState(shop.phone ?? '')
  const [city, setCity] = useState(shop.city ?? '')
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)

  function handleSave() {
    startTransition(async () => {
      await updateShopInfo({ name, phone, city })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="space-y-4">
      <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4 space-y-3.5">
        <div>
          <label className="text-mb-gray text-[11px] font-semibold uppercase tracking-wide mb-1.5 block">Nome da barbearia</label>
          <input value={name} onChange={e => setName(e.target.value)}
            className="w-full bg-mb-bg3 border border-white/7 rounded-xl px-3.5 py-2.5 text-white text-[14px] outline-none focus:border-mb-yellow/40 transition-colors" />
        </div>
        <div>
          <label className="text-mb-gray text-[11px] font-semibold uppercase tracking-wide mb-1.5 block">Telefone / WhatsApp</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="(11) 99999-9999"
            className="w-full bg-mb-bg3 border border-white/7 rounded-xl px-3.5 py-2.5 text-white text-[14px] outline-none focus:border-mb-yellow/40 transition-colors" />
        </div>
        <div>
          <label className="text-mb-gray text-[11px] font-semibold uppercase tracking-wide mb-1.5 block">Cidade</label>
          <input value={city} onChange={e => setCity(e.target.value)} placeholder="Ex: São Paulo, SP"
            className="w-full bg-mb-bg3 border border-white/7 rounded-xl px-3.5 py-2.5 text-white text-[14px] outline-none focus:border-mb-yellow/40 transition-colors" />
        </div>
      </div>

      <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-4">
        <p className="text-mb-gray text-[11px] font-semibold uppercase tracking-wide mb-1">Link de agendamento</p>
        <p className="text-white font-mono text-[13px] break-all">/{shop.slug}</p>
      </div>

      <button
        onClick={handleSave}
        disabled={isPending}
        className="w-full h-12 bg-mb-yellow rounded-2xl text-[#111] font-bold text-[15px] cursor-pointer border-none disabled:opacity-60"
      >
        {saved ? 'Salvo ✓' : isPending ? 'Salvando…' : 'Salvar alterações'}
      </button>
    </div>
  )
}

// ---- Tab: Horários ----
function TabHorarios({ workingHours }: { workingHours: WorkingHours[] }) {
  type HourEntry = { day_of_week: number; is_open: boolean; open_time: string; close_time: string; break_start?: string | null; break_end?: string | null }

  function initHours(): HourEntry[] {
    if (workingHours.length > 0) return workingHours.map(h => ({ ...h }))
    return DAYS.map((_, i) => ({ day_of_week: i, is_open: i >= 1 && i <= 6, open_time: '09:00', close_time: '19:00' }))
  }

  const [hours, setHours] = useState<HourEntry[]>(initHours)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)

  const setField = (dow: number, key: keyof HourEntry, val: unknown) =>
    setHours(prev => prev.map(h => h.day_of_week === dow ? { ...h, [key]: val } : h))

  function handleSave() {
    startTransition(async () => {
      await upsertWorkingHours(hours)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <div className="space-y-2.5">
      {hours.map(h => {
        const isExpanded = expanded === h.day_of_week
        return (
          <div key={h.day_of_week}>
            <div
              onClick={() => h.is_open && setExpanded(isExpanded ? null : h.day_of_week)}
              className={`flex items-center gap-3 bg-mb-bg2 rounded-2xl px-4 py-3.5 border border-white/7 ${h.is_open ? 'cursor-pointer' : ''} ${isExpanded ? 'rounded-b-none border-b-transparent' : ''}`}
            >
              <div
                onClick={e => { e.stopPropagation(); setField(h.day_of_week, 'is_open', !h.is_open) }}
                className={`relative w-10 h-6 rounded-full cursor-pointer transition-colors shrink-0 ${h.is_open ? 'bg-mb-yellow' : 'bg-mb-bg4'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${h.is_open ? 'left-[18px] bg-[#111]' : 'left-0.5 bg-white/40'}`} />
              </div>
              <span className={`font-bold text-[15px] flex-1 ${h.is_open ? 'text-white' : 'text-mb-dim'}`}>{DAYS[h.day_of_week]}</span>
              {h.is_open
                ? <span className="text-mb-gray text-[13px]">{h.open_time} – {h.close_time}</span>
                : <span className="text-mb-dim text-[12px]">Fechado</span>
              }
            </div>
            {isExpanded && h.is_open && (
              <div className="bg-mb-bg2 rounded-b-2xl border border-t-0 border-white/7 px-4 py-3.5 space-y-3.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-mb-gray text-[13px] w-14">Abre</span>
                  <TimeSelect value={h.open_time} onChange={v => setField(h.day_of_week, 'open_time', v)} />
                  <span className="text-mb-dim text-[13px]">às</span>
                  <TimeSelect value={h.close_time} onChange={v => setField(h.day_of_week, 'close_time', v)} />
                  <span className="text-mb-gray text-[13px]">fecha</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="text-white font-semibold text-[15px]">Intervalo</p>
                    <p className="text-mb-gray text-[12px]">Almoço ou pausa</p>
                  </div>
                  <div
                    onClick={() => setField(h.day_of_week, 'break_start', h.break_start ? null : '13:00')}
                    className={`relative w-10 h-6 rounded-full cursor-pointer transition-colors ${h.break_start ? 'bg-mb-yellow' : 'bg-mb-bg4'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full transition-all ${h.break_start ? 'left-[18px] bg-[#111]' : 'left-0.5 bg-white/40'}`} />
                  </div>
                </div>
                {h.break_start && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-mb-gray text-[13px] w-14">Das</span>
                    <TimeSelect value={h.break_start} onChange={v => setField(h.day_of_week, 'break_start', v)} />
                    <span className="text-mb-dim text-[13px]">às</span>
                    <TimeSelect value={h.break_end ?? '14:00'} onChange={v => setField(h.day_of_week, 'break_end', v)} />
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}

      <button
        onClick={handleSave}
        disabled={isPending}
        className="w-full h-12 bg-mb-yellow rounded-2xl text-[#111] font-bold text-[15px] cursor-pointer border-none disabled:opacity-60 mt-2"
      >
        {saved ? 'Salvo ✓' : isPending ? 'Salvando…' : 'Salvar horários'}
      </button>
    </div>
  )
}

// ---- Tab: Serviços ----
function TabServicos({ services }: { services: Service[] }) {
  const [list, setList] = useState<Service[]>(services)
  const [editingId, setEditingId] = useState<string | 'new' | null>(null)
  const [editVals, setEditVals] = useState({ name: '', category: '', price: '', duration_min: '' })
  const [isPending, startTransition] = useTransition()

  const byCategory = list.reduce<Record<string, Service[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = []
    acc[s.category]!.push(s)
    return acc
  }, {})

  function startEdit(s: Service) {
    setEditingId(s.id)
    setEditVals({ name: s.name, category: s.category, price: String(s.price), duration_min: String(s.duration_min) })
  }

  function startNew() {
    setEditingId('new')
    setEditVals({ name: '', category: '', price: '', duration_min: '30' })
  }

  function handleSave() {
    startTransition(async () => {
      const payload = {
        name: editVals.name,
        category: editVals.category,
        price: parseFloat(editVals.price) || 0,
        duration_min: parseInt(editVals.duration_min) || 30,
        active: true,
        ...(editingId !== 'new' ? { id: editingId! } : {}),
      }
      const result = await upsertService(payload)
      if (!result.error) {
        // Reload list optimistically
        if (editingId === 'new') {
          setList(prev => [...prev, { ...payload, id: Date.now().toString(), barbershop_id: '', created_at: '' }])
        } else {
          setList(prev => prev.map(s => s.id === editingId ? { ...s, ...payload } : s))
        }
        setEditingId(null)
      }
    })
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteService(id)
      setList(prev => prev.filter(s => s.id !== id))
    })
  }

  function toggleActive(s: Service) {
    startTransition(async () => {
      await upsertService({ ...s, active: !s.active })
      setList(prev => prev.map(x => x.id === s.id ? { ...x, active: !x.active } : x))
    })
  }

  const EditForm = () => (
    <div className="bg-mb-bg2 rounded-[18px] border border-mb-yellow/25 p-4 space-y-2.5 mb-4">
      <p className="text-white font-bold text-[14px] mb-1">{editingId === 'new' ? 'Novo serviço' : 'Editar serviço'}</p>
      <input value={editVals.name} onChange={e => setEditVals(v => ({ ...v, name: e.target.value }))}
        placeholder="Nome do serviço"
        className="w-full bg-mb-bg3 border border-white/7 rounded-xl px-3 py-2 text-white text-[14px] outline-none" />
      <input value={editVals.category} onChange={e => setEditVals(v => ({ ...v, category: e.target.value }))}
        placeholder="Categoria (ex: Corte, Barba…)"
        className="w-full bg-mb-bg3 border border-white/7 rounded-xl px-3 py-2 text-white text-[14px] outline-none" />
      <div className="flex gap-2.5">
        <input value={editVals.price} onChange={e => setEditVals(v => ({ ...v, price: e.target.value }))}
          placeholder="Preço (R$)" inputMode="decimal"
          className="flex-1 bg-mb-bg3 border border-white/7 rounded-xl px-3 py-2 text-white text-[14px] outline-none" />
        <input value={editVals.duration_min} onChange={e => setEditVals(v => ({ ...v, duration_min: e.target.value }))}
          placeholder="Duração (min)" inputMode="numeric"
          className="flex-1 bg-mb-bg3 border border-white/7 rounded-xl px-3 py-2 text-white text-[14px] outline-none" />
      </div>
      <div className="flex gap-2">
        <button onClick={handleSave} disabled={isPending || !editVals.name || !editVals.category}
          className="flex-1 h-9 bg-mb-yellow rounded-xl text-[#111] font-bold text-[13px] cursor-pointer border-none disabled:opacity-50">
          {isPending ? '…' : 'Salvar'}
        </button>
        <button onClick={() => setEditingId(null)}
          className="flex-1 h-9 bg-mb-bg3 rounded-xl text-mb-gray text-[13px] cursor-pointer border-none">
          Cancelar
        </button>
      </div>
    </div>
  )

  return (
    <div>
      {editingId !== null && <EditForm />}

      {Object.entries(byCategory).map(([cat, items]) => (
        <div key={cat} className="mb-5">
          <p className="text-white font-bold text-[14px] mb-2.5">{cat}</p>
          <div className="bg-mb-bg2 rounded-[18px] border border-white/7 overflow-hidden">
            {items.map((svc, i) => (
              <div key={svc.id} className={`flex items-center gap-3 px-4 py-3.5 ${i < items.length - 1 ? 'border-b border-white/7' : ''} ${svc.active ? '' : 'opacity-50'}`}>
                <div onClick={() => toggleActive(svc)}
                  className={`w-5 h-5 rounded-full shrink-0 cursor-pointer border-[1.5px] transition-colors ${svc.active ? 'bg-mb-green border-mb-green' : 'bg-mb-bg4 border-white/15'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-[14px] truncate">{svc.name}</p>
                  <p className="text-mb-gray text-[11px]">{svc.duration_min} min</p>
                </div>
                <span className="text-mb-yellow font-bold text-[14px]">{formatCurrency(svc.price)}</span>
                <button onClick={() => startEdit(svc)}
                  className="w-8 h-8 bg-mb-bg3 rounded-xl flex items-center justify-center cursor-pointer border-none">
                  <Pencil className="w-3.5 h-3.5 text-mb-gray" />
                </button>
                <button onClick={() => handleDelete(svc.id)}
                  className="w-8 h-8 bg-mb-red/12 rounded-xl flex items-center justify-center cursor-pointer border-none">
                  <Trash2 className="w-3.5 h-3.5 text-mb-red" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {!list.length && (
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-6 text-center mb-4">
          <p className="text-mb-gray text-sm">Nenhum serviço cadastrado</p>
        </div>
      )}

      <button onClick={startNew}
        className="w-full h-12 bg-mb-bg2 border border-white/7 rounded-2xl text-white font-semibold text-[14px] cursor-pointer flex items-center justify-center gap-2">
        <Plus className="w-4 h-4" /> Adicionar serviço
      </button>
    </div>
  )
}

// ---- Tab: Equipe ----
function TabEquipe({ barbers }: { barbers: Pick<Barber, 'id' | 'name' | 'phone' | 'email' | 'role' | 'invite_status'>[] }) {
  const INVITE_COLORS: Record<string, string> = {
    pending: 'text-mb-yellow bg-mb-yellow/15',
    accepted: 'text-mb-green bg-mb-green/12',
  }
  const INVITE_LABELS: Record<string, string> = {
    pending: 'Convite pendente',
    accepted: 'Ativo',
  }

  return (
    <div className="space-y-2.5">
      {!barbers.length && (
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-8 text-center">
          <p className="text-4xl mb-3">✂️</p>
          <p className="text-mb-gray text-sm">Nenhum barbeiro cadastrado</p>
        </div>
      )}
      {barbers.map(b => {
        const initials = b.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
        return (
          <div key={b.id} className="bg-mb-bg2 rounded-[18px] border border-white/7 px-4 py-3.5 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-mb-bg3 flex items-center justify-center shrink-0">
              <span className="text-mb-yellow font-bold text-sm">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-[14px] truncate">{b.name}</p>
              <p className="text-mb-gray text-[12px] mt-0.5">{b.email ?? b.phone ?? '—'}</p>
            </div>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-[7px] ${INVITE_COLORS[b.invite_status] ?? ''}`}>
              {INVITE_LABELS[b.invite_status] ?? b.invite_status}
            </span>
          </div>
        )
      })}
      <p className="text-mb-dim text-[12px] text-center pt-2">
        Para adicionar barbeiros, edite no onboarding ou use a API.
      </p>
    </div>
  )
}

// ---- Root component ----
interface Props {
  shop: Shop
  workingHours: WorkingHours[]
  services: Service[]
  barbers: Pick<Barber, 'id' | 'name' | 'phone' | 'email' | 'role' | 'invite_status'>[]
}

export function ConfiguracoesView({ shop, workingHours, services, barbers }: Props) {
  const [tab, setTab] = useState<Tab>('Barbearia')

  return (
    <div className="pt-14 px-5">
      <div className="pt-5 pb-5">
        <p className="text-mb-gray text-sm mb-1">{shop.name}</p>
        <h1 className="text-white font-bold text-2xl">Configurações</h1>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-mb-bg2 rounded-2xl p-1 mb-5 border border-white/7">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 h-9 rounded-xl text-[13px] font-semibold cursor-pointer border-none transition-colors
              ${tab === t ? 'bg-mb-yellow text-[#111]' : 'bg-transparent text-mb-gray'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Barbearia' && <TabBarbearia shop={shop} />}
      {tab === 'Horários'  && <TabHorarios workingHours={workingHours} />}
      {tab === 'Serviços'  && <TabServicos services={services} />}
      {tab === 'Equipe'    && <TabEquipe barbers={barbers} />}
    </div>
  )
}
