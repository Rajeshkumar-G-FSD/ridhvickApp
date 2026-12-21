'use client';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';

const EMPTY = { products: [], images: {}, loaded: false };
const millis = (v) => v?.toMillis?.() ?? 0;
export const newestFirst = (a, b) => millis(b.createdAt) - millis(a.createdAt);

let pending = null;

function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timed out')), ms))]);
}

// Loads published product images and website image overrides once per page load.
export function loadSiteData() {
  if (!pending) {
    pending = withTimeout(
      Promise.all([
        getDocs(query(collection(db, 'products'), where('published', '==', true))),
        getDocs(collection(db, 'siteImages')),
      ]),
      10000
    )
      .then(([p, s]) => ({
        loaded: true,
        products: p.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.imageUrl).sort(newestFirst),
        images: Object.fromEntries(s.docs.map((d) => [d.id, d.data().imageUrl]).filter(([, url]) => url)),
      }))
      .catch((e) => {
        console.warn('Could not load images from Firebase:', e.message);
        pending = null;
        return { ...EMPTY, loaded: true };
      });
  }
  return pending;
}

export function invalidateSiteData() {
  pending = null;
}

export function useSiteData() {
  const [data, setData] = useState(EMPTY);
  useEffect(() => {
    let live = true;
    loadSiteData().then((d) => live && setData(d));
    return () => { live = false; };
  }, []);
  return data;
}
