# 24KL Visuals — portfolio & Studio CMS

React 19 + Vite + Tailwind CSS 4 + Framer Motion, with Firebase (Firestore, Auth, Storage) for the `/admin` CMS.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server against the production Firebase project |
| `npm run dev:emulators` | Dev server against the local Firebase emulators (`.env.emulators`) |
| `npm run emulators` | Start Auth, Firestore and Storage emulators for the `demo-young24kl` project |
| `npm run seed` | Create emulator test accounts (`scripts/seed-emulators.mjs`); run while emulators are up |
| `npm run build` / `npm run preview` | Production build / serve it locally |
| `npm run lint` | ESLint |
| `npm test` | Security-rules tests + unit tests (starts the emulators; needs Java and `firebase-tools`) |
| `npm run test:unit` | Unit tests only (no emulators) |
| `npm run images` | Regenerate responsive WebP renditions from the JPG masters in `src/assets` |

## Adding photos to the bundled site

1. Drop the full-resolution JPG into `src/assets/`.
2. Run `npm run images` — it writes `public/portfolio/<name>-{640,1280,2048}.webp`, a blur placeholder, and updates `src/data/photo-manifest.json`.
3. Reference it with `photo('<name>', 'alt text')` in `src/data/content.js`.

The JPG masters are never shipped; only the WebP renditions are served, from stable `/portfolio/...` URLs.

## Collections (the portfolio)

The portfolio is built from collections. `src/data/collections.js` sets each collection's title, slug (its address, `/portfolio/<slug>`), category, description, display order, status, and the booking service its "Book a session like this" button opens. The photographs come from the CMS (`/admin`) or from `featuredProjects`; `src/lib/collections.js` matches them by title.

- **CISA OFFLINE, CE PHENOM CHURCH, AG TECH, VEEK BIRTHDAY SHOOT and FRESHERS ORIENTATION** ship with their photographs (`photos` in `collections.js`, masters in `src/assets`, renditions from `npm run images`). A planned collection marked `awaitingPhotos: true` with no photos shows a labelled "Photographs coming soon" placeholder: a designed frame, never a stock or borrowed photo.
- **To add bundled photos:** put the JPGs in `src/assets` with a prefix (e.g. `VEEK-123.jpg`), run `npm run images`, and list them in the collection's `photos`.
- **To add photographs:** in `/admin`, create a project with exactly the same title (for example `AG TECH`) and upload the photos. The placeholder is replaced automatically, the photo count appears, and the first photo becomes the cover unless one is chosen. Each photo's caption and alt text are shown in the gallery and the full-screen viewer.
- A description written in `/admin` takes priority over the draft in `collections.js`. The four descriptions were written from the photographs; review them before launch.
- Set a project's status to `draft` to hide it from the site.
- Only photographs are accepted. The admin refuses other files, and `storage.rules` allows only `image/*` under 25 MB. **Re-deploy `storage.rules`** (or paste them into the Firebase console) for that limit to apply.

## Enquiries

The "Book a session" experience (`src/components/EnquiryExperience.jsx`, logic in `src/lib/enquiry.js`) sends each enquiry to the existing Formspree form (`FORMSPREE_ENDPOINT` in `src/data/content.js`), including the visitor's answers, contact details and preferred contact method. A visitor's answers are kept in `sessionStorage` until the enquiry is sent.

## Built-in projects and the CMS

CSC HOD Games, Shodeinde Hall Week and NACOS Jersey Launch ship with the site (`featuredProjects` in `src/data/content.js`). Until they are imported, `/admin` shows an **Import built-in projects** card. Importing writes them to Firestore (pointing at the `/portfolio/...` photos, so no Storage is needed) and sets `settings/site.featuredImported = true`. From then on the CMS is the only source: edits, reordering and deletions apply to the public site.

## Firebase setup (required for the CMS to work in production)

The repository's rules are **not live until deployed**. As of this change the deployed Firestore rules deny public reads, so CMS collections do not appear on the site, and no Storage bucket exists, so uploads cannot work.

1. **Storage** — Firebase Console → Storage → *Get started*. New default buckets require the Blaze (pay-as-you-go) plan. If the bucket name differs from `young24kl.appspot.com` (newer projects use `young24kl.firebasestorage.app`), set `VITE_FIREBASE_STORAGE_BUCKET`.
2. **Auth** — Authentication → Sign-in method → enable **Email/Password**. Create the administrator account under *Users*. Optionally disable self sign-up (Settings → User actions), which the rules no longer rely on.
3. **Admin allowlist** — Firestore → create collection `admins`, add a document whose **ID is the admin user's UID** (from the Auth users table). Any field is fine, e.g. `email`. Only UIDs listed here can write.
4. **Deploy rules**:
   ```bash
   npx firebase-tools deploy --only firestore:rules,storage --project young24kl
   ```
   Use `--only firestore:rules` until Storage is enabled.
   Storage rules read `/admins` from Firestore; the first deploy asks to grant Storage that permission — accept it.

## Hosting

The app is a single-page app: `/admin` must be rewritten to `index.html`. `vercel.json` (Vercel) and `public/_redirects` (Netlify) are included. For Firebase Hosting add a `hosting` block with `"rewrites": [{ "source": "**", "destination": "/index.html" }]`.

Set `VITE_SITE_URL` (e.g. `https://young24kl.com`) in the host's build settings so Open Graph previews use an absolute image URL; WhatsApp and Instagram ignore relative ones.

## Access model

Firebase Auth proves identity; the `/admins/{uid}` document grants permission. The admin UI checks the allowlist only to show the right screen. `firestore.rules` and `storage.rules` enforce it server-side, so editing client code cannot grant access. The Firebase web config in `src/firebase.js` is a public identifier, not a secret.
