import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/app/lib/supabase'

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('guests')
    .select('*')
    .order('status')
    .order('name')

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const headers = ['Nom', 'Statut', 'Pré-invité', 'Ajouté via formulaire', 'Date']
  const rows = (data ?? []).map((g) => [
    `"${g.name}"`,
    g.status === 'yes' ? 'Présent(e)' : g.status === 'no' ? 'Absent(e)' : 'En attente',
    g.seeded ? 'Oui' : 'Non',
    g.added_by_form ? 'Oui' : 'Non',
    new Date(g.created_at).toLocaleDateString('fr-CA'),
  ])

  const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="rsvp-clinique-orl.csv"',
    },
  })
}
