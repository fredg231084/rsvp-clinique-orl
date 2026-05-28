'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    if (res.ok) {
      router.push('/admin')
    } else {
      setError('Mot de passe incorrect.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-xl p-8" style={{ border: '1px solid #e0d8c8' }}>
        <h1 className="font-serif text-2xl text-navy font-normal text-center mb-1">
          Admin
        </h1>
        <p className="text-xs text-gray-400 text-center mb-6">Clinique ORL de Montréal — RSVP</p>

        <form onSubmit={handleLogin}>
          <label className="block text-xs font-semibold tracking-widest uppercase text-gray-400 mb-2">
            Mot de passe
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy text-sm mb-4 outline-none"
            style={{ border: '1px solid #ddd' }}
            placeholder="••••••••"
            autoFocus
          />
          {error && <p className="text-red-500 text-xs mb-3">{error}</p>}
          <button
            type="submit"
            disabled={!password || loading}
            className="w-full py-3 rounded-lg text-white text-sm font-medium"
            style={{ background: '#0D1A30', opacity: !password || loading ? 0.4 : 1 }}
          >
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  )
}
