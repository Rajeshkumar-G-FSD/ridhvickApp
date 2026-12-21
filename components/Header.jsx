'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [['/', 'Home'], ['/about', 'About'], ['/#brands', 'Our Brands'], ['/manufacturing', 'Manufacturing'], ['/catalogue', 'Product Catalogue'], ['/contact', 'Contact']];

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="topbar">
      <div className="container nav">
        <Link href="/" className="logo" onClick={close}>ℝ | RIDHVICK<sup>®</sup><small>APPARELS</small></Link>
        <nav className="navlinks">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
        <div className="nav-actions">
          <Link className="btn nav-cta" href="/contact">✉ B2B Enquiry</Link>
          <button type="button" className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav">
          {links.map(([href, label]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
          <Link className="btn" href="/contact" onClick={close}>✉ B2B Enquiry</Link>
        </nav>
      )}
    </header>
  );
}
