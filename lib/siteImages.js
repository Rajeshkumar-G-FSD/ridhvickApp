import { brands } from './brands';

export const HERO_IMAGE = 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1400&q=90';
export const MANUFACTURING_IMAGE = 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=1200&q=85';

// Each slot is one document in the Firestore "siteImages" collection; the slot id is the document ID.
export const siteImageSlots = [
  { id: 'home-hero', label: 'Homepage banner', fallback: HERO_IMAGE },
  { id: 'manufacturing', label: 'Manufacturing page', fallback: MANUFACTURING_IMAGE },
  ...brands.map((b) => ({ id: 'brand-' + b.slug, label: `${b.name} brand cover`, fallback: b.image })),
];

export const slotFallback = (id) => siteImageSlots.find((s) => s.id === id)?.fallback;
