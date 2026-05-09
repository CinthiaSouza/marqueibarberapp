export default function ClienteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-mb-bg">
      {children}
    </div>
  )
}
