import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Check, Loader2, Pencil, X } from 'lucide-react';
import Photo from './Photo';
import { Wordmark } from './Navbar';
import { EASE } from '../lib/motion';
import { useModal } from '../lib/useModal';
import {
  CONTACT_METHODS, DATE_MODES, LIMITS, SERVICE_OPTIONS, STEPS,
  buildPayload, dateSummary, emptyEnquiry, placeSummary, questionsFor, serviceLabel, todayISO, validateStep, visionSummary,
} from '../lib/enquiry';
import { FORMSPREE_ENDPOINT, INSTAGRAM_URL, enquiryBackdrop } from '../data/content';

const DRAFT_KEY = 'y24kl-enquiry-draft';
const pad = (n) => String(n).padStart(2, '0');

function loadDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    return d && typeof d === 'object' ? { data: { ...emptyEnquiry(), ...d.data }, step: Number(d.step) || 0 } : null;
  } catch {
    return null;
  }
}
const saveDraft = (data, step) => { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step })); } catch { /* storage unavailable */ } };
const clearDraft = () => { try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ } };

/* ------------------------------------------------------------ small parts */

const ErrorText = ({ id, children }) =>
  children ? (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-[#f3a698]">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {children}
    </p>
  ) : null;

const Label = ({ htmlFor, children, optional }) => (
  <label htmlFor={htmlFor} className="mb-2.5 block text-sm font-medium text-bone">
    {children}
    {optional && <span className="ml-2 text-xs font-normal text-dim">Optional</span>}
  </label>
);

const Option = ({ type = 'radio', name, value, checked, onChange, children, hint, wide }) => (
  <label className={`option ${wide ? 'items-start' : ''}`}>
    <input type={type} name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
    <span className={`option-mark ${type === 'checkbox' ? 'square' : ''}`} aria-hidden>
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
    <span className="min-w-0">
      <span className="block text-[15px] font-medium leading-snug">{children}</span>
      {hint && <span className="mt-1 block text-[13px] leading-snug text-dim">{hint}</span>}
    </span>
  </label>
);

// A question rendered by type, wired to answers[q.id].
const Question = ({ q, value, error, onChange }) => {
  const id = `q-${q.id}`;
  const errId = `${id}-error`;
  if (q.type === 'choice' || q.type === 'multi') {
    const multi = q.type === 'multi';
    const list = Array.isArray(value) ? value : [];
    return (
      <fieldset aria-describedby={error ? errId : undefined} aria-invalid={error ? 'true' : undefined} tabIndex={-1} className="outline-none">
        <legend className="mb-3 block text-sm font-medium text-bone">
          {q.label}
          {!q.required && <span className="ml-2 text-xs font-normal text-dim">Optional</span>}
          {multi && <span className="ml-2 text-xs font-normal text-dim">Choose any</span>}
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {q.options.map((o) => (
            <Option
              key={o}
              type={multi ? 'checkbox' : 'radio'}
              name={id}
              value={o}
              checked={multi ? list.includes(o) : value === o}
              onChange={() => onChange(multi ? (list.includes(o) ? list.filter((x) => x !== o) : [...list, o]) : o)}
            >
              {o}
            </Option>
          ))}
        </div>
        <ErrorText id={errId}>{error}</ErrorText>
      </fieldset>
    );
  }
  const Comp = q.type === 'textarea' ? 'textarea' : 'input';
  return (
    <div>
      <Label htmlFor={id} optional={!q.required}>{q.label}</Label>
      <Comp
        id={id}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={q.placeholder}
        maxLength={q.type === 'textarea' ? LIMITS.long : LIMITS.short}
        rows={q.type === 'textarea' ? 4 : undefined}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errId : undefined}
        className={`field-plain ${q.type === 'textarea' ? 'min-h-28 resize-y' : ''}`}
      />
      <ErrorText id={errId}>{error}</ErrorText>
    </div>
  );
};

const StepHeading = ({ eyebrow, title, intro, headingRef }) => (
  <header className="mb-8 md:mb-10">
    <p className="eyebrow mb-4">{eyebrow}</p>
    <h2
      ref={headingRef}
      tabIndex={-1}
      className="font-display text-[clamp(2rem,4.6vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-bone outline-none"
    >
      {title}
    </h2>
    {intro && <p className="mt-4 max-w-xl text-base leading-relaxed text-mist">{intro}</p>}
  </header>
);

