export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          name: string
          phone: string | null
          avatar_url: string | null
          role: 'client' | 'owner' | 'barber'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
        Relationships: []
      }
      barbershops: {
        Row: {
          id: string
          slug: string
          name: string
          owner_id: string
          city: string | null
          color_palette: string
          logo_url: string | null
          cover_url: string | null
          cnpj: string | null
          razao_social: string | null
          address: Json | null
          phone: string | null
          onboarding_step: number
          onboarding_done_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['barbershops']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['barbershops']['Insert']>
        Relationships: []
      }
      barbers: {
        Row: {
          id: string
          barbershop_id: string
          user_id: string | null
          name: string
          phone: string | null
          email: string | null
          role: 'barber' | 'admin'
          services: string[]
          invite_token: string | null
          invite_status: 'pending' | 'accepted'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['barbers']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['barbers']['Insert']>
        Relationships: []
      }
      services: {
        Row: {
          id: string
          barbershop_id: string
          name: string
          category: string
          price: number
          duration_min: number
          active: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['services']['Insert']>
        Relationships: []
      }
      working_hours: {
        Row: {
          id: string
          barbershop_id: string
          barber_id: string | null
          day_of_week: number
          open_time: string
          close_time: string
          break_start: string | null
          break_end: string | null
          is_open: boolean
        }
        Insert: Omit<Database['public']['Tables']['working_hours']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['working_hours']['Insert']>
        Relationships: []
      }
      appointments: {
        Row: {
          id: string
          barbershop_id: string
          client_id: string
          barber_id: string | null
          service_id: string
          scheduled_at: string
          status: 'pending' | 'confirmed' | 'done' | 'cancelled'
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['appointments']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['appointments']['Insert']>
        Relationships: [
          { foreignKeyName: "appointments_barbershop_id_fkey"; columns: ["barbershop_id"]; isOneToOne: false; referencedRelation: "barbershops"; referencedColumns: ["id"] },
          { foreignKeyName: "appointments_client_id_fkey"; columns: ["client_id"]; isOneToOne: false; referencedRelation: "barbershop_clients"; referencedColumns: ["id"] },
          { foreignKeyName: "appointments_service_id_fkey"; columns: ["service_id"]; isOneToOne: false; referencedRelation: "services"; referencedColumns: ["id"] },
          { foreignKeyName: "appointments_barber_id_fkey"; columns: ["barber_id"]; isOneToOne: false; referencedRelation: "barbers"; referencedColumns: ["id"] },
        ]
      }
      barbershop_clients: {
        Row: {
          id: string
          barbershop_id: string
          user_id: string | null
          name: string
          phone: string
          birthday: string | null
          source: 'import' | 'manual' | 'booking'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['barbershop_clients']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['barbershop_clients']['Insert']>
        Relationships: []
      }
      subscription_plans: {
        Row: {
          id: string
          barbershop_id: string
          name: string
          description: string | null
          price: number
          frequency_per_month: number
          services: string[]
          credit_policy: 'expire' | 'accumulate'
          active: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['subscription_plans']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['subscription_plans']['Insert']>
        Relationships: []
      }
      subscriptions: {
        Row: {
          id: string
          client_id: string
          plan_id: string
          started_at: string
          status: 'active' | 'cancelled'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['subscriptions']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>
        Relationships: []
      }
      rewards: {
        Row: {
          id: string
          user_id: string
          points: number
          level: 'bronze' | 'prata' | 'ouro' | 'platina'
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['rewards']['Row'], 'id' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['rewards']['Insert']>
        Relationships: []
      }
      reward_events: {
        Row: {
          id: string
          user_id: string
          points_delta: number
          reason: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['reward_events']['Row'], 'id' | 'created_at'>
        Update: never
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helpers de conveniência
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type Barbershop = Tables<'barbershops'>
export type Profile = Tables<'profiles'>
export type Barber = Tables<'barbers'>
export type Service = Tables<'services'>
export type WorkingHours = Tables<'working_hours'>
export type Appointment = Tables<'appointments'>
export type BarbershopClient = Tables<'barbershop_clients'>
export type SubscriptionPlan = Tables<'subscription_plans'>
export type Rewards = Tables<'rewards'>
