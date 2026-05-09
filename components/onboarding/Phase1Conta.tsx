'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, Input, OrDivider } from '@/components/ui'
import { PhaseShell } from './PhaseShell'

export function Phase1Conta({ step }: { step: string }) {
  const router = useRouter()
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const passwordOk = password.length >= 6
  const matchOk = password === password2
  const allOk = emailOk && passwordOk && matchOk && password2.length > 0

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (!allOk) return
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { role: 'owner' } },
    })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/onboarding/2-identidade')
  }

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/onboarding/2-identidade` },
    })
  }

  return (
    <PhaseShell
      step={step}
      footer={
        <Button disabled={!allOk} loading={loading} onClick={handleSignup}>
          Criar conta
        </Button>
      }
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">🔑</div>
        <h2 className="text-white font-bold text-2xl mb-2">Criar sua conta</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Acesso rápido via Google ou e-mail e senha.</p>
      </div>

      <Button variant="outline" onClick={handleGoogle} className="mb-3 gap-3">
        <GoogleIcon /> Continuar com Google
      </Button>

      <OrDivider />

      <form onSubmit={handleSignup} className="space-y-3.5 mt-4">
        <Input label="E-mail" type="email" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)}
          error={email.length > 4 && !emailOk ? 'Formato inválido' : undefined} />
        <Input label="Senha" type="password" placeholder="Mínimo 6 caracteres" value={password} onChange={e => setPassword(e.target.value)} hint="Use letras, números e símbolos" />
        <Input label="Confirmar senha" type="password" placeholder="Repita a senha" value={password2} onChange={e => setPassword2(e.target.value)}
          error={password2.length > 0 && !matchOk ? 'As senhas não coincidem' : undefined} />
        {error && <p className="text-mb-red text-sm">{error}</p>}
      </form>

      <p className="text-center text-mb-dim text-sm mt-6">
        Já tem conta?{' '}
        <Link href="/auth/login" className="text-mb-yellow font-semibold hover:underline">Entrar</Link>
      </p>
    </PhaseShell>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}
