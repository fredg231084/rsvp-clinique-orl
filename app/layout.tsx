import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'RSVP — Ouverture officielle | Clinique ORL de Montréal',
  description: 'Confirmez votre présence à l\'ouverture officielle de la Clinique ORL de Montréal, le 11 juin 2026.',
  openGraph: {
    title: 'Ouverture officielle — Clinique ORL de Montréal',
    description: 'Débutez l\'été du bon pied! Grand Opening / Ouverture officielle — 11 juin 2026.',
    siteName: 'Clinique ORL de Montréal',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
