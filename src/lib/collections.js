// Portfolio collections: the single shape every gallery component renders.
//
// A collection comes from one of three places, merged by title:
//   1. Planned collections in src/data/collections.js. They hold the editorial
//      copy and can exist before any photograph does (shown as "in preparation").
//   2. Built-in projects that ship with the site (src/data/content.js).
//   3. Projects created in the /admin CMS (Firestore).
// A built-in or CMS project whose title matches a planned collection supplies
// that collection's photographs, so adding photos in /admin under the same
// name replaces the placeholder automatically. Pure functions, covered by
// tests/collections.test.js.
import { normalizeTitle } from './projects';

export const slugify = (title) =>
  String(title ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'collection';

// Photographs only: the portfolio is a photography portfolio, so any other
// media an older CMS document may hold is not shown.
const photosOf = (project) =>
  (project?.media ?? [])
    .filter((m) => m && m.type !== 'video' && m.src)
    .map((m) => ({ ...m, caption: m.caption || '' }));

function fromProject(project, planned) {
  const photos = photosOf(project);
  const cover = planned?.cover || photos.find((p) => p.id === planned?.coverId) || photos[0] || null;
  return {
    key: project?.key || project?.id || planned?.slug,
    slug: planned?.slug || slugify(project.title),
    title: planned?.title || project.title,
    category: planned?.category || project?.category || '',
    description: project?.description || planned?.description || '',
    cover,
    photos,
    order: planned?.order,
    service: planned?.service || '',
    status: project?.status === 'draft' ? 'draft' : planned?.status || 'published',
    source: project ? project.source || 'featured' : 'planned',
  };
}

// planned: entries from data/collections.js; projects: mergeProjects() output.
// Planned collections come first in their `order`, then the remaining
// projects in their existing order. Drafts are never returned.
export function buildCollections(planned, projects) {
  const byTitle = new Map(projects.map((p) => [normalizeTitle(p.title), p]));
  const used = new Set();

  const first = [...planned]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .flatMap((entry) => {
      const match = byTitle.get(normalizeTitle(entry.title));
      // Entries without `awaitingPhotos` only add copy to an existing project:
      // if that project was deleted in /admin, the collection goes too.
      if (!match && !entry.awaitingPhotos) return [];
      if (match) {
        used.add(match);
        return [fromProject(match, entry)];
      }
      // Photographs bundled with the planned entry, until /admin supplies its own.
      const bundled = entry.photos?.length ? { id: entry.slug, title: entry.title, media: entry.photos, source: 'bundled' } : null;
      return [fromProject(bundled, entry)];
    });

  const rest = projects.filter((p) => !used.has(p)).map((p) => fromProject(p));

  const all = [...first, ...rest].filter((c) => c.status !== 'draft');
  // Slugs must be unique for /portfolio/<slug> links.
  const seen = new Map();
  return all.map((c) => {
    const n = seen.get(c.slug) ?? 0;
    seen.set(c.slug, n + 1);
    return n ? { ...c, slug: `${c.slug}-${n + 1}` } : c;
  });
}

export const isInPreparation = (collection) => collection.photos.length === 0;

export const countLabel = (c) =>
  isInPreparation(c) ? 'Coming soon' : `${String(c.photos.length).padStart(2, '0')} photograph${c.photos.length === 1 ? '' : 's'}`;

export const findBySlug = (collections, slug) => collections.find((c) => c.slug === slug) || null;

export const collectionCategories = (collections) =>
  [...new Set(collections.map((c) => c.category).filter(Boolean))];

// "/portfolio/cisa-offline" → "cisa-offline"; anything else → null.
export function slugFromPath(pathname) {
  const m = /^\/portfolio\/([a-z0-9-]+)\/?$/.exec(pathname || '');
  return m ? m[1] : null;
}
