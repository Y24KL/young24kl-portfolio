import { photo } from '../lib/media';

// Portfolio collections: editorial copy and order. Photographs come from the
// built-in projects (content.js) or from /admin, matched by title.
//
// ADDING PHOTOGRAPHS TO A COLLECTION (either way works):
//  - In /admin: create a collection with exactly the same title (for example
//    "CISA OFFLINE") and upload the photos. They replace the placeholder here
//    automatically; nothing in this file needs to change.
//  - In code: copy the originals into src/assets, run `npm run images`, add a
//    project with this title and `media: [photo('FILE_NAME', 'Alt text'), …]`
//    to `featuredProjects` in content.js.
//
// Fields:
//  title           must match the project title in /admin (case is ignored)
//  slug            the address: /portfolio/<slug>
//  category        used by the portfolio filter
//  description     short editorial description (a description set in /admin wins)
//  order           position in the portfolio
//  status          'published' or 'draft' (drafts are hidden)
//  awaitingPhotos  true: show the collection as "in preparation" until it has
//                  photographs. false: only show it once a project with this
//                  title exists.
//  coverId         optional: id of the photo to use as cover (defaults to the first)
//  service         the booking-experience service offered as "Book a session like this"
//  photos          optional: photographs bundled with the site (src/assets, then
//                  `npm run images`). Shown unless a CMS project with the same
//                  title supplies its own.

// Bundled photographs: src/assets/<PREFIX>-<number>.jpg, processed by `npm run images`.
const bundled = (prefix) => (n, alt, caption = '') => ({ ...photo(`${prefix}-${n}`, alt), caption });
const cisa = bundled('CISA');
const agTech = bundled('AGTECH');
const cePhenom = bundled('CEPHENOM');
const veek = bundled('VEEK');
const freshers = bundled('FRESHERS');

