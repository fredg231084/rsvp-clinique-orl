'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Guest } from '@/app/lib/supabase'

type Filter = 'all' | 'yes' | 'no' | 'pending' | 'new'

const STATUS_LABEL: Record<string, string> = {
  yes:     'Présent(e)',
  no:      'Absent(e)',
  pending: 'En attente',
}

const STATUS_COLOR: Record<string, string> = {
  yes:     '#085041',
  no:      '#7A5210',
  pending: '#555',
}

const STATUS_BG: Record<string, string> = {
  yes:     '#E1F5EE',
  no:      '#FDF3E3',
  pending: '#F3F3F3',
}

export default function AdminPage() {
  const [guests, setGuests]   = useState<Guest[]>([])
  const [filter, setFilter]   = useState<Filter>('all')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/admin/guests')
      .then((r) => {
        if (r.status === 401) { router.push('/admin/login'); return null }
        return r.json()
      })
      .then((data) => { if (data) setGuests(data) })
      .finally(() => setLoading(false))
  }, [router])

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' })
    router.push('/admin/login')
  }

  const yes     = guests.filter((g) => g.status === 'yes')
  const no      = guests.filter((g) => g.status === 'no')
  const pending = guests.filter((g) => g.status === 'pending')
  const newOnes = guests.filter((g) => g.added_by_form)

  const filtered =
    filter === 'all'     ? guests  :
    filter === 'yes'     ? yes     :
    filter === 'no'      ? no      :
    filter === 'pending' ? pending :
    newOnes

  const TABS: { key: Filter; label: string; count: number }[] = [
    { key: 'all',     label: 'Tous',          count: guests.length },
    { key: 'yes',     label: 'Confirmés',     count: yes.length    },
    { key: 'no',      label: 'Déclinés',      count: no.length     },
    { key: 'pending', label: 'En attente',    count: pending.length },
    { key: 'new',     label: 'Nouveaux',      count: newOnes.length },
  ]

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <header className="bg-navy px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-white font-serif text-lg font-normal">Admin — RSVP Ouverture</h1>
          <p className="text-xs" style={{ color: '#8A9BB5' }}>Clinique ORL de Montréal · 11 juin 2026</p>
        </div>
        <div className="flex gap-3">
          <a
            href="/api/admin/export"
            className="text-xs px-4 py-2 rounded-lg text-navy font-medium bg-white hover:bg-gray-100 transition-colors"
          >
            ⬇ Exporter CSV
          </a>
          <button
            onClick={handleLogout}
            className="text-xs px-4 py-2 rounded-lg font-medium transition-colors"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#8A9BB5' }}
          >
            Déconnexion
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total invités',  value: guests.length,  color: '#0D1A30' },
            { label: 'Confirmés',      value: yes.length,     color: '#085041' },
            { label: 'Déclinés',       value: no.length,      color: '#7A5210' },
            { label: 'Nouveaux ajoutés', value: newOnes.length, color: '#C4952A' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-4" style={{ border: '1px solid #e0d8c8' }}>
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{s.label}</p>
              <p className="text-3xl font-semibold" style={{ color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap mb-4">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className="text-xs px-4 py-2 rounded-full transition-all"
              style={{
                background: filter === tab.key ? '#0D1A30' : '#fff',
                color:      filter === tab.key ? '#fff'    : '#555',
                border:     '1px solid ' + (filter === tab.key ? '#0D1A30' : '#ddd'),
              }}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Table */}
        {loading ? (
          <p className="text-gray-400 text-sm text-center py-10">Chargement…</p>
        ) : (
          <div className="bg-white rounded-xl overflow-hidden" style={{ border: '1px solid #e0d8c8' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: '#FAF7F0', borderBottom: '1px solid #e0d8c8' }}>
                  {['Nom', 'Statut', 'Source', 'Date'].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold tracking-widest uppercase text-gray-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((g) => (
                  <tr
                    key={g.id}
                    style={{
                      borderBottom: '1px solid #f0ead8',
                      borderLeft: g.added_by_form ? '3px solid #C4952A' : '3px solid transparent',
                    }}
                  >
                    <td className="px-4 py-3 text-navy font-medium">{g.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-1 rounded-full"
                        style={{
                          background: STATUS_BG[g.status]  ?? '#f3f3f3',
                          color:      STATUS_COLOR[g.status] ?? '#555',
                        }}
                      >
                        {STATUS_LABEL[g.status] ?? g.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {g.added_by_form ? '🆕 Formulaire' : '📋 Pré-invité'}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {new Date(g.created_at).toLocaleDateString('fr-CA')}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-400 text-sm">
                      Aucun résultat.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
