'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, Calendar, Users, DollarSign, Settings } from 'lucide-react'

const TABS = [
  { href: '/dashboard',      label: 'Dashboard',  Icon: LayoutGrid },
  { href: '/agenda',         label: 'Agenda',      Icon: Calendar },
  { href: '/clientes',       label: 'Clientes',    Icon: Users },
  { href: '/faturamento',    label: 'Faturamento', Icon: DollarSign },
  { href: '/configuracoes',  label: 'Config.',     Icon: Settings },
]

export function AdminNav() {
  const pathname = usePathname()

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 bg-[rgba(12,12,12,0.96)] backdrop-blur-2xl border-t border-white/7 flex items-start pt-2.5 z-50">
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(href + '/')
        return (
          <Link key={href} href={href} className="flex-1 flex flex-col items-center gap-0.5 no-underline">
            <Icon
              className={`w-[22px] h-[22px] transition-colors ${active ? 'text-mb-yellow' : 'text-mb-gray'}`}
              strokeWidth={2}
            />
            <span className={`text-[10px] leading-none transition-colors ${active ? 'text-mb-yellow font-semibold' : 'text-mb-gray'}`}>
              {label}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
