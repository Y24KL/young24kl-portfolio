import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Collections from './components/Collections';
import CollectionView from './components/CollectionView';
import FilmStrip from './components/FilmStrip';
import Services from './components/Services';
import Testimonials from './components/Testimonials';
import Connect from './components/Connect';
import EnquiryExperience from './components/EnquiryExperience';
import Footer from './components/Footer';
import Preloader from './components/Preloader';
import Cursor from './components/Cursor';

import { featuredProjects } from './data/content';
import { plannedCollections } from './data/collections';
import { fromCmsDoc, mergeProjects } from './lib/projects';
import { buildCollections, findBySlug, slugFromPath } from './lib/collections';
import { EnquiryContext } from './lib/enquiryContext';

const SITE_TITLE = document.title;

const PRELOADER_KEY = 'y24kl-intro-seen';

// The intro plays once per browser session and never longer than ~0.9s, so
// returning visitors and deep links get straight to the content.
function useIntro() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem(PRELOADER_KEY) && !window.location.hash && !slugFromPath(window.location.pathname);
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      setVisible(false);
      try { sessionStorage.setItem(PRELOADER_KEY, '1'); } catch { /* storage unavailable */ }
    }, 900);
    return () => clearTimeout(t);
  }, [visible]);
  return visible;
}

// Live CMS projects (and the site settings flag) from Firestore. The SDK is
// loaded after first paint so it never delays the hero.
function useCmsProjects() {
  const [state, setState] = useState({ status: 'loading', projects: [], featuredImported: false });

  useEffect(() => {
    const unsubscribers = [];
    let cancelled = false;
    const fail = (error) => {
      console.error('Could not load CMS projects:', error);
      if (!cancelled) setState((s) => ({ ...s, status: 'error' }));
    };

    Promise.all([import('./firebase'), import('firebase/firestore')])
      .then(([{ db }, { collection, doc, onSnapshot, orderBy, query }]) => {
        if (cancelled) return;
        let projects = null;
        let settings = null;
        // Only report "ready" once both have arrived, so built-in projects
        // never flash before the CMS copies replace them.
        const publish = () => {
          if (projects && settings) setState({ status: 'ready', projects, featuredImported: settings.featuredImported === true });
        };
        unsubscribers.push(
          onSnapshot(
            query(collection(db, 'projects'), orderBy('createdAt', 'asc')),
            (snapshot) => { projects = snapshot.docs.map((d) => fromCmsDoc(d.id, d.data())); publish(); },
            fail
          ),
          onSnapshot(
            doc(db, 'settings', 'site'),
            (snap) => { settings = snap.data() || {}; publish(); },
            // Older rules without /settings: behave as "not imported".
            () => { settings = {}; publish(); }
          )
        );
      })
      .catch(fail);

    return () => {
      cancelled = true;
      unsubscribers.forEach((u) => u());
    };
  }, []);

  return state;
}

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gold-light/80" />;
};

const BackToTop = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 1200);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#home"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-ink/70 text-bone shadow-lg backdrop-blur-xl transition-colors hover:border-gold-pale hover:text-gold-light"
          aria-label="Back to top"
        >
          <ArrowUp className="h-5 w-5" />
        </motion.a>
      )}
    </AnimatePresence>
  );
};

// /portfolio/<slug> opens that collection over the home page. Opening pushes
// a history entry, so the browser back button closes it; deep links work too
// (vercel.json and public/_redirects serve index.html for every path).
function useCollectionRoute() {
  const [slug, setSlug] = useState(() => slugFromPath(window.location.pathname));
  useEffect(() => {
    const onPop = () => setSlug(slugFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const open = useCallback((next, replace = false) => {
    const url = `/portfolio/${next}`;
    if (replace && slugFromPath(window.location.pathname)) history.replaceState({ collection: next, pushed: history.state?.pushed }, '', url);
    else history.pushState({ collection: next, pushed: true }, '', url);
    setSlug(next);
  }, []);
  const close = useCallback(() => {
    // Opened from this page: go back. Arrived by a shared link: replace with the portfolio.
    if (history.state?.pushed) history.back();
    else {
      history.replaceState(null, '', '/#portfolio');
      setSlug(null);
      requestAnimationFrame(() => document.getElementById('portfolio')?.scrollIntoView());
    }
  }, []);
  return { slug, open, close };
}

const Portfolio = () => {
  const intro = useIntro();
  const cms = useCmsProjects();
  const collections = useMemo(
    () => buildCollections(plannedCollections, mergeProjects(featuredProjects, cms.projects, { featuredImported: cms.featuredImported })),
    [cms.projects, cms.featuredImported]
  );
  const route = useCollectionRoute();
  const current = route.slug ? findBySlug(collections, route.slug) : null;
  const next = current ? collections[(collections.indexOf(current) + 1) % collections.length] : null;

  // Unknown collection address once everything has loaded: back to the portfolio.
  const { slug, close } = route;
  useEffect(() => {
    if (slug && !current && cms.status !== 'loading') close();
  }, [slug, current, cms.status, close]);

  useEffect(() => {
    document.title = current ? `${current.title} | 24KL Visuals Photography` : SITE_TITLE;
  }, [current]);

  const [enquiry, setEnquiry] = useState(null); // null | { service, skipWelcome }
  const enquiryApi = useMemo(() => ({
    openEnquiry: (service, { skipWelcome = false } = {}) =>
      setEnquiry({ service: typeof service === 'string' ? service : undefined, skipWelcome }),
  }), []);

  return (
    <EnquiryContext.Provider value={enquiryApi}>
      <div className="min-h-screen overflow-x-clip bg-ink font-sans text-bone">
        <Preloader visible={intro} />
        <div className="grain-overlay" aria-hidden />
        <ScrollProgress />
        <Navbar />

        <main>
          <Hero />
          <About />
          <Collections collections={collections} status={cms.status} onOpen={route.open} />
          <FilmStrip />
          <Services />
          <Testimonials />
          <Connect />
        </main>

        <Footer />
        <BackToTop />
        <Cursor />

        <AnimatePresence>
          {current && <CollectionView key={current.slug} collection={current} next={next !== current ? next : null} onClose={route.close} onOpen={route.open} />}
        </AnimatePresence>
        <AnimatePresence>
          {enquiry && <EnquiryExperience initialService={enquiry.service} skipWelcome={enquiry.skipWelcome} onClose={() => setEnquiry(null)} />}
        </AnimatePresence>
      </div>
    </EnquiryContext.Provider>
  );
};

export default Portfolio;
