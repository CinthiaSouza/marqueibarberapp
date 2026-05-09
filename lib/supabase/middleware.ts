import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/lib/types/database.types'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresh da sessão — IMPORTANTE: não remover este bloco
  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Rotas protegidas do admin
  const isAdminRoute = pathname.startsWith('/dashboard') ||
    pathname.startsWith('/agenda') ||
    pathname.startsWith('/clientes') ||
    pathname.startsWith('/faturamento') ||
    pathname.startsWith('/configuracoes')

  // Onboarding protegido
  const isOnboardingRoute = pathname.startsWith('/onboarding')

  // Conta do cliente protegida
  const isClientAccountRoute = pathname.startsWith('/conta')

  if (!user && (isAdminRoute || isOnboardingRoute || isClientAccountRoute)) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
