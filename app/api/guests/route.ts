import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/app/lib/supabase'

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('guests')
    .select('name')
    .eq('status', 'yes')
    .order('name', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const names = (data ?? []).map((g) => g.name)

  return NextResponse.json({
    count: names.length,
    names,
  })
}
