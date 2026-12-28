// Studio content for the public site. Built-in projects, statistics and
// testimonials carried over from the previous site; collection copy lives in
// data/collections.js and CMS projects are merged in at runtime.
import { photo } from '../lib/media';

// Hero frames, each credited to the collection it belongs to.
export const heroSlides = [
  { ...photo('IMG_9204', 'Basketball player driving to the hoop on an outdoor court'), collection: 'CSC HOD Games' },
  { ...photo('IMG_4295', 'Friends celebrating with light sticks at a night event'), collection: null },
  { ...photo('IMG_3599', 'Players contesting a rebound in front of a crowd'), collection: null },
];

// Foreground print layered over the hero plate.
export const heroPrint = photo('IMG_8716', 'Low-key studio portrait in a black and green jersey');

export const featuredProjects = [
  {
    id: 'featured-csc-hod-games',
    source: 'featured',
    title: 'CSC HOD GAMES',
    category: 'Sports',
    description: '',
    media: [
      photo('IMG_9210', 'Player dribbling a basketball at the CSC HOD Games'),
      photo('IMG_9204', 'Player attacking the basket at the CSC HOD Games'),
      photo('IMG_9185', 'Player handling the ball on court at the CSC HOD Games'),
    ],
  },
  {
    id: 'featured-shodeinde-hall-week',
    source: 'featured',
    title: 'SHODEINDE HALL WEEK',
    category: 'Events',
    description: '',
    media: [
      photo('IMG_3904', 'Black and white portrait from Shodeinde Hall Week'),
      photo('IMG_3903', 'Portrait under neon light at Shodeinde Hall Week'),
      photo('IMG_4349', 'Guest smiling at the camera during Shodeinde Hall Week'),
    ],
  },
  {
    id: 'featured-nacos-jersey-launch',
    source: 'featured',
    title: 'NACOS JERSEY LAUNCH',
    category: 'Brand',
    description: '',
    media: [
      photo('IMG_8716', 'Model in the NACOS jersey under low-key studio light'),
      photo('IMG_8719', 'Two models back to back in the NACOS jersey'),
      photo('IMG_8526', 'Model showing the back of a number 20 jersey'),
      photo('IMG_8577', 'Two models posing with a basketball in team jerseys'),
      photo('IMG_8648', 'Model in a cap wearing the NACOS jersey'),
      photo('IMG_8654', 'Two models holding a volleyball in the NACOS jersey'),
    ],
  },
];

// Frames not assigned to a featured project, shown in the scroll-linked film strip.
export const archiveFrames = [
  photo('IMG_3832', 'Portrait in tinted glasses and a red football shirt'),
  photo('IMG_4341', 'Performer singing into a microphone on stage'),
  photo('studio-shot', 'Guest checking her phone at an evening event'),
  photo('IMG_8727', 'Seated portrait in the NACOS jersey'),
  photo('IMG_9252', 'Player resting on a blue basketball court'),
  photo('IMG_4295', 'Friends celebrating with light sticks at a night event'),
  photo('IMG_9217', 'Basketball players mid-game on a blue court'),
];

export const founderPortrait = photo('ceo-pic', 'Portrait of Gamaliel Godfrey Balanku');

