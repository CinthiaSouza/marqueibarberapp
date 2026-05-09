'use client'

import { useState } from 'react'
import { formatPhone } from '@/lib/utils'
import type { BarbershopClient } from '@/lib/types/database.types'

const SOURCE_LABELS: Record<string, string> = {
  import: 'Importado',
  manual: 'Manual',
  booking: 'Agendamento',
}
const SOURCE_COLORS: Record<string, string> = {
  import: 'text-mb-gray bg-white/6',
  manual: 'text-mb-yellow bg-mb-yellow/15',
  booking: 'text-mb-green bg-mb-green/12',
}

interface Props {
  clients: BarbershopClient[]
  countMap: Record<string, number>
}

export function ClientesView({ clients, countMap }: Props) {
  const [query, setQuery] = useState('')

  const filtered = query.trim()
    ? clients.filter(c =>
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.phone.includes(query)
      )
    : clients

  return (
    <div className="pt-14 px-5">
      <div className="pt-5 pb-5">
        <p className="text-mb-gray text-sm mb-1">{clients.length} clientes cadastrados</p>
        <h1 className="text-white font-bold text-2xl">Clientes</h1>
      </div>

      {/* Busca */}
      <div className="relative mb-4">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-mb-gray" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
        </svg>
        <input
          type="text"
          placeholder="Buscar por nome ou telefone…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="w-full bg-mb-bg2 border border-white/7 rounded-2xl pl-10 pr-4 h-11 text-white text-[14px] placeholder:text-mb-dim outline-none focus:border-mb-yellow/40 transition-colors"
        />
      </div>

      {!filtered.length && (
        <div className="bg-mb-bg2 rounded-[18px] border border-white/7 p-8 text-center mt-2">
          <p className="text-4xl mb-3">👤</p>
          <p className="text-mb-gray text-sm">
            {query ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado ainda'}
          </p>
        </div>
      )}

      <div className="space-y-2.5">
        {filtered.map(client => {
          const visits = countMap[client.id] ?? 0
          const initials = client.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
          return (
            <div key={client.id} className="bg-mb-bg2 rounded-[18px] border border-white/7 px-4 py-3.5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-mb-bg3 flex items-center justify-center shrink-0">
                <span className="text-mb-yellow font-bold text-sm">{initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-[14px] truncate">{client.name}</p>
                <p className="text-mb-gray text-[12px] mt-0.5">{formatPhone(client.phone)}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-[7px] ${SOURCE_COLORS[client.source] ?? ''}`}>
                  {SOURCE_LABELS[client.source] ?? client.source}
                </span>
                <span className="text-mb-dim text-[11px]">
                  {visits === 0 ? 'Sem visitas' : `${visits} ${visits === 1 ? 'visita' : 'visitas'}`}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
