'use client';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import albums from '@/data/albums.json';
import Hero from '@/components/Hero';
import Cover from '@/components/Cover';
import AlbumModal from '@/components/AlbumModal';

const DEFAULT = { accent: '#7c6cf0', accent2: '#f59ec0', on: '#ffffff' };
const years = [...new Set(albums.map((a) => a.year))].sort();
const field = 'rounded-full border border-current/30 bg-transparent px-4 py-2 text-sm';

export default function Page() {
  const [dark, setDark] = useState(false);
  const [q, setQ] = useState('');
  const [year, setYear] = useState('all');
  const [ver, setVer] = useState('all');
  const [open, setOpen] = useState(null);
  const [era, setEra] = useState(null);

  useEffect(() => {
    const s = localStorage.getItem('theme');
    setDark(s ? s === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  }, []);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => {
    const p = era || DEFAULT, s = document.documentElement.style;
    s.setProperty('--accent', p.accent); s.setProperty('--accent2', p.accent2); s.setProperty('--on', p.on);
  }, [era]);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return albums.filter((a) =>
      (year === 'all' || a.year === +year) && (ver === 'all' || a.version === ver) &&
      (!n || [a.title, a.era, String(a.year), ...a.songs.map((s) => s.title)].join(' ').toLowerCase().includes(n)));
  }, [q, year, ver]);

  const choose = (a) => { setEra(a); setOpen(a); };

  return (
    <MotionConfig reducedMotion="user">
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-4 sm:px-12">
        <span className="font-serif text-xl">Eras</span>
        <div className="flex gap-2">
          {era && <button onClick={() => setEra(null)} className={field}>Reset colors</button>}
          <button onClick={() => setDark(!dark)} aria-pressed={dark} className={field}>{dark ? 'Light' : 'Dark'} mode</button>
        </div>
      </header>

      <main>
        <Hero />
        <section id="albums" className="mx-auto max-w-6xl px-6 py-24 sm:px-12">
          <h2 className="font-serif text-4xl sm:text-5xl">Discography</h2>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 flex flex-wrap gap-3">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search albums, eras, songs" aria-label="Search" className={`${field} min-w-[16rem] flex-1`} />
            <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by year" className={field}>
              <option value="all">All years</option>{years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select value={ver} onChange={(e) => setVer(e.target.value)} aria-label="Filter by version" className={field}>
              <option value="all">All versions</option><option>Original</option><option>Taylor's Version</option>
            </select>
          </form>
          <p className="sr-only" aria-live="polite">{list.length} albums shown</p>

          <ul className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4" style={{ perspective: 1000 }}>
            {list.map((a, i) => (
              <motion.li key={a.id} layout initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.6, delay: (i % 4) * 0.06 }}>
                <motion.button onClick={() => choose(a)} aria-label={`${a.title}, ${a.era} era, ${a.year}. Open album`}
                  initial={{ boxShadow: `0 8px 18px -12px ${a.accent}55` }}
                  whileHover={{ y: -8, rotateX: 4, rotateY: -4, boxShadow: `0 28px 50px -14px ${a.accent}` }} whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }} className="block w-full rounded-xl text-left">
                  <Cover album={a} priority={i < 4} />
                  <div className="mt-3 h-1.5 w-12 rounded-full" style={{ background: a.accent }} />
                  <p className="mt-2 font-serif text-lg leading-tight">{a.title}</p>
                  <p className="text-sm opacity-60">{a.year}{a.version !== 'Original' ? ` · ${a.version}` : ''}</p>
                </motion.button>
              </motion.li>
            ))}
          </ul>
          {!list.length && <p className="mt-12 opacity-70">Nothing matches. Clear the search or choose "All years".</p>}
        </section>
      </main>

      <footer className="px-6 py-12 text-center text-sm opacity-70">Fan-made tribute website. Not affiliated with Taylor Swift or her label.</footer>
      <AnimatePresence>{open && <AlbumModal key={open.id} album={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </MotionConfig>
  );
                                            }