// Photography services. `id` matches the options in the enquiry experience, so
// "Enquire" on a service opens the booking flow with it already chosen.
// `image` is only set where the bundled portfolio holds a real photograph of
// that kind of work; the others show a typographic panel instead.
export const services = [
  {
    id: 'portrait',
    num: '01',
    title: 'Portrait Photography',
    short: 'Portraits',
    desc: 'Portraits that look like you on your best day, and feel like you on every other. Unhurried sessions, considered light and direction that puts you at ease.',
    items: ['Individual portraits', 'Professional headshots', 'Personal branding portraits', 'Creative portraits'],
    image: photo('IMG_3904', 'Black and white portrait from Shodeinde Hall Week'),
  },
  {
    id: 'corporate',
    num: '02',
    title: 'Corporate Photography',
    short: 'Corporate',
    desc: 'Credible, consistent imagery for organisations: executives, teams and the moments that show how your business really works.',
    items: ['Corporate headshots', 'Executive portraits', 'Team photography', 'Corporate events', 'Business and organisational photography'],
    image: photo('AGTECH-586308', 'Two speakers in conversation on stage at the Innovation Fair'),
  },
  {
    id: 'event',
    num: '03',
    title: 'Event Photography',
    short: 'Events',
    desc: 'Discreet, complete coverage of the day as it happens: the speeches, the reactions and the details everyone else misses.',
    items: ['Conferences', 'Church events', 'Campus events', 'Celebrations', 'Special occasions'],
    image: photo('IMG_4341', 'Performer singing on stage at a night event'),
  },
  {
    id: 'birthday',
    num: '04',
    title: 'Birthday & Celebration Photography',
    short: 'Birthdays',
    desc: 'Milestones deserve more than phone pictures. Styled birthday portraits and honest coverage of the celebration itself.',
    items: ['Birthday portraits', 'Personal celebrations', 'Lifestyle photography', 'Special milestone documentation'],
    image: photo('VEEK-387515', 'Birthday portrait of a man in a black cap and hoodie'),
  },
  {
    id: 'church',
    num: '05',
    title: 'Church & Ministry Photography',
    short: 'Church & Ministry',
    desc: 'Respectful photography of worship and ministry: services, conferences and the leaders who carry the vision.',
    items: ['Church services', 'Ministry events', 'Conferences', 'Special church celebrations', 'Ministry and leadership portraits'],
    image: photo('CEPHENOM-898440', 'Man in a blue agbada speaking into a microphone at CE Phenom Church'),
  },
  {
    id: 'lifestyle',
    num: '06',
    title: 'Lifestyle & Creative Photography',
    short: 'Lifestyle & Creative',
    desc: 'Concept-led shoots with room to experiment: styling, colour and story shaped together from the first idea.',
    items: ['Lifestyle portraits', 'Creative concepts', 'Personal projects', 'Editorial-inspired photography'],
    image: photo('IMG_3832', 'Portrait in tinted glasses and a red football shirt'),
  },
];

// What the work is built on (About section).
export const principles = [
  { title: 'Story before spectacle', text: 'Every session starts with what the photographs need to say, then everything else serves that.' },
  { title: 'Emotional connection', text: 'The best frames happen when people forget the camera. I work to earn that trust.' },
  { title: 'Composition', text: 'Lines, layers and negative space, arranged so the eye goes exactly where it should.' },
  { title: 'Authentic expression', text: 'Direction that brings out who you are, never a borrowed pose.' },
  { title: 'Intentional light', text: 'Light chosen and shaped on purpose, from soft window glow to hard studio shadow.' },
  { title: 'Made to last', text: 'Photographs that still mean something years after the moment has passed.' },
];

export const stats = [
  { value: 3, suffix: '+', label: 'Years behind the lens' },
  { value: 30, suffix: '+', label: 'Events covered' },
  { value: 1000, suffix: '+', label: 'Photos delivered' },
];

export const testimonials = [
  {
    quote: '24KL Visuals turned our HOD games into something that looked straight out of a sports network broadcast. Every frame had energy.',
    name: 'Event Committee',
    role: 'CSC HOD Games',
  },
  {
    quote: "They didn't just document Shodeinde Hall Week, they made it feel cinematic. The turnaround time was just as impressive as the quality.",
    name: 'Hall Committee',
    role: 'Shodeinde Hall Week',
  },
  {
    quote: 'The jersey launch photos gave our brand an identity. Sharp, stylish, and exactly the premium look we were going for.',
    name: 'NACOS Executives',
    role: 'NACOS Jersey Launch',
  },
];

export const INSTAGRAM_URL = 'https://instagram.com/24klvisuals';
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xykaaqnn';

// Backdrops for the booking experience and the Let's Connect section.
export const enquiryBackdrop = photo('IMG_8716', '');
export const connectBackdrop = photo('IMG_3903', 'Portrait under neon light at Shodeinde Hall Week');
