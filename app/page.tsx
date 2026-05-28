'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { googleCalendarUrl, generateICS } from './lib/calendar'

type Status = 'yes' | 'no' | null

export default function RSVPPage() {
  const [name, setName]           = useState('')
  const [status, setStatus]       = useState<Status>(null)
  const [loading, setLoading]     = useState(false)
  const [done, setDone]           = useState(false)
  const [count, setCount]         = useState<number | null>(null)
  const [attendees, setAttendees] = useState<string[]>([])

  const canSubmit = name.trim().length > 1 && status !== null && !loading

  // Fetch confirmed count on mount
  useEffect(() => {
    fetch('/api/guests')
      .then((r) => r.json())
      .then((data) => {
        setCount(data.count ?? 0)
        setAttendees(data.names ?? [])
      })
      .catch(() => {})
  }, [])

  async function handleSubmit() {
    if (!canSubmit) return
    setLoading(true)
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), status }),
      })
      if (res.ok) {
        // Refresh the list after submitting so their name appears
        const updated = await fetch('/api/guests').then((r) => r.json())
        setCount(updated.count ?? 0)
        setAttendees(updated.names ?? [])
        setDone(true)
      }
    } catch {
      alert('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  function downloadICS() {
    const ics  = generateICS()
    const blob = new Blob([ics], { type: 'text/calendar' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = 'ouverture-clinique-orl.ics'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-cream">

      {/* ── Header ── */}
      <header className="bg-navy py-6 text-center">
        <Image
          src="/logo.png"
          alt="Clinique ORL de Montréal"
          width={200}
          height={90}
          className="inline-block"
          style={{ mixBlendMode: 'screen' }}
          priority
        />
      </header>

      {/* ── Hero ── */}
      <section className="bg-cream text-center px-4 py-10">
        <span className="block text-2xl tracking-widest mb-2" style={{ color: '#C4952A' }}>✦ ✦ ✦</span>
        <h1 className="font-serif text-4xl md:text-5xl font-normal text-navy leading-tight mb-4">
          Débutez l&rsquo;été du bon pied!
        </h1>
        <div className="flex items-center justify-center gap-3 my-3">
          <div className="h-px w-16 bg-gold" />
          <span className="font-serif italic text-sm md:text-base text-gold">
            Grand Opening &nbsp;·&nbsp; Ouverture officielle
          </span>
          <div className="h-px w-16 bg-gold" />
        </div>
        <p className="italic text-gray-500 text-sm mt-2">
          Le dernier rassemblement avant les vacances d&rsquo;été — entre collègues et amis.
        </p>
      </section>

      {/* ── Info Strip ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-stone-200 bg-white">
        {[
          {
            label: 'Date & Heure',
            content: (
              <>
                <strong>Jeudi 11 juin 2026</strong>
                <br />18h00 – 21h00
              </>
            ),
          },
          {
            label: 'Lieu',
            content: (
              <>
                Clinique ORL de Montréal
                <br />1100 av. Beaumont, bur. 303
                <br />Mont-Royal, QC H3P 3H5
                <br /><span className="text-gold text-xs">Stationnement gratuit</span>
              </>
            ),
          },
          {
            label: 'Code vestimentaire',
            content: (
              <>
                Business casual
                <br /><span className="text-gray-400 text-xs">Places limitées · Invitation personnelle</span>
              </>
            ),
          },
        ].map((col, i) => (
          <div
            key={i}
            className="px-6 py-5 text-center text-sm text-navy leading-6"
            style={{ borderRight: i < 2 ? '1px solid #e7e0d5' : undefined }}
          >
            <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-2">
              {col.label}
            </p>
            {col.content}
          </div>
        ))}
      </div>

      {/* ── Programme ── */}
      <section className="bg-cream py-5 px-4 text-center border-b border-stone-200">
        <p className="text-xs font-semibold tracking-widest uppercase text-gold mb-3">Au programme</p>
        <div className="flex flex-wrap justify-center gap-2">
          {[
            'Visite des nouveaux locaux',
            'Nouvelle salle de procédures',
            'Présentation des services',
            'Bouchées · Élie à Table',
            'Bar ouvert 🍸',
            'Ambiance musicale 🎵',
          ].map((item) => (
            <span
              key={item}
              className="text-xs px-3 py-1 rounded-full bg-white text-gray-600"
              style={{ border: '1px solid #ddd5c0' }}
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* ── RSVP Form / Result ── */}
      <section className="max-w-lg mx-auto px-4 py-10">
        {!done ? (
          <>
            <h2 className="font-serif text-xl font-normal text-navy text-center mb-1">
              Confirmer votre présence
            </h2>
            <p className="text-xs text-gray-400 text-center mb-2">
              Confirmation requise avant le 5 juin 2026
            </p>

            {/* Social proof count */}
            {count !== null && (
              <p className="text-center text-sm mb-6" style={{ color: '#C4952A' }}>
                👥 {count} professionnel{count !== 1 ? 's' : ''} ont déjà confirmé leur présence
              </p>
            )}

            {/* Name */}
            <label className="block text-xs font-semibold tracking-widest uppercase text-gray-400 mb-2">
              Votre nom complet
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Prénom Nom"
              className="w-full px-4 py-3 rounded-lg text-navy text-sm mb-5 outline-none"
              style={{ border: '1px solid #ddd', background: '#fff' }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />

            {/* Yes / No */}
            <label className="block text-xs font-semibold tracking-widest uppercase text-gray-400 mb-2">
              Serez-vous présent(e)?
            </label>
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                onClick={() => setStatus('yes')}
                className={`btn-attend${status === 'yes' ? ' active-yes' : ''}`}
              >
                ✓&nbsp; Je serai présent(e)
              </button>
              <button
                onClick={() => setStatus('no')}
                className={`btn-attend${status === 'no' ? ' active-no' : ''}`}
              >
                ✕&nbsp; Je ne pourrai pas y être
              </button>
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="w-full py-3 rounded-lg text-white text-sm font-medium tracking-wide transition-opacity"
              style={{
                background: '#0D1A30',
                opacity: canSubmit ? 1 : 0.3,
                cursor: canSubmit ? 'pointer' : 'default',
              }}
            >
              {loading ? 'Envoi en cours…' : 'Envoyer ma réponse'}
            </button>
          </>
        ) : status === 'yes' ? (
          <>
            {/* ── Attending result ── */}
            <div
              className="rounded-xl p-6 text-center mb-6"
              style={{ background: '#E1F5EE', border: '1.5px solid #C4952A' }}
            >
              <div className="text-5xl mb-3">🥂</div>
              <h2 className="font-serif text-xl text-navy font-normal mb-2">À très bientôt!</h2>
              <p className="text-sm text-gray-600 mb-5">
                Votre présence est confirmée. Ajoutez l&rsquo;événement à votre agenda pour ne pas l&rsquo;oublier.
              </p>

              <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: '#085041' }}>
                Ajouter à mon calendrier
              </p>
              <div className="flex flex-col gap-2">
                <a
                  href={googleCalendarUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white text-navy text-sm hover:bg-gray-50 transition-colors"
                  style={{ border: '1px solid #ddd' }}
                >
                  <span>📅</span> Google Calendar
                </a>
                <button
                  onClick={downloadICS}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white text-navy text-sm hover:bg-gray-50 transition-colors"
                  style={{ border: '1px solid #ddd' }}
                >
                  <span>🍎</span> Apple Calendar
                </button>
                <button
                  onClick={downloadICS}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white text-navy text-sm hover:bg-gray-50 transition-colors"
                  style={{ border: '1px solid #ddd' }}
                >
                  <span>📧</span> Outlook / Autre
                </button>
              </div>
            </div>

            {/* ── Attendee list reveal ── */}
            {attendees.length > 0 && (
              <div
                className="rounded-xl p-6"
                style={{ background: '#fff', border: '1px solid #e0d8c8' }}
              >
                <p className="font-serif text-base text-navy font-normal text-center mb-1">
                  Vous êtes en bonne compagnie
                </p>
                <p className="text-xs text-gray-400 text-center mb-4">
                  {attendees.length} professionnel{attendees.length !== 1 ? 's' : ''} confirmé{attendees.length !== 1 ? 's' : ''}
                </p>
                <div className="flex flex-col gap-1">
                  {attendees.map((n) => (
                    <div
                      key={n}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg"
                      style={{ background: '#FAF7F0' }}
                    >
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                        style={{ background: '#0D1A30', color: '#C4952A' }}
                      >
                        {n
                          .replace(/^Dr\.?\s*/i, '')
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((w: string) => w[0]?.toUpperCase())
                          .join('')}
                      </span>
                      <span className="text-sm text-navy">{n}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* ── Not attending result ── */
          <div
            className="rounded-xl p-6 text-center"
            style={{ background: '#FDF3E3', border: '1px solid #e0d8c8' }}
          >
            <div className="text-5xl mb-3">😔</div>
            <h2 className="font-serif text-xl text-navy font-normal mb-2">On vous regrettera!</h2>
            <p className="text-sm text-gray-500">
              Merci pour votre réponse. Nous espérons vous voir lors d&rsquo;un prochain événement.
            </p>
          </div>
        )}
      </section>

      {/* ── Footer ── */}
      <footer className="bg-navy text-center py-6 px-4" style={{ color: '#8A9BB5' }}>
        <p className="text-xs mb-1" style={{ color: '#C4952A', fontWeight: 600 }}>Présenté par</p>
        <p className="text-sm mb-1">
          Dr. Badr Ibrahim &nbsp;·&nbsp; Dr. Joe Saliba &nbsp;·&nbsp; Dr. Ilyes Bérania
        </p>
        <p className="text-xs">
          <a href="mailto:info@cliniqueorl.com" style={{ color: '#8A9BB5' }}>
            info@cliniqueorl.com
          </a>
          &nbsp;·&nbsp; (514) 375-6018
        </p>
      </footer>
    </div>
  )
}