const Progress = ({ step }) => (
  <div className="w-full" aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].label}`}>
    <ol className="hidden gap-1.5 md:flex" aria-hidden>
      {STEPS.map((s, i) => (
        <li key={s.id} className="flex-1">
          <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/10">
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-gold-light"
              initial={false}
              animate={{ scaleX: i <= step ? 1 : 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            />
          </span>
          <span className={`mt-2 block text-[10px] font-semibold uppercase tracking-[0.22em] transition-colors ${i === step ? 'text-bone' : i < step ? 'text-gold-pale' : 'text-dim'}`}>
            {s.label}
          </span>
        </li>
      ))}
    </ol>
    <div className="flex items-center gap-3 md:hidden" aria-hidden>
      <span className="text-[11px] font-semibold tracking-[0.2em] text-bone">{pad(step + 1)}<span className="text-dim"> / {pad(STEPS.length)}</span></span>
      <span className="relative block h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
        <motion.span className="absolute inset-0 origin-left rounded-full bg-gold-light" initial={false} animate={{ scaleX: (step + 1) / STEPS.length }} transition={{ duration: 0.6, ease: EASE }} />
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-pale">{STEPS[step].label}</span>
    </div>
  </div>
);

/* ------------------------------------------------------------ the steps */

function StepBody({ stepId, data, set, errors, headingRef, goTo }) {
  const err = (k) => errors[k];
  const firstName = data.name.trim().split(/\s+/)[0];

  switch (stepId) {
    case 'service':
      return (
        <>
          <StepHeading headingRef={headingRef} eyebrow="Chapter one" title="What are we capturing?" intro="Choose the one closest to your idea. You can tell me more in a moment." />
          <fieldset aria-describedby={err('service') ? 'service-error' : undefined} aria-invalid={err('service') ? 'true' : undefined} tabIndex={-1} className="outline-none">
            <legend className="sr-only">Type of photography</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {SERVICE_OPTIONS.map((s, i) => (
                <label key={s.id} className="option group min-h-[5.5rem] items-start !p-5">
                  <input
                    type="radio"
                    name="service"
                    value={s.id}
                    checked={data.service === s.id}
                    onChange={() => set({ service: s.id, answers: data.service === s.id ? data.answers : {} })}
                    className="sr-only"
                  />
                  <span className="pt-0.5 text-[11px] font-semibold tracking-[0.2em] text-gold-pale">{pad(i + 1)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl font-medium leading-tight text-bone">{s.label}</span>
                    <span className="mt-1.5 block text-[13px] leading-snug text-dim">{s.hint}</span>
                  </span>
                  <span className="option-mark mt-0.5" aria-hidden>{data.service === s.id && <Check className="h-3 w-3" strokeWidth={3} />}</span>
                </label>
              ))}
            </div>
            <ErrorText id="service-error">{err('service')}</ErrorText>
          </fieldset>
        </>
      );

    case 'vision':
      return (
        <>
          <StepHeading headingRef={headingRef} eyebrow={serviceLabel(data.service)} title="Tell me about your vision." intro="There are no wrong answers. A few words are enough." />
          <div className="space-y-8">
            {questionsFor(data.service).map((q) => (
              <Question key={q.id} q={q} value={data.answers[q.id]} error={err(q.id)} onChange={(v) => set({ answers: { ...data.answers, [q.id]: v } })} />
            ))}
          </div>
        </>
      );

    case 'date':
      return (
        <>
          <StepHeading headingRef={headingRef} eyebrow="Timing" title="When is the occasion?" intro="If you haven’t settled on a date yet, that’s perfectly fine." />
          <fieldset aria-describedby={err('dateMode') ? 'dateMode-error' : undefined} aria-invalid={err('dateMode') ? 'true' : undefined} tabIndex={-1} className="outline-none">
            <legend className="sr-only">Do you have a date?</legend>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {DATE_MODES.map((m) => (
                <Option key={m.id} name="dateMode" value={m.id} checked={data.dateMode === m.id} onChange={() => set({ dateMode: m.id })}>{m.label}</Option>
              ))}
            </div>
            <ErrorText id="dateMode-error">{err('dateMode')}</ErrorText>
          </fieldset>
          <AnimatePresence initial={false}>
            {data.dateMode === 'date' && (
              <motion.div key="date" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                <div className="pt-7">
                  <Label htmlFor="enq-date">Preferred date</Label>
                  <input
                    id="enq-date"
                    type="date"
                    min={todayISO()}
                    value={data.date}
                    onChange={(e) => set({ date: e.target.value })}
                    aria-invalid={err('date') ? 'true' : 'false'}
                    aria-describedby={err('date') ? 'date-error' : undefined}
                    className="field-plain sm:max-w-xs"
                  />
                  <ErrorText id="date-error">{err('date')}</ErrorText>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {data.dateMode && (
            <div className="pt-7">
              <Label htmlFor="enq-date-note" optional>{data.dateMode === 'date' ? 'Time, or anything about the day' : 'Roughly when?'}</Label>
              <input
                id="enq-date-note"
                value={data.dateNote}
                onChange={(e) => set({ dateNote: e.target.value })}
                maxLength={LIMITS.short}
                placeholder={data.dateMode === 'date' ? 'e.g. from 2pm, golden hour' : 'e.g. sometime in March'}
                className="field-plain"
              />
            </div>
          )}
        </>
      );

    case 'place':
      return (
        <>
          <StepHeading headingRef={headingRef} eyebrow="Location" title="Where will it happen?" intro="A venue, an address or simply the area." />
          <div className="space-y-6">
            <div>
              <Label htmlFor="enq-venue" optional={data.locationHelp}>Venue or address</Label>
              <input
                id="enq-venue"
                value={data.venue}
                onChange={(e) => set({ venue: e.target.value })}
                maxLength={LIMITS.short}
                autoComplete="street-address"
                placeholder="e.g. The church auditorium, our office, a garden…"
                aria-invalid={err('venue') ? 'true' : 'false'}
                aria-describedby={err('venue') ? 'venue-error' : undefined}
                className="field-plain"
              />
              <ErrorText id="venue-error">{err('venue')}</ErrorText>
            </div>
            <div>
              <Label htmlFor="enq-city" optional>City</Label>
              <input id="enq-city" value={data.city} onChange={(e) => set({ city: e.target.value })} maxLength={LIMITS.short} autoComplete="address-level2" placeholder="e.g. Lagos" className="field-plain" />
            </div>
            <Option type="checkbox" name="locationHelp" value="yes" checked={data.locationHelp} onChange={() => set({ locationHelp: !data.locationHelp })} hint="For portraits and creative shoots, I can suggest places that suit the look you want.">
              I’d like help choosing a location
            </Option>
          </div>
        </>
      );

    case 'details':
      return (
        <>
          <StepHeading headingRef={headingRef} eyebrow="The details" title="What should I know?" intro="Expectations, ideas, references, special requirements, the number of final photos you need. Anything that helps me prepare." />
          <Label htmlFor="enq-details" optional>Your notes</Label>
          <textarea
            id="enq-details"
            rows={7}
            value={data.details}
            onChange={(e) => set({ details: e.target.value })}
            maxLength={LIMITS.long}
            placeholder="Tell me about the people, the style you love, or anything you’d like to avoid…"
            aria-invalid={err('details') ? 'true' : 'false'}
            className="field-plain min-h-44 resize-y"
          />
          <p className="mt-2 text-right text-xs text-dim">{data.details.length} / {LIMITS.long}</p>
        </>
      );

    case 'contact': {
      const phoneMethod = data.contactMethod === 'whatsapp' || data.contactMethod === 'call';
      return (
        <>
          <StepHeading headingRef={headingRef} eyebrow="Almost there" title="Let’s connect." intro="Where should I send my reply?" />
          <div className="space-y-6">
            <div>
              <Label htmlFor="enq-name">Full name</Label>
              <input id="enq-name" value={data.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" maxLength={LIMITS.short} aria-invalid={err('name') ? 'true' : 'false'} aria-describedby={err('name') ? 'name-error' : undefined} className="field-plain" />
              <ErrorText id="name-error">{err('name')}</ErrorText>
            </div>
            <div>
              <Label htmlFor="enq-email">Email address</Label>
              <input id="enq-email" type="email" inputMode="email" autoComplete="email" value={data.email} onChange={(e) => set({ email: e.target.value })} maxLength={LIMITS.short} aria-invalid={err('email') ? 'true' : 'false'} aria-describedby={err('email') ? 'email-error' : undefined} className="field-plain" />
              <ErrorText id="email-error">{err('email')}</ErrorText>
            </div>
            <fieldset aria-describedby={err('contactMethod') ? 'contactMethod-error' : undefined} aria-invalid={err('contactMethod') ? 'true' : undefined} tabIndex={-1} className="outline-none">
              <legend className="mb-3 block text-sm font-medium text-bone">Preferred contact method</legend>
              <div className="grid grid-cols-3 gap-2.5">
                {CONTACT_METHODS.map((m) => (
                  <Option key={m.id} name="contactMethod" value={m.id} checked={data.contactMethod === m.id} onChange={() => set({ contactMethod: m.id })}>{m.label}</Option>
                ))}
              </div>
              <ErrorText id="contactMethod-error">{err('contactMethod')}</ErrorText>
            </fieldset>
            <div>
              <Label htmlFor="enq-whatsapp" optional={!phoneMethod}>{data.contactMethod === 'call' ? 'Phone number' : 'WhatsApp number'}</Label>
              <input id="enq-whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="+234 …" value={data.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} maxLength={30} aria-invalid={err('whatsapp') ? 'true' : 'false'} aria-describedby={err('whatsapp') ? 'whatsapp-error' : undefined} className="field-plain" />
              <ErrorText id="whatsapp-error">{err('whatsapp')}</ErrorText>
            </div>
          </div>
        </>
      );
    }

    case 'review': {
      const rows = [
        { step: 0, label: 'Photography', value: serviceLabel(data.service) },
        { step: 1, label: 'Your vision', value: visionSummary(data).map(([q, a]) => `${q} ${a}`).join('\n') || '—' },
        { step: 2, label: 'When', value: dateSummary(data) },
        { step: 3, label: 'Where', value: placeSummary(data) },
        { step: 4, label: 'Notes', value: data.details.trim() || '—' },
        { step: 5, label: 'Contact', value: [data.name.trim(), data.email.trim(), data.whatsapp.trim(), `Prefers ${CONTACT_METHODS.find((m) => m.id === data.contactMethod)?.label || '—'}`].filter(Boolean).join('\n') },
      ];
      return (
        <>
          <StepHeading headingRef={headingRef} eyebrow="Review" title={firstName ? `Does this look right, ${firstName}?` : 'Does this look right?'} intro="Check your answers. You can change anything before sending." />
          <dl className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-4 sm:grid-cols-[9rem_1fr_auto]">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-pale sm:pt-1">{r.label}</dt>
                <dd className="col-span-2 row-start-2 whitespace-pre-line text-[15px] leading-relaxed text-bone sm:col-span-1 sm:row-start-1 sm:col-start-2">{r.value}</dd>
                <dd className="col-start-2 row-start-1 sm:col-start-3">
                  <button type="button" onClick={() => goTo(r.step, true)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold uppercase tracking-[0.16em] text-mist transition-colors hover:bg-white/[0.06] hover:text-gold-light" aria-label={`Edit ${r.label.toLowerCase()}`}>
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </>
      );
    }
    default:
      return null;
  }
}

/* ------------------------------------------------------------ the reveal */

// Step zero: an invitation rather than a form.
const Welcome = ({ onStart }) => {
  const headingRef = useRef(null);
  useEffect(() => { const t = setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 80); return () => clearTimeout(t); }, []);
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="py-6 text-center md:py-10"
    >
      <p className="eyebrow mb-8 justify-center">24KL Visuals · Booking</p>
      <h2 ref={headingRef} tabIndex={-1} className="mx-auto max-w-2xl font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-bone outline-none">
        Let’s create something <em className="font-medium italic text-gold-light">worth remembering.</em>
      </h2>
      <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-mist">
        Every photograph begins with an idea. Tell me a little about yours.
      </p>
      <button type="button" onClick={onStart} className="btn btn-gold group mt-10 !min-h-14 !px-9">
        Start your experience <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>
      <p className="mt-6 text-xs uppercase tracking-[0.22em] text-dim">Seven short steps · about two minutes</p>
    </motion.div>
  );
};

const Reveal = ({ data, onClose }) => {
  const method = CONTACT_METHODS.find((m) => m.id === data.contactMethod)?.label;
  const headingRef = useRef(null);
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, []);
  return (
    <motion.div
      key="reveal"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="flex min-h-full flex-col items-center justify-center px-2 py-12 text-center"
    >
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.9, ease: EASE }}
        className="relative mb-10 grid h-20 w-20 place-items-center rounded-full border border-gold-light/60"
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full border border-gold-light/30"
          initial={{ scale: 1, opacity: 0.8 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ delay: 0.5, duration: 1.8, ease: EASE }}
        />
        <Check className="h-8 w-8 text-gold-light" strokeWidth={1.75} />
      </motion.span>
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8, ease: EASE }} className="eyebrow mb-5 justify-center">
        Received
      </motion.p>
      <motion.h2
        ref={headingRef}
        tabIndex={-1}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 1, ease: EASE }}
        className="max-w-2xl font-display text-[clamp(2.4rem,6vw,4.5rem)] font-semibold leading-[1] tracking-[-0.02em] text-bone outline-none"
      >
        Your vision has been <em className="font-medium italic text-gold-light">received.</em>
      </motion.h2>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 1, ease: EASE }}>
        <p className="mx-auto mt-7 max-w-lg text-lg leading-relaxed text-mist">
          Thank you for considering 24KL VISUALS. Every great photograph begins with a conversation, and I look forward to hearing more about yours.
        </p>
        <div className="mx-auto mt-10 max-w-md rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-pale">What happens next</p>
          <p className="mt-3 text-[15px] leading-relaxed text-bone">
            I’ll reply within 24 hours{method ? ` by ${method.toLowerCase()}` : ''}, at {method === 'Email' || !data.whatsapp.trim() ? data.email.trim() : data.whatsapp.trim()}.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-mist">
            Can’t wait? Message me on Instagram and mention your enquiry.
          </p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 border-b border-white/15 pb-1 text-sm text-bone transition-colors hover:border-gold-pale hover:text-gold-light">
            @24klvisuals on Instagram <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <button type="button" onClick={onClose} className="btn btn-ghost mt-10">Return to the portfolio</button>
      </motion.div>
    </motion.div>
  );
};

/* ------------------------------------------------------------ the dialog */

const EnquiryExperience = ({ initialService, skipWelcome = false, onClose }) => {
  const ref = useModal(true, onClose);
  const headingRef = useRef(null);
  const formRef = useRef(null);
  const scrollRef = useRef(null);

  const [{ data, step }, setState] = useState(() => {
    const draft = loadDraft();
    if (initialService) {
      const base = draft?.data ?? emptyEnquiry();
      const same = base.service === initialService;
      return { data: { ...base, service: initialService, answers: same ? base.answers : {} }, step: 1 };
    }
    return draft ?? { data: emptyEnquiry(), step: 0 };
  });
  // Show the welcome only to someone starting fresh (no service chosen, no saved progress).
  const [welcome, setWelcome] = useState(() => !skipWelcome && !initialService && !loadDraft());
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState({});
  const [returnToReview, setReturnToReview] = useState(false);
  const [status, setStatus] = useState('editing'); // editing | sending | error | sent
  const [serverError, setServerError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const stepId = STEPS[step].id;

  useEffect(() => { if (status !== 'sent' && !welcome) saveDraft(data, step); }, [data, step, status, welcome]);

  // Move focus to the new step's heading so keyboard and screen-reader users follow along.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    const t = setTimeout(() => headingRef.current?.focus({ preventScroll: true }), 80);
    return () => clearTimeout(t);
  }, [step]);

  const set = (patch) => {
    setState((s) => ({ ...s, data: { ...s.data, ...patch } }));
    // Re-check visible errors as the visitor fixes them.
    if (Object.keys(errors).length) setErrors(validateStep(stepId, { ...data, ...patch }));
  };

  const goTo = (i, fromReview = false) => {
    setDir(i > step ? 1 : -1);
    setErrors({});
    setReturnToReview(fromReview);
    setState((s) => ({ ...s, step: i }));
  };

  const showErrors = (found) => {
    setErrors(found);
    requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
  };

  const submit = async () => {
    const found = validateStep('review', data);
    if (Object.keys(found).length) {
      const firstBad = STEPS.findIndex((s) => Object.keys(validateStep(s.id, data)).length > 0);
      goTo(firstBad, true);
      requestAnimationFrame(() => setErrors(validateStep(STEPS[firstBad].id, data)));
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...buildPayload(data), _gotcha: honeypot }),
      });
      if (response.ok) {
        clearDraft();
        setStatus('sent');
        return;
      }
      const body = await response.json().catch(() => ({}));
      setServerError(body?.errors?.map((x) => x.message).join(' ') || 'Your enquiry couldn’t be sent. Please try again in a moment.');
      setStatus('error');
    } catch {
      setServerError('I couldn’t reach the server. Check your connection and try again. Your answers are saved.');
      setStatus('error');
    }
  };

  const next = (e) => {
    e?.preventDefault();
    if (status === 'sending') return;
    if (stepId === 'review') { submit(); return; }
    const found = validateStep(stepId, data);
    if (Object.keys(found).length) { showErrors(found); return; }
    goTo(returnToReview ? STEPS.length - 1 : step + 1, false);
  };

  const back = () => { if (step > 0) goTo(step - 1, false); };

  const sent = status === 'sent';

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Photography booking"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      transition={{ duration: 0.5, ease: EASE }}
      className="fixed inset-0 z-[85] overflow-hidden bg-ink"
    >
      {/* Backdrop: a real studio frame, deeply graded so the glass reads clearly. */}
      <motion.div aria-hidden className="absolute inset-0" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: EASE }}>
        <Photo image={enquiryBackdrop} alt="" sizes="100vw" className="h-full w-full opacity-45 blur-[2px]" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_10_10/0.7),rgb(10_10_10/0.92)_55%,#0a0a0a)]" />

      <div className="relative flex h-full flex-col" style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="container-x flex h-16 shrink-0 items-center justify-between gap-6 md:h-20">
          <span className="hidden sm:block"><Wordmark /></span>
          <div className="min-w-0 flex-1 sm:max-w-xl">{!sent && !welcome && <Progress step={step} />}</div>
          <button type="button" onClick={onClose} aria-label={sent ? 'Close' : 'Close (your answers are saved)'} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-bone transition-colors hover:border-gold-pale hover:text-gold-light">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="container-x flex min-h-full items-start justify-center py-6 md:items-center md:py-10">
            <div className="glass w-full max-w-3xl rounded-[28px] p-6 sm:p-9 md:p-12">
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                {sent ? (
                  <Reveal data={data} onClose={onClose} />
                ) : welcome ? (
                  <Welcome onStart={() => setWelcome(false)} />
                ) : (
                  <motion.form
                    key={stepId}
                    ref={formRef}
                    noValidate
                    onSubmit={next}
                    custom={dir}
                    initial={{ opacity: 0, x: dir * 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir * -40 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <StepBody stepId={stepId} data={data} set={set} errors={errors} headingRef={headingRef} goTo={goTo} />

                    {/* Spam trap for bots; hidden from people and assistive tech. */}
                    <input type="text" name="_gotcha" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

                    {status === 'error' && stepId === 'review' && (
                      <p role="alert" className="mt-6 flex items-start gap-2 rounded-xl border border-[#f08b7a]/30 bg-[#f08b7a]/[0.08] p-4 text-sm text-[#f3a698]">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{serverError} You can also reach me on <a className="underline" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a>.</span>
                      </p>
                    )}

                    <div className="mt-10 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-6">
                      {step > 0 ? (
                        <button type="button" onClick={back} className="group inline-flex min-h-12 items-center gap-2 rounded-full px-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-mist transition-colors hover:text-bone">
                          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back
                        </button>
                      ) : <span />}
                      <button type="submit" disabled={status === 'sending'} className="btn btn-gold group">
                        {status === 'sending' ? (
                          <><Loader2 className="h-4 w-4 animate-spin" /> Sending your vision…</>
                        ) : stepId === 'review' ? (
                          <>{status === 'error' ? 'Try again' : 'Send enquiry'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>
                        ) : returnToReview ? (
                          <>Back to review <ArrowRight className="h-4 w-4" /></>
                        ) : (
                          <>Continue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EnquiryExperience;
