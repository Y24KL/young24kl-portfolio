import { describe, expect, it } from 'vitest';
import { buildCollections, collectionCategories, findBySlug, isInPreparation, slugFromPath, slugify } from '../src/lib/collections';
import { fromCmsDoc } from '../src/lib/projects';
import { plannedCollections } from '../src/data/collections';

const planned = [
  { title: 'CISA OFFLINE', slug: 'cisa-offline', category: 'Events', description: 'Planned copy', order: 1, status: 'published', awaitingPhotos: true },
  { title: 'AG TECH', slug: 'ag-tech', category: 'Corporate', description: 'AG copy', order: 2, status: 'published', awaitingPhotos: true },
  { title: 'CSC HOD GAMES', slug: 'csc-hod-games', category: 'Sports', description: 'Sports copy', order: 3, status: 'published', awaitingPhotos: false },
];
const img = (id) => ({ id, type: 'image', src: `/${id}.webp`, alt: id });
const builtIn = { id: 'featured-csc', source: 'featured', title: 'CSC HOD GAMES', category: 'Sports', description: '', media: [img('a'), img('b')] };

describe('slugs', () => {
  it('makes readable, URL-safe slugs', () => {
    expect(slugify('CE PHENOM CHURCH')).toBe('ce-phenom-church');
    expect(slugify('Church & Ministry')).toBe('church-and-ministry');
    expect(slugify('  ')).toBe('collection');
  });
  it('reads collection slugs from /portfolio/<slug> paths only', () => {
    expect(slugFromPath('/portfolio/ag-tech')).toBe('ag-tech');
    expect(slugFromPath('/portfolio/ag-tech/')).toBe('ag-tech');
    expect(slugFromPath('/admin')).toBeNull();
    expect(slugFromPath('/')).toBeNull();
  });
});

describe('buildCollections', () => {
  it('shows planned collections in order, in preparation until they have photos', () => {
    const list = buildCollections(planned, [builtIn]);
    expect(list.map((c) => c.slug)).toEqual(['cisa-offline', 'ag-tech', 'csc-hod-games']);
    const cisa = findBySlug(list, 'cisa-offline');
    expect(isInPreparation(cisa)).toBe(true);
    expect(cisa.cover).toBeNull();
    expect(cisa.description).toBe('Planned copy');
  });

  it('fills a planned collection with the photos of a matching built-in project', () => {
    const csc = findBySlug(buildCollections(planned, [builtIn]), 'csc-hod-games');
    expect(csc.photos.map((p) => p.id)).toEqual(['a', 'b']);
    expect(csc.cover.id).toBe('a');
    expect(csc.description).toBe('Sports copy');
  });

  it('lets a CMS collection with the same name replace the placeholder (case-insensitive)', () => {
    const cms = fromCmsDoc('doc1', {
      title: 'cisa offline',
      description: 'From the admin',
      images: [{ id: 'm1', url: 'https://x/1.jpg', type: 'image', caption: 'Opening keynote' }],
    });
    const cisa = findBySlug(buildCollections(planned, [builtIn, cms]), 'cisa-offline');
    expect(isInPreparation(cisa)).toBe(false);
    expect(cisa.photos[0]).toMatchObject({ src: 'https://x/1.jpg', caption: 'Opening keynote' });
    expect(cisa.description).toBe('From the admin');
    expect(cisa.title).toBe('CISA OFFLINE');
  });

  it('never shows videos, and hides drafts', () => {
    const cms = fromCmsDoc('doc2', {
      title: 'Night Market',
      images: [{ url: 'https://x/v.mp4', type: 'video' }, { url: 'https://x/2.jpg', type: 'image' }],
    });
    const draft = fromCmsDoc('doc3', { title: 'Secret', status: 'draft', images: [{ url: 'https://x/3.jpg', type: 'image' }] });
    const list = buildCollections(planned, [cms, draft]);
    const market = findBySlug(list, 'night-market');
    expect(market.photos.map((p) => p.src)).toEqual(['https://x/2.jpg']);
    expect(findBySlug(list, 'secret')).toBeNull();
  });

  it('drops copy-only entries whose project was deleted, keeps placeholders', () => {
    const list = buildCollections(planned, []);
    expect(list.map((c) => c.slug)).toEqual(['cisa-offline', 'ag-tech']);
  });

  it('keeps slugs unique', () => {
    const a = fromCmsDoc('x1', { title: 'Same', images: [{ url: 'https://x/a.jpg' }] });
    const b = fromCmsDoc('x2', { title: 'same!', images: [{ url: 'https://x/b.jpg' }] });
    expect(buildCollections([], [a, b]).map((c) => c.slug)).toEqual(['same', 'same-2']);
  });

  it('derives filter categories', () => {
    expect(collectionCategories(buildCollections(planned, [builtIn]))).toEqual(['Events', 'Corporate', 'Sports']);
  });
});

describe('the real collection list', () => {
  it('has the requested collections first, each with its photographs', () => {
    const list = buildCollections(plannedCollections, []);
    expect(list.slice(0, 5).map((c) => c.title)).toEqual(['CISA OFFLINE', 'CE PHENOM CHURCH', 'AG TECH', 'VEEK BIRTHDAY SHOOT', 'FRESHERS ORIENTATION']);
    // All five ship with their photographs.
    expect(list[0].photos).toHaveLength(15);
    expect(list[0].cover.id).toBe('CISA-1075740');
    expect(list.find((c) => c.slug === 'ag-tech').photos).toHaveLength(6);
    expect(list.find((c) => c.slug === 'ce-phenom-church').photos).toHaveLength(8);
    expect(list.find((c) => c.slug === 'veek-birthday-shoot').photos).toHaveLength(7);
    expect(list.find((c) => c.slug === 'freshers-orientation').photos).toHaveLength(10);
    expect(list.filter(isInPreparation)).toEqual([]);
  });
});

describe('bundled photographs', () => {
  const entry = { ...planned[0], photos: [img('x'), img('y')] };
  it('fill a planned collection that has no matching project', () => {
    const [c] = buildCollections([entry], []);
    expect(c.photos.map((p) => p.id)).toEqual(['x', 'y']);
    expect(c.cover.id).toBe('x');
    expect(c.source).toBe('bundled');
  });
  it('give way to a CMS project with the same title', () => {
    const cms = fromCmsDoc('c9', { title: 'Cisa Offline', images: [{ id: 'm1', url: 'https://x/1.jpg', type: 'image' }] });
    const [c] = buildCollections([entry], [cms]);
    expect(c.photos.map((p) => p.id)).toEqual(['m1']);
  });
});
