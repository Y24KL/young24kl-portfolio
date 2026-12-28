// The booking consultation: steps, questions per service, validation and the
// payload sent to Formspree. Pure functions, covered by tests/enquiry.test.js.

export const SERVICE_OPTIONS = [
  { id: 'portrait', label: 'Portrait Photography', hint: 'Portraits, headshots, personal branding' },
  { id: 'corporate', label: 'Corporate Photography', hint: 'Executives, teams, business events' },
  { id: 'event', label: 'Event Photography', hint: 'Conferences, campus, celebrations' },
  { id: 'birthday', label: 'Birthday Photography', hint: 'Birthday portraits and parties' },
  { id: 'church', label: 'Church & Ministry Photography', hint: 'Services, conferences, leadership' },
  { id: 'lifestyle', label: 'Lifestyle Photography', hint: 'Lifestyle, creative and editorial' },
  { id: 'other', label: 'Something Else', hint: 'Tell me about your idea' },
];

// Questions asked on the "vision" step, depending on the chosen service.
// type: 'choice' (one), 'multi' (several), 'text', 'textarea'.
const COMMUNICATE = {
  id: 'communicate',
  type: 'textarea',
  label: 'What would you like the final photographs to communicate?',
  placeholder: 'Confident and approachable. Joyful. Timeless. In your own words…',
};

export const VISION_QUESTIONS = {
  portrait: [
    { id: 'kind', type: 'choice', required: true, label: 'What kind of portraits are you imagining?', options: ['Individual portraits', 'Professional headshots', 'Personal branding', 'Creative portraits'] },
    { id: 'people', type: 'choice', label: 'Who will be in front of the camera?', options: ['Just me', 'Two of us', 'A small group'] },
    COMMUNICATE,
  ],
  corporate: [
    { id: 'kind', type: 'multi', required: true, label: 'What do you need photographed?', options: ['Corporate headshots', 'Executive portraits', 'Team photography', 'A corporate event', 'Our workplace'] },
    { id: 'people', type: 'choice', label: 'Roughly how many people?', options: ['1–5', '6–20', '21–50', 'More than 50'] },
    { id: 'use', type: 'multi', label: 'Where will the photographs be used?', options: ['Website', 'LinkedIn', 'Press & media', 'Reports & print', 'Social media'] },
  ],
  event: [
    { id: 'occasion', type: 'choice', required: true, label: 'What is the occasion?', options: ['Conference', 'Church event', 'Campus event', 'Celebration', 'Another special occasion'] },
    { id: 'duration', type: 'choice', label: 'How long will it run?', options: ['Up to 2 hours', 'Half a day', 'A full day', 'More than one day'] },
    { id: 'guests', type: 'choice', label: 'Roughly how many guests?', options: ['Under 50', '50–200', '200–500', 'More than 500'] },
    COMMUNICATE,
  ],
  birthday: [
    { id: 'kind', type: 'choice', required: true, label: 'What would you like photographed?', options: ['Birthday portraits', 'The celebration itself', 'Both'] },
    { id: 'whose', type: 'text', label: 'Whose birthday is it?', placeholder: 'Mine, my daughter’s, a friend’s…' },
    { id: 'mood', type: 'multi', label: 'What mood are you imagining?', options: ['Elegant', 'Playful', 'Glamorous', 'Intimate', 'Bold'] },
  ],
  church: [
    { id: 'occasion', type: 'choice', required: true, label: 'What will I be photographing?', options: ['A church service', 'A ministry event', 'A conference', 'A special celebration', 'Leadership portraits'] },
    { id: 'ministry', type: 'text', label: 'Church or ministry name', placeholder: 'Optional' },
    COMMUNICATE,
  ],
  lifestyle: [
    { id: 'kind', type: 'choice', required: true, label: 'What kind of photographs are you imagining?', options: ['Lifestyle portraits', 'A creative concept', 'A personal project', 'Editorial-inspired'] },
    { id: 'mood', type: 'multi', label: 'Which words fit the feeling?', options: ['Cinematic', 'Natural', 'Moody', 'Vibrant', 'Minimal'] },
    COMMUNICATE,
  ],
  other: [
    { id: 'idea', type: 'textarea', required: true, label: 'Tell me what you have in mind.', placeholder: 'What are we photographing, and what is it for?' },
    COMMUNICATE,
  ],
};

export const STEPS = [
  { id: 'service', label: 'Subject' },
  { id: 'vision', label: 'Vision' },
  { id: 'date', label: 'Date' },
  { id: 'place', label: 'Place' },
  { id: 'details', label: 'Details' },
  { id: 'contact', label: 'Connect' },
  { id: 'review', label: 'Review' },
];

export const DATE_MODES = [
  { id: 'date', label: 'I have a date' },
  { id: 'flexible', label: 'I’m flexible' },
  { id: 'undecided', label: 'Not decided yet' },
];

export const CONTACT_METHODS = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'Email' },
  { id: 'call', label: 'Phone call' },
];

export const LIMITS = { short: 120, long: 2000 };

