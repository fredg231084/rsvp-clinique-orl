import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/app/lib/supabase'
import { normalizeName, findBestMatch } from '@/app/lib/fuzzy'

export async function POST(req: NextRequest) {
  try {
    const { name, status } = await req.json()

    if (!name || !['yes', 'no'].includes(status)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    // 1. Normalize whatever they typed → "Dr. First Last"
    const displayName = normalizeName(name)

    // 2. Try exact match first (fast path)
    const { data: exact } = await supabaseAdmin
      .from('guests')
      .select('id, name')
      .ilike('name', displayName)
      .maybeSingle()

    if (exact) {
      await supabaseAdmin
        .from('guests')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', exact.id)

      return NextResponse.json({ success: true, matched: exact.name, isNewGuest: false })
    }

    // 3. No exact match — fetch all guests and fuzzy match
    const { data: allGuests } = await supabaseAdmin
      .from('guests')
      .select('id, name')

    const fuzzyMatch = findBestMatch(displayName, allGuests ?? [])

    if (fuzzyMatch) {
      // Found a close match — update that existing guest
      await supabaseAdmin
        .from('guests')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', fuzzyMatch.id)

      return NextResponse.json({
        success: true,
        matched: fuzzyMatch.name,
        isNewGuest: false,
        wasFuzzy: true,
      })
    }

    // 4. Genuinely new person — insert them
    await supabaseAdmin
      .from('guests')
      .insert({ name: displayName, status, added_by_form: true })

    return NextResponse.json({
      success: true,
      matched: displayName,
      isNewGuest: true,
    })

  } catch (err) {
    console.error('[RSVP]', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
