import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Marquei Barber',
  description: 'Agende seu corte em 3 passos. Barbearias verificadas, barbeiros avaliados.',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  )
}