export const plannedCollections = [
  {
    title: 'CISA OFFLINE',
    slug: 'cisa-offline',
    service: 'event',
    category: 'Events',
    // Draft copy: review and replace with the details of the shoot.
    description:
      'An afternoon offline with the Computing and Informatics Students’ Association: board games on the lawn, friendly rivalries, and portraits of the people who gave the day its character.',
    order: 1,
    status: 'published',
    awaitingPhotos: true,
    photos: [
      cisa(1075740, 'Two friends embracing in front of the CISA Offline banner', 'Friends in front of the CISA Offline banner.'),
      cisa(1075736, 'Students gathered on the lawn for games at CISA Offline', 'The lawn, decorated and full.'),
      cisa(1075748, 'Students playing Ludo on a white mat', 'A tense game of Ludo.'),
      cisa(1075747, 'Group of students sitting together on concrete stairs', 'Group portrait on the stairs.'),
      cisa(1075726, 'Student in a white shirt and tie holding up a phone', ''),
      cisa(1075744, 'Two students concentrating on a console game while friends watch', 'Console games, with an audience.'),
      cisa(1075698, 'Smiling student in a pink top holding up both hands', ''),
      cisa(1075696, 'Overhead view of students playing board games on the lawn', 'Scrabble, Jenga and Ludo from above.'),
      cisa(1075707, 'Portrait of a smiling student in a grey bucket hat', ''),
      cisa(1075703, 'Portrait of a student in sunglasses and a patterned dress', ''),
      cisa(1075699, 'Student in a brown hijab giving a thumbs up', ''),
      cisa(1075710, 'Student in a bucket hat laughing while carrying a ribbon roll', 'Setting up before the guests arrive.'),
      cisa(1075708, 'Student in an argyle vest turning towards the camera', ''),
      cisa(1075745, 'Two students seated, watching the games', ''),
      cisa(1075735, 'Wide view of the CISA Offline gathering under the decorated walkway', ''),
    ],
  },
  {
    title: 'CE PHENOM CHURCH',
    slug: 'ce-phenom-church',
    service: 'church',
    category: 'Church & Ministry',
    description:
      'A special service at CE Phenom Church: friends in their best whites at the photo wall, and words shared from the pulpit beneath warm gold drapes.',
    order: 2,
    status: 'published',
    awaitingPhotos: true,
    photos: [
      cePhenom(898440, 'Man in a blue and white agbada smiling as he speaks into a microphone', 'Joy at the microphone.'),
      cePhenom(898425, 'Two men in white posing in front of the photo wall', 'Friends at the photo wall.'),
      cePhenom(898495, 'Woman in black laughing as she speaks at a glass pulpit', ''),
      cePhenom(898260, 'Man in a cream agbada speaking from the glass pulpit', 'A word from the pulpit.'),
      cePhenom(898424, 'Woman in a striped white shirt waving outside the church', ''),
      cePhenom(898373, 'Woman with blonde hair adjusting her sunglasses in front of the photo wall', ''),
      cePhenom(898399, 'Smiling man in a burgundy shirt and striped tie in front of the photo wall', ''),
      cePhenom(898571, 'Smiling man in white making a peace sign outdoors', ''),
    ],
  },
  {
    title: 'AG TECH',
    slug: 'ag-tech',
    service: 'corporate',
    category: 'Corporate',
    description:
      'At the Innovation Fair: an on-stage conversation in front of the green wall, and a walk through the exhibition floor meeting the teams behind each stand.',
    order: 3,
    status: 'published',
    awaitingPhotos: true,
    photos: [
      agTech(586312, 'Speaker in a gold cap gesturing as he talks on stage', 'Mid-thought, on stage.'),
      agTech(586308, 'Two speakers in black agbada seated in front of the Innovation Fair wall', 'A conversation in front of the Innovation Fair wall.'),
      agTech(586309, 'Speaker explaining with both hands while the other listens', ''),
      agTech(586304, 'The younger speaker answering a question, phone in hand', ''),
      agTech(586319, 'A guest listening as an exhibitor explains the Flow Research stand', 'On the exhibition floor.'),
      agTech(586289, 'Guests talking with an exhibitor between rows of booths', ''),
    ],
  },
  {
    title: 'VEEK BIRTHDAY SHOOT',
    slug: 'veek-birthday-shoot',
    service: 'birthday',
    category: 'Birthday',
    description:
      'A birthday portrait session outdoors: an ivy wall, a concrete pillar and a black hoodie, with moods that move from playful to hushed.',
    order: 4,
    status: 'published',
    awaitingPhotos: true,
    photos: [
      veek(387514, 'Black and white portrait of a man in a cap holding a finger to his lips', 'Hushed, in black and white.'),
      veek(387515, 'Man in a black cap and hoodie holding a finger to his lips against green foliage', ''),
      veek(387511, 'Profile portrait of a man in a hood and cap against an ivy wall', 'Profile against the ivy.'),
      veek(387510, 'Man in a black hoodie leaning on a concrete pillar with arms folded', ''),
      veek(387512, 'Profile portrait in a hood and cap, in muted tones', ''),
      veek(387509, 'Man leaning on a concrete pillar, glancing to the side', ''),
      veek(387513, 'Smiling man in a black cap and hoodie in front of an ivy wall', ''),
    ],
  },
  {
    title: 'FRESHERS ORIENTATION',
    slug: 'freshers-orientation',
    service: 'event',
    category: 'Events',
    description:
      'A freshers’ orientation: speakers and panellists at the microphone, questions from a full room, and everyone together under the banner at the end.',
    order: 5,
    status: 'published',
    awaitingPhotos: true,
    photos: [
      freshers(11292, 'Woman in a lilac hijab speaking into a microphone on a panel', 'On the panel.'),
      freshers(11290, 'Speaker in a blue T-shirt presenting with a microphone beside a screen', ''),
      freshers(11300, 'Woman in a patterned blouse and glasses speaking into a microphone', ''),
      freshers(11297, 'Man in a maroon T-shirt gesturing as he speaks into a microphone', ''),
      freshers(11299, 'Student in a yellow palm-print shirt asking a question from a full room', 'A question from the floor.'),
      freshers(11291, 'Man in a denim jacket and tie raising a hand as he speaks', ''),
      freshers(11296, 'Man in glasses and a light blue shirt holding a microphone', ''),
      freshers(11293, 'Two guests listening from their seats', 'Listening closely.'),
      freshers(8913, 'Man in a tan kaftan seated with his hand at his chin', ''),
      freshers(11288, 'Group photo of speakers and organisers in front of the Freshers Orientation banner', 'Together under the banner.'),
    ],
  },

  // Earlier work that ships with the site. These only add copy and order.
  {
    title: 'NACOS JERSEY LAUNCH',
    slug: 'nacos-jersey-launch',
    service: 'lifestyle',
    category: 'Campaign',
    description:
      'Low-key studio light, deep shadow and a new jersey. A launch campaign built on strong silhouettes and stronger attitude.',
    order: 6,
    status: 'published',
    awaitingPhotos: false,
  },
  {
    title: 'SHODEINDE HALL WEEK',
    slug: 'shodeinde-hall-week',
    service: 'event',
    category: 'Events',
    description:
      'A week of campus life after dark: neon, laughter and portraits of the people who made the hall feel like home.',
    order: 7,
    status: 'published',
    awaitingPhotos: false,
  },
  {
    title: 'CSC HOD GAMES',
    slug: 'csc-hod-games',
    service: 'event',
    category: 'Sports',
    description:
      'Courtside at the CSC HOD Games. Speed, contact and concentration, frozen at the decisive instant.',
    order: 8,
    status: 'published',
    awaitingPhotos: false,
  },
];
