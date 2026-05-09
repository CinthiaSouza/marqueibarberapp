'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Input } from '@/components/ui'
import { PhaseShell } from './PhaseShell'
import { saveOnboardingStep } from '@/lib/actions/onboarding'
import { useOnboardingStore } from '@/store/onboarding'
import { formatCNPJ, formatCEP } from '@/lib/utils'

export function Phase8Finalizacao({ step }: { step: string }) {
  const router = useRouter()
  const { data, update, reset } = useOnboardingStore()

  const [cnpj, setCnpj] = useState(data.cnpj ?? '')
  const [razao, setRazao] = useState(data.razaoSocial ?? '')
  const [cep, setCep] = useState('')
  const [logradouro, setLogradouro] = useState('')
  const [numero, setNumero] = useState('')
  const [bairro, setBairro] = useState('')
  const [phone, setPhone] = useState(data.phone ?? '')
  const [loading, setLoading] = useState(false)

  // Autofill CNPJ
  useEffect(() => {
    if (cnpj.replace(/\D/g, '').length === 14) {
      setRazao('ESTILO BARBER SHOP LTDA') // Na produção: consultar API CNPJ
    }
  }, [cnpj])

  // Autofill CEP
  useEffect(() => {
    const digits = cep.replace(/\D/g, '')
    if (digits.length === 8) {
      setLogradouro('Rua Augusta')
      setBairro('Consolação')
    }
  }, [cep])

  async function handleFinish() {
    setLoading(true)
    const address = logradouro ? { logradouro, numero, bairro, cep } : undefined
    update({ cnpj, razaoSocial: razao, phone, address })
    await saveOnboardingStep(8, { cnpj, razaoSocial: razao, phone, address })
    reset()
    router.push('/dashboard')
  }

  return (
    <PhaseShell
      step={step}
      prevStep="7-clientes"
      footer={
        <>
          <Button loading={loading} onClick={handleFinish}>Finalizar e abrir painel</Button>
          <button onClick={() => { reset(); router.push('/dashboard') }}
            className="text-mb-dim text-[14px] underline underline-offset-2 cursor-pointer bg-transparent border-none py-1">
            Pular dados fiscais por agora
          </button>
        </>
      }
    >
      <div className="mb-6">
        <div className="w-12 h-12 rounded-2xl bg-mb-yellow/12 border border-mb-yellow/20 flex items-center justify-center text-2xl mb-4">📄</div>
        <h2 className="text-white font-bold text-2xl mb-2">Dados fiscais e endereço</h2>
        <p className="text-mb-gray text-sm leading-relaxed">Último passo! O CNPJ não é obrigatório agora.</p>
      </div>

      <div className="space-y-4">
        <Input
          label="CNPJ"
          placeholder="00.000.000/0001-00"
          value={formatCNPJ(cnpj)}
          onChange={e => setCnpj(e.target.value)}
          hint={cnpj.replace(/\D/g, '').length === 14 ? undefined : 'Preenchimento automático da Razão Social'}
        />
        {razao && (
          <Input label="Razão Social" value={razao} onChange={e => setRazao(e.target.value)} placeholder="" />
        )}
        <Input
          label="CEP"
          placeholder="00000-000"
          value={formatCEP(cep)}
          onChange={e => setCep(e.target.value)}
          hint="Endereço preenchido automaticamente"
        />
        {logradouro && (
          <>
            <div className="flex gap-2.5">
              <Input label="Logradouro" value={logradouro} onChange={e => setLogradouro(e.target.value)} placeholder="" className="flex-[3]" />
              <Input label="Número" value={numero} onChange={e => setNumero(e.target.value)} placeholder="123" className="flex-1" />
            </div>
            <Input label="Bairro" value={bairro} onChange={e => setBairro(e.target.value)} placeholder="" />
          </>
        )}
        <Input
          label="Telefone da barbearia"
          placeholder="(11) 99999-9999"
          prefix="+55"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />
      </div>
    </PhaseShell>
  )
}
