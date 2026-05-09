import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface OnboardingData {
  // Fase 1 — conta
  email?: string
  // Fase 2 — identidade
  salonName?: string
  colorPalette?: string
  logoUrl?: string
  coverUrl?: string
  city?: string
  // Fase 3 — funcionamento
  workingHours?: WorkingHourEntry[]
  // Fase 4 — serviços
  services?: ServiceEntry[]
  // Fase 5 — equipe
  barbers?: BarberEntry[]
  // Fase 6 — clube
  plans?: PlanEntry[]
  creditPolicy?: 'expire' | 'accumulate'
  // Fase 7 — clientes
  importedClients?: ClientEntry[]
  // Fase 8 — fiscal
  cnpj?: string
  razaoSocial?: string
  cep?: string
  address?: Record<string, string>
  phone?: string
}

export interface WorkingHourEntry {
  day_of_week: number
  open_time: string
  close_time: string
  break_start?: string
  break_end?: string
  is_open: boolean
}

export interface ServiceEntry {
  id?: string
  name: string
  category: string
  price: number
  duration_min: number
  active: boolean
}

export interface BarberEntry {
  id?: string
  name: string
  phone: string
  email?: string
  role: 'barber' | 'admin'
  services: string[]
}

export interface PlanEntry {
  id?: string
  name: string
  description?: string
  price: number
  frequency_per_month: number
  services: string[]
  credit_policy: 'expire' | 'accumulate'
  active: boolean
}

export interface ClientEntry {
  name: string
  phone: string
  birthday?: string
}

interface OnboardingStore {
  data: OnboardingData
  update: (d: Partial<OnboardingData>) => void
  reset: () => void
}

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set) => ({
      data: {},
      update: (d) => set((s) => ({ data: { ...s.data, ...d } })),
      reset: () => set({ data: {} }),
    }),
    { name: 'mb-onboarding' }
  )
)
