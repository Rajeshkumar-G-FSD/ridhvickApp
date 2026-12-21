'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { brands } from '../../lib/brands';
import { useSiteData } from '../../lib/siteData';
import SmartImage from '../../components/SmartImage';

const CARD_SIZES = '(max-width: 560px) 100vw, (max-width: 850px) 50vw, 400px';

export default function Catalogue() {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('All brands');
  const data = useSiteData();

  // Each category shows its uploaded images; categories with no uploads show one starter tile.
  const items = useMemo(() => {
    const out = [];
    const used = new Set();
    for (const b of brands) {
      const cover = data.images['brand-' + b.slug] || b.image;
      for (const cat of b.products) {
        const uploads = data.products.filter((p) => p.brand === b.name && p.category === cat);
        if (uploads.length) {
          uploads.forEach((p) => {
            used.add(p.id);
            out.push({ id: p.id, name: p.name || cat, brand: b.name, category: cat, label: p.name && p.name !== cat ? cat : b.category, image: p.imageUrl });
          });
        } else {
          out.push({ id: b.slug + '-' + cat, name: cat, brand: b.name, category: cat, label: b.category, image: cover });
        }
      }
    }
    data.products.filter((p) => !used.has(p.id)).forEach((p) => out.push({ id: p.id, name: p.name, brand: p.brand, category: p.category, label: p.category, image: p.imageUrl }));
    return out;
  }, [data]);

  const filtered = useMemo(() => items.filter((p) => (brand === 'All brands' || p.brand === brand) && `${p.name} ${p.category} ${p.label} ${p.brand}`.toLowerCase().includes(query.toLowerCase())), [items, brand, query]);

  return (
    <>
      <section className="page-hero"><div className="container"><div className="crumb">Home　›　Product Catalogue</div><h1>Product Catalogue</h1><p>Browse apparel and fabric categories across all six RIDHVICK APPARELS brands. Share your requirements for bulk pricing and customisation.</p><a className="btn" href="/catalogues/ridhvick-product-catalogue.pdf" download>↓ Download Catalogue PDF</a></div></section>
      <section className="section">
        <div className="container">
          <div className="filters">
            <input placeholder="Search products, categories or brands…" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select value={brand} onChange={(e) => setBrand(e.target.value)}><option>All brands</option>{brands.map((b) => <option key={b.name}>{b.name}</option>)}</select>
          </div>
          <p style={{ color: '#637087', fontSize: 13 }}>{filtered.length} catalogue entries</p>
          <div className="product-grid">
            {filtered.map((p) => (
              <div className="product-card" key={p.id}>
                {data.loaded ? <SmartImage className="media" src={p.image} alt={p.name} sizes={CARD_SIZES} /> : <div className="media img-missing loading" aria-hidden="true" />}
                <div className="card-body">
                  <small style={{ color: '#1477c9', fontWeight: 800 }}>{p.brand}</small>
                  <h3>{p.name}</h3>
                  <p>{p.label || 'Custom apparel solutions'}</p>
                  <p style={{ marginTop: 12 }}><Link className="arrowlink" href={'/contact?brand=' + p.brand + '&product=' + encodeURIComponent(p.name)}>Request Bulk Quote →</Link></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
