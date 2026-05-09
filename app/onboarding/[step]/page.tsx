import { notFound } from 'next/navigation'
import { Phase1Conta } from '@/components/onboarding/Phase1Conta'
import { Phase2Identidade } from '@/components/onboarding/Phase2Identidade'
import { Phase3Funcionamento } from '@/components/onboarding/Phase3Funcionamento'
import { Phase4Servicos } from '@/components/onboarding/Phase4Servicos'
import { Phase5Equipe } from '@/components/onboarding/Phase5Equipe'
import { Phase6Clube } from '@/components/onboarding/Phase6Clube'
import { Phase7Clientes } from '@/components/onboarding/Phase7Clientes'
import { Phase8Finalizacao } from '@/components/onboarding/Phase8Finalizacao'

const PHASES: Record<string, React.ComponentType<{ step: string }>> = {
  '1-conta':          Phase1Conta,
  '2-identidade':     Phase2Identidade,
  '3-funcionamento':  Phase3Funcionamento,
  '4-servicos':       Phase4Servicos,
  '5-equipe':         Phase5Equipe,
  '6-clube':          Phase6Clube,
  '7-clientes':       Phase7Clientes,
  '8-finalizacao':    Phase8Finalizacao,
}

interface Props {
  params: Promise<{ step: string }>
}

export default async function OnboardingStepPage({ params }: Props) {
  const { step } = await params
  const Phase = PHASES[step]
  if (!Phase) notFound()
  return <Phase step={step} />
}
