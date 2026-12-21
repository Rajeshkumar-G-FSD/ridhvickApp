'use client';
import Link from 'next/link';
import SmartImage from './SmartImage';
import { brands } from '../lib/brands';
import { useSiteData } from '../lib/siteData';

const CARD_SIZES = '(max-width: 560px) 100vw, (max-width: 850px) 50vw, 400px';
const GALLERY_SIZES = '(max-width: 560px) 50vw, (max-width: 850px) 33vw, 300px';

export default function BrandProducts({ slug }) {
  const brand = brands.find((b) => b.slug === slug);
  const data = useSiteData();
  const cover = data.images['brand-' + brand.slug] || brand.image;
  const uploads = data.products.filter((p) => p.brand === brand.name);

  return (
    <>
      <div className="product-grid">
        {brand.products.map((cat) => {
          const inCat = uploads.filter((p) => p.category === cat);
          return (
            <div className="product-card" key={cat}>
              {data.loaded
                ? <SmartImage className="media" src={inCat[0]?.imageUrl || cover} alt={cat} sizes={CARD_SIZES} />
                : <div className="media img-missing loading" aria-hidden="true" />}
              <div className="card-body">
                <h3>{cat}</h3>
                <p>{brand.category} · {inCat.length ? `${inCat.length} photo${inCat.length > 1 ? 's' : ''}` : 'Custom options available'}</p>
                <p style={{ marginTop: 12 }}>
                  <Link className="arrowlink" href={'/contact?brand=' + brand.name + '&product=' + encodeURIComponent(cat)}>Enquire about this product →</Link>
                </p>
              </div>
            </div>
          );
        })}
      </div>
      {uploads.length > 0 && (
        <>
          <div className="section-head" style={{ marginTop: 50 }}>
            <h2>{brand.name} Product Gallery</h2>
          </div>
          <div className="gallery-grid">
            {uploads.map((p) => (
              <a className="gallery-item" key={p.id} href={p.imageUrl} target="_blank" rel="noreferrer">
                <SmartImage className="media" src={p.imageUrl} alt={p.name} sizes={GALLERY_SIZES} />
                <span><b>{p.name}</b>{p.name !== p.category && <small>{p.category}</small>}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );
}
