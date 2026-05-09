import { create } from 'zustand'

export interface BookingState {
  barbershopId: string
  barbershopSlug: string
  barbershopName: string
  serviceId: string
  serviceName: string
  servicePrice: number
  serviceDuration: number
  barberId: string | null
  barberName: string
  selectedDate: string     // ISO date string "2026-04-25"
  selectedTime: string     // "10:00"
  userName: string
  userPhone: string
}

interface BookingStore {
  booking: Partial<BookingState>
  update: (data: Partial<BookingState>) => void
  reset: () => void
}

export const useBookingStore = create<BookingStore>((set) => ({
  booking: {},
  update: (data) => set((s) => ({ booking: { ...s.booking, ...data } })),
  reset: () => set({ booking: {} }),
}))
