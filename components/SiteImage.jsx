'use client';
import SmartImage from './SmartImage';
import { useSiteData } from '../lib/siteData';
import { slotFallback } from '../lib/siteImages';

// A website image the admin can replace (Admin › Website images). Shows a placeholder until Firebase answers.
export default function SiteImage({ slot, alt, className = '', ...rest }) {
  const data = useSiteData();
  if (!data.loaded) return <div className={`img-missing loading ${className}`} aria-hidden="true" />;
  return <SmartImage src={data.images[slot] || slotFallback(slot)} alt={alt} className={className} {...rest} />;
}