export const emptyEnquiry = () => ({
  service: '',
  answers: {},
  dateMode: '',
  date: '',
  dateNote: '',
  venue: '',
  city: '',
  locationHelp: false,
  details: '',
  name: '',
  email: '',
  whatsapp: '',
  contactMethod: '',
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// International or local numbers: digits with optional +, spaces, dashes, brackets; 7–15 digits.
export const phoneOk = (v) => /^\+?[\d\s()-]+$/.test(v.trim()) && (v.match(/\d/g) || []).length >= 7 && (v.match(/\d/g) || []).length <= 15;

const todayISO = (now = new Date()) => {
  const d = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 10);
};
export { todayISO };

export const serviceLabel = (id) => SERVICE_OPTIONS.find((s) => s.id === id)?.label || '';
export const questionsFor = (service) => VISION_QUESTIONS[service] || [];

const answered = (q, v) => (q.type === 'multi' ? Array.isArray(v) && v.length > 0 : typeof v === 'string' && v.trim().length > 0);

// Errors for one step: { field: message }. Empty object = the step is complete.
export function validateStep(step, e, now = new Date()) {
  const errors = {};
  const tooLong = (field, value, max) => { if (value && value.length > max) errors[field] = `Please keep this under ${max} characters.`; };

  if (step === 'service') {
    if (!SERVICE_OPTIONS.some((s) => s.id === e.service)) errors.service = 'Choose what we are capturing.';
  }
  if (step === 'vision') {
    for (const q of questionsFor(e.service)) {
      const v = e.answers[q.id];
      if (q.required && !answered(q, v)) errors[q.id] = q.type === 'multi' || q.type === 'choice' ? 'Choose at least one option.' : 'Tell me a little about it.';
      if (typeof v === 'string') tooLong(q.id, v, q.type === 'textarea' ? LIMITS.long : LIMITS.short);
    }
  }
  if (step === 'date') {
    if (!DATE_MODES.some((m) => m.id === e.dateMode)) errors.dateMode = 'Choose one option.';
    else if (e.dateMode === 'date') {
      if (!e.date) errors.date = 'Pick the date.';
      else if (e.date < todayISO(now)) errors.date = 'That date has already passed.';
    }
    tooLong('dateNote', e.dateNote, LIMITS.short);
  }
  if (step === 'place') {
    if (!e.locationHelp && !e.venue.trim()) errors.venue = 'Tell me the venue or area, or ask for help choosing one.';
    tooLong('venue', e.venue, LIMITS.short);
    tooLong('city', e.city, LIMITS.short);
  }
  if (step === 'details') tooLong('details', e.details, LIMITS.long);
  if (step === 'contact') {
    if (e.name.trim().length < 2) errors.name = 'Please tell me your full name.';
    tooLong('name', e.name, LIMITS.short);
    if (!e.email.trim()) errors.email = 'I need an email address to reply to.';
    else if (!EMAIL_RE.test(e.email.trim())) errors.email = 'That email address doesn’t look right.';
    if (!CONTACT_METHODS.some((m) => m.id === e.contactMethod)) errors.contactMethod = 'How should I contact you?';
    const needsPhone = e.contactMethod === 'whatsapp' || e.contactMethod === 'call';
    if (needsPhone && !e.whatsapp.trim()) errors.whatsapp = 'Add your WhatsApp or phone number so I can reach you that way.';
    else if (e.whatsapp.trim() && !phoneOk(e.whatsapp)) errors.whatsapp = 'That number doesn’t look right. Include the country code, e.g. +234…';
  }
  if (step === 'review') {
    for (const s of STEPS.slice(0, -1)) Object.assign(errors, validateStep(s.id, e, now));
  }
  return errors;
}

// First step (index) that still has errors, or -1.
export const firstIncompleteStep = (e, now) => STEPS.findIndex((s) => s.id !== 'review' && Object.keys(validateStep(s.id, e, now)).length > 0);

export const formatDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

export function dateSummary(e) {
  const note = e.dateNote.trim() ? ` (${e.dateNote.trim()})` : '';
  if (e.dateMode === 'date') return formatDate(e.date) + note;
  if (e.dateMode === 'flexible') return `Flexible${note}`;
  if (e.dateMode === 'undecided') return `Not decided yet${note}`;
  return '';
}

export function placeSummary(e) {
  const where = [e.venue.trim(), e.city.trim()].filter(Boolean).join(', ');
  if (e.locationHelp) return where ? `${where} (would like help choosing)` : 'Would like help choosing a location';
  return where;
}

const answerText = (v) => (Array.isArray(v) ? v.join(', ') : (v || '').trim());

// The vision answers as [question, answer] pairs, answered ones only.
export const visionSummary = (e) =>
  questionsFor(e.service)
    .map((q) => [q.label, answerText(e.answers[q.id])])
    .filter(([, a]) => a);

// Plain, readable fields for the Formspree email.
export function buildPayload(e) {
  const service = serviceLabel(e.service);
  const contact = CONTACT_METHODS.find((m) => m.id === e.contactMethod)?.label || '';
  const payload = {
    _subject: `Photography enquiry: ${service} — ${e.name.trim()}`,
    name: e.name.trim(),
    email: e.email.trim(),
    _replyto: e.email.trim(),
    whatsapp: e.whatsapp.trim() || '—',
    preferred_contact: contact,
    service,
    date: dateSummary(e),
    location: placeSummary(e),
    details: e.details.trim() || '—',
  };
  visionSummary(e).forEach(([q, a], i) => { payload[`vision_${i + 1}`] = `${q} ${a}`; });
  return payload;
}
