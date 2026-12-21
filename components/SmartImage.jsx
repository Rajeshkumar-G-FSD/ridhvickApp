'use client';
import { useEffect, useRef, useState } from 'react';
import { responsiveSources } from '../lib/images';

// Responsive <img>: serves a size that fits the screen, falls back to Drive's thumbnail URL, then to a placeholder.
export default function SmartImage({ src, alt = '', sizes = '100vw', className = '', priority = false, ...rest }) {
  const sources = responsiveSources(src);
  const [stage, setStage] = useState(0);
  const ref = useRef(null);

  useEffect(() => setStage(0), [src]);
  // An error can fire before React hydrates, so check once on mount too.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setStage((s) => Math.max(s, 1));
  }, [src]);

  const useFallback = stage === 1 && sources.fallback;
  if (!sources.src || stage >= 2 || (stage === 1 && !sources.fallback)) {
    return <div className={`img-missing ${className}`} role="img" aria-label={alt} />;
  }
  return (
    <img
      ref={ref}
      src={useFallback ? sources.fallback : sources.src}
      srcSet={useFallback ? undefined : sources.srcSet}
      sizes={!useFallback && sources.srcSet ? sizes : undefined}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setStage((s) => s + 1)}
      {...rest}
    />
  );
}
