'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, Input, OrDivider } from '@/components/ui'

export default function CadastroPage() {
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const passwordOk = password.length >= 6
  const matchOk = password === password2
  const allOk = name.trim().length >= 2 && emailOk && passwordOk && matchOk && password2.length > 0

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (!allOk) return
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, role: 'owner' } },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/onboarding/1-conta')
  }

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/onboarding/1-conta`,
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    })
  }

  return (
    <div className="min-h-screen bg-mb-bg flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-mb-yellow font-bold text-2xl tracking-tight mb-1">
            Marquei Barber
          </div>
          <p className="text-mb-gray text-sm">Cadastre sua barbearia</p>
        </div>

        <div className="bg-mb-bg2 rounded-[20px] border border-white/7 p-6">
          <h1 className="text-white font-bold text-xl mb-6">Criar conta</h1>

          <Button variant="outline" onClick={handleGoogle} className="mb-3 gap-3">
            <GoogleIcon />
            Continuar com Google
          </Button>

          <OrDivider />

          <form onSubmit={handleSignup} className="flex flex-col gap-4 mt-4">
            <Input
              label="Seu nome"
              placeholder="Ex: Carlos Silva"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              error={email.length > 4 && !emailOk ? 'Formato inválido' : undefined}
              required
            />
            <Input
              label="Senha"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={e => setPassword(e.target.value)}
              hint="Use letras, números e símbolos"
            />
            <Input
              label="Confirmar senha"
              type="password"
              placeholder="Repita a senha"
              value={password2}
              onChange={e => setPassword2(e.target.value)}
              error={password2.length > 0 && !matchOk ? 'As senhas não coincidem' : undefined}
            />

            {error && <p className="text-mb-red text-sm">{error}</p>}

            <Button type="submit" disabled={!allOk} loading={loading} className="mt-2">
              Criar conta
            </Button>
          </form>
        </div>

        <p className="text-center text-mb-gray text-sm mt-6">
          Já tem conta?{' '}
          <Link href="/auth/login" className="text-mb-yellow font-semibold hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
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
