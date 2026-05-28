const EVENT = {
  title:       'Ouverture officielle — Clinique ORL de Montréal',
  location:    '1100 av. Beaumont, bureau 303, Mont-Royal QC H3P 3H5',
  description: 'Grand Opening / Ouverture officielle. Business casual. Stationnement gratuit sur place. info@cliniqueorl.com · (514) 375-6018',
  startUTC:    '20260611T220000Z', // 18h00 EDT
  endUTC:      '20260612T010000Z', // 21h00 EDT
  startLocal:  '20260611T180000',
  endLocal:    '20260611T210000',
  timezone:    'America/Toronto',
}

export function googleCalendarUrl(): string {
  const p = new URLSearchParams({
    action:   'TEMPLATE',
    text:     EVENT.title,
    dates:    `${EVENT.startUTC}/${EVENT.endUTC}`,
    details:  EVENT.description,
    location: EVENT.location,
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}

export function generateICS(): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Clinique ORL de Montréal//RSVP//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `DTSTART;TZID=${EVENT.timezone}:${EVENT.startLocal}`,
    `DTEND;TZID=${EVENT.timezone}:${EVENT.endLocal}`,
    `SUMMARY:${EVENT.title}`,
    `LOCATION:${EVENT.location}`,
    `DESCRIPTION:${EVENT.description}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.join('\r\n')
}
