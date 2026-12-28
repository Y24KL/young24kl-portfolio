import { describe, expect, it } from 'vitest';
import { buildPayload, emptyEnquiry, firstIncompleteStep, phoneOk, placeSummary, questionsFor, SERVICE_OPTIONS, STEPS, validateStep, VISION_QUESTIONS } from '../src/lib/enquiry';
import { services } from '../src/data/content';

const NOW = new Date(2027, 0, 10, 12); // 10 Jan 2027
const filled = () => ({
  ...emptyEnquiry(),
  service: 'corporate',
  answers: { kind: ['Corporate headshots', 'Team photography'], people: '6–20' },
  dateMode: 'date',
  date: '2027-02-14',
  venue: 'Head office',
  city: 'Lagos',
  details: 'Plain backgrounds please.',
  name: 'Ada Obi',
  email: 'ada@example.com',
  whatsapp: '+234 801 234 5678',
  contactMethod: 'whatsapp',
});

describe('enquiry steps', () => {
  it('every service on the site can be chosen in the enquiry, plus "something else"', () => {
    for (const s of services) expect(SERVICE_OPTIONS.map((o) => o.id)).toContain(s.id);
    for (const o of SERVICE_OPTIONS) expect(VISION_QUESTIONS[o.id]?.length).toBeGreaterThan(0);
  });

  it('asks different questions for different services', () => {
    expect(questionsFor('corporate')[0].label).not.toBe(questionsFor('birthday')[0].label);
    expect(questionsFor('nonsense')).toEqual([]);
  });

  it('requires a service, then that service’s required questions', () => {
    const e = emptyEnquiry();
    expect(validateStep('service', e, NOW).service).toBeTruthy();
    e.service = 'event';
    expect(validateStep('service', e, NOW)).toEqual({});
    expect(validateStep('vision', e, NOW).occasion).toBeTruthy();
    e.answers.occasion = 'Conference';
    expect(validateStep('vision', e, NOW)).toEqual({});
  });

  it('allows undecided dates but rejects past ones', () => {
    const e = filled();
    expect(validateStep('date', { ...e, dateMode: '' }, NOW).dateMode).toBeTruthy();
    expect(validateStep('date', { ...e, dateMode: 'undecided', date: '' }, NOW)).toEqual({});
    expect(validateStep('date', { ...e, date: '' }, NOW).date).toBeTruthy();
    expect(validateStep('date', { ...e, date: '2027-01-09' }, NOW).date).toMatch(/passed/);
    expect(validateStep('date', { ...e, date: '2027-01-10' }, NOW)).toEqual({});
  });

  it('needs a venue unless the visitor wants help choosing one', () => {
    const e = { ...filled(), venue: '', city: '' };
    expect(validateStep('place', e, NOW).venue).toBeTruthy();
    expect(validateStep('place', { ...e, locationHelp: true }, NOW)).toEqual({});
    expect(placeSummary({ ...e, locationHelp: true })).toMatch(/help choosing/);
  });

  it('validates contact details, phone required only for WhatsApp/call', () => {
    const e = filled();
    expect(validateStep('contact', e, NOW)).toEqual({});
    expect(validateStep('contact', { ...e, email: 'nope' }, NOW).email).toBeTruthy();
    expect(validateStep('contact', { ...e, whatsapp: '' }, NOW).whatsapp).toBeTruthy();
    expect(validateStep('contact', { ...e, whatsapp: '', contactMethod: 'email' }, NOW)).toEqual({});
    expect(validateStep('contact', { ...e, whatsapp: '12ab' }, NOW).whatsapp).toBeTruthy();
    expect(phoneOk('08012345678')).toBe(true);
    expect(phoneOk('+44 (20) 7946 0958')).toBe(true);
  });

  it('review checks every step and points at the first incomplete one', () => {
    expect(validateStep('review', filled(), NOW)).toEqual({});
    expect(firstIncompleteStep(filled(), NOW)).toBe(-1);
    expect(STEPS[firstIncompleteStep({ ...filled(), venue: '' }, NOW)].id).toBe('place');
  });
});

describe('payload', () => {
  it('sends readable fields with a reply-to address', () => {
    const p = buildPayload(filled());
    expect(p).toMatchObject({
      name: 'Ada Obi',
      email: 'ada@example.com',
      _replyto: 'ada@example.com',
      preferred_contact: 'WhatsApp',
      service: 'Corporate Photography',
      location: 'Head office, Lagos',
    });
    expect(p._subject).toMatch(/Corporate Photography/);
    expect(p.date).toMatch(/14 February 2027/);
    expect(p.vision_1).toMatch(/Corporate headshots, Team photography/);
    expect(JSON.stringify(p).toLowerCase()).not.toMatch(/video/);
  });
});
