interface StepPillProps {
  step: number
  total: number
}

export function StepPill({ step, total }: StepPillProps) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className="h-1 rounded-sm transition-all duration-200"
          style={{
            width: i === step - 1 ? 20 : 6,
            background: i < step ? '#F5C028' : '#2E2E2E',
          }}
        />
      ))}
    </div>
  )
}
