/**
 * Name normalization + fuzzy matching
 *
 * Handles:
 * - Missing "Dr." prefix        → adds it
 * - All caps / all lower        → title cases
 * - Accents                     → stripped only for comparison, kept for display
 * - Hyphens vs spaces           → treated as equivalent
 * - "ORL" suffix                → ignored during comparison
 * - Initials like "JP", "JC"   → matched against Jean-Pierre, Jean Claude, etc.
 * - Levenshtein distance        → catches typos, missing letters, swapped chars
 */

// ─── Normalize for display ────────────────────────────────────────────────────

export function normalizeName(raw: string): string {
  let name = raw.trim().replace(/\s+/g, ' ')

  // Remove leading title variants (Dr, Dr., Dre, Dre., etc.)
  name = name.replace(/^(dr[e]?\.?\s+)/i, '').trim()

  // Title-case each word
  name = name
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')

  return `Dr. ${name}`
}

// ─── Strip for comparison ─────────────────────────────────────────────────────

function stripForComparison(name: string): string {
  return name
    .toLowerCase()
    .replace(/^dr[e]?\.?\s*/i, '')   // remove Dr. / Dre. prefix
    .replace(/\borl\b/gi, '')         // remove ORL suffix
    .replace(/[àâä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ùûü]/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/[-–—]/g, ' ')           // hyphens → spaces (jean-pierre → jean pierre)
    .replace(/\s+/g, ' ')
    .trim()
}

// ─── Levenshtein distance ─────────────────────────────────────────────────────

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  )
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }
  return dp[m][n]
}

function levenshteinSimilarity(a: string, b: string): number {
  if (a === b) return 1
  const dist = levenshtein(a, b)
  return 1 - dist / Math.max(a.length, b.length, 1)
}

// ─── Initials matching ────────────────────────────────────────────────────────
//
// Handles cases like:
//   "jp souaid"   → matches "jean pierre souaid"   (J=jean, P=pierre)
//   "jc tabet"    → matches "jean claude tabet"    (J=jean, C=claude)
//   "jp"          → matches "jean pierre ..."       (partial, needs last name too)
//   "mb"          → matches "marie beatrice ..."
//
// A token is treated as initials if it is 1–3 characters long.
// Each character must match the first letter of a consecutive candidate token.

function initialsScore(inputStripped: string, candidateStripped: string): number {
  const inputTokens  = inputStripped.split(' ').filter(Boolean)
  const candTokens   = candidateStripped.split(' ').filter(Boolean)

  let candIdx = 0
  let matched = 0

  for (let i = 0; i < inputTokens.length; i++) {
    const token = inputTokens[i]

    if (token.length <= 3 && /^[a-z]+$/.test(token)) {
      // Treat as initials — each char should be the first letter of a consecutive candidate token
      const chars = token.split('')
      const allMatch = chars.every(
        (ch, k) => candTokens[candIdx + k]?.[0] === ch
      )

      if (allMatch) {
        matched++
        candIdx += chars.length   // consume that many candidate tokens
      } else {
        // Initials didn't match — try regular fuzzy on current candidate token
        const sim = candIdx < candTokens.length
          ? levenshteinSimilarity(token, candTokens[candIdx])
          : 0
        if (sim > 0.6) matched++
        candIdx++
      }
    } else {
      // Regular word — fuzzy match against current candidate token
      if (candIdx < candTokens.length) {
        const sim = levenshteinSimilarity(token, candTokens[candIdx])
        if (sim > 0.6) matched++
      }
      candIdx++
    }
  }

  return inputTokens.length > 0 ? matched / inputTokens.length : 0
}

// ─── Combined score ───────────────────────────────────────────────────────────

function combinedScore(a: string, b: string): number {
  const lev      = levenshteinSimilarity(a, b)
  const initials = initialsScore(a, b)
  return Math.max(lev, initials)
}

// ─── Public: find best match in guest list ────────────────────────────────────

export type GuestRow = { id: string; name: string }

/**
 * Returns the best matching guest if score >= threshold, or null.
 * Threshold 0.75 = 75% similarity.
 */
export function findBestMatch(
  input: string,
  guests: GuestRow[],
  threshold = 0.75
): GuestRow | null {
  const normalizedInput = stripForComparison(input)

  let bestGuest: GuestRow | null = null
  let bestScore = 0

  for (const guest of guests) {
    const normalizedGuest = stripForComparison(guest.name)
    const score = combinedScore(normalizedInput, normalizedGuest)

    if (score > bestScore) {
      bestScore = score
      bestGuest = guest
    }
  }

  if (bestScore >= threshold && bestGuest) {
    console.log(
      `[fuzzy] "${input}" → "${bestGuest.name}" (score: ${bestScore.toFixed(2)})`
    )
    return bestGuest
  }

  return null
}
