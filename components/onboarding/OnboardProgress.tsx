const STEP_LABELS: Record<string, string> = {
  '1-conta':        'Entrada',
  '2-identidade':   'Identidade',
  '3-funcionamento':'Funcionamento',
  '4-servicos':     'Serviços',
  '5-equipe':       'Equipe',
  '6-clube':        'Clube',
  '7-clientes':     'Clientes',
  '8-finalizacao':  'Finalização',
}

const STEP_NUMS: Record<string, number> = {
  '1-conta': 1, '2-identidade': 2, '3-funcionamento': 3, '4-servicos': 4,
  '5-equipe': 5, '6-clube': 6, '7-clientes': 7, '8-finalizacao': 8,
}

interface Props { step: string }

export function OnboardProgress({ step }: Props) {
  const num = STEP_NUMS[step] ?? 1
  const label = STEP_LABELS[step] ?? ''
  const total = 8

  return (
    <div className="flex-1 px-1">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold text-mb-yellow">
          {String(num).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <span className="text-xs text-mb-gray">{label}</span>
      </div>
      <div className="h-[3px] bg-mb-bg3 rounded-full">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${(num / total) * 100}%`,
            background: 'linear-gradient(90deg, #CF9B63, #F5C028)',
          }}
        />
      </div>
    </div>
  )
}
