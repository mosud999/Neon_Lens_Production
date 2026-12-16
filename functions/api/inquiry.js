const recipient = 'neonlensproductionllc@gmail.com';
const services = new Set([
  'Photography', 'Cinematography', 'DJ & MC', 'Event Planning', 'Event Coordination',
]);
const eventTypes = new Set([
  'Wedding', 'Wedding reception', 'Engagement', 'Pre-wedding celebration',
  'Birthday', 'Sweet 16', 'Anniversary', 'Corporate Event', 'Other event',
]);

const fields = [
  ['name', 'Name', 100, true],
  ['email', 'Email', 150, true],
  ['phone', 'Phone', 40],
  ['eventType', 'Event type', 45, true],
  ['date', 'Event date', 10, true],
  ['state', 'State', 30, true],
  ['city', 'City', 100, true],
  ['venue', 'Venue', 160],
  ['hours', 'Total service hours', 16],
  ['guests', 'Estimated guest count', 10],
  ['budget', 'Estimated budget', 80],
  ['services', 'Requested services'],
  ['notes', 'Additional details', 1200],
];

function formatInquiry(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Check your inquiry details and try again.');
  }

  const selected = data.services;
  if (!Array.isArray(selected) || !selected.length || selected.length > services.size ||
      selected.some(service => !services.has(service))) {
    throw new Error('Select at least one valid service.');
  }

  const formatted = {};
  for (const [key, label, maxLength, required] of fields) {
    const value = key === 'services' ? [...new Set(selected)].join(', ') : data[key] ?? '';
    if (typeof value !== 'string' || (maxLength && value.length > maxLength) || (required && !value.trim())) {
      throw new Error(`Enter a valid value for ${label.toLowerCase()}.`);
    }
    if (value.trim()) formatted[key === 'email' ? 'email' : label] = value.trim();
  }

  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(formatted.email)) {
    throw new Error('Enter a valid email address.');
  }
  if (!eventTypes.has(formatted['Event type'])) {
    throw new Error('Select a valid event type.');
  }

  const date = formatted['Event date'];
  const parsed = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date) {
    throw new Error('Select a valid event date.');
  }
  formatted['Event date'] = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'long', timeZone: 'UTC',
  }).format(parsed);

  return {
    _subject: `New Neon Lens inquiry | ${formatted['Event type']} | ${date}`,
    _template: 'table',
    ...formatted,
  };
}

function reply(status, message) {
  return Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestPost({ request }) {
  const origin = new URL(request.url).origin;
  if (request.headers.get('Origin') !== origin) {
    return reply(403, 'Submit the form from the Neon Lens inquiry page.');
  }
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') {
    return reply(415, 'Send the inquiry as JSON.');
  }

  const body = await request.text();
  if (body.length > 12000) return reply(413, 'Your inquiry is too long.');
  let inquiry;
  try {
    inquiry = formatInquiry(JSON.parse(body));
  } catch (error) {
    return reply(400, error instanceof SyntaxError ? 'We couldn’t read your inquiry.' : error.message);
  }

  try {
    const delivery = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Referer: `${origin}/HTML%20pages/inquiry`,
      },
      body: JSON.stringify(inquiry),
      signal: AbortSignal.timeout(12000),
    });
    const result = await delivery.json();
    if (delivery.ok && (result.success === true || result.success === 'true') &&
        !/activat|confirm|verify/i.test(result.message ?? '')) {
      return reply(200, 'Thanks! We received your inquiry.');
    }
  } catch {
    // Keep provider details private and let the visitor retry.
  }
  return reply(502, 'We couldn’t send your inquiry. Please try again or contact us by phone or email.');
}
