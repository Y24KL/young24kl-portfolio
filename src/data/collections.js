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

export const plannedCollections = [
  {
    title: 'CISA OFFLINE',
    slug: 'cisa-offline',
    service: 'event',
    category: 'Events',
    // Draft copy: review and replace with the details of the shoot.
    description:
      'A gathering photographed as it unfolded: the conversations, the energy in the room and the people who gave the day its character.',
    order: 1,
    status: 'published',
    awaitingPhotos: true,
  },
  {
    title: 'CE PHENOM CHURCH',
    slug: 'ce-phenom-church',
    service: 'church',
    category: 'Church & Ministry',
    description:
      'Worship, fellowship and the quiet moments in between. A record of a church family gathered with purpose.',
    order: 2,
    status: 'published',
    awaitingPhotos: true,
  },
  {
    title: 'AG TECH',
    slug: 'ag-tech',
    service: 'corporate',
    category: 'Corporate',
    description:
      'Corporate photography for AG Tech: the people behind the work, photographed with clarity and quiet confidence.',
    order: 3,
    status: 'published',
    awaitingPhotos: true,
  },
  {
    title: 'VEEK BIRTHDAY SHOOT',
    slug: 'veek-birthday-shoot',
    service: 'birthday',
    category: 'Birthday',
    description:
      'A birthday portrait session: personality, style and a milestone worth remembering, framed with intention.',
    order: 4,
    status: 'published',
    awaitingPhotos: true,
  },

  // Earlier work that ships with the site. These only add copy and order.
  {
    title: 'NACOS JERSEY LAUNCH',
    slug: 'nacos-jersey-launch',
    service: 'lifestyle',
    category: 'Campaign',
    description:
      'Low-key studio light, deep shadow and a new jersey. A launch campaign built on strong silhouettes and stronger attitude.',
    order: 5,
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
    order: 6,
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
    order: 7,
    status: 'published',
    awaitingPhotos: false,
  },
];
