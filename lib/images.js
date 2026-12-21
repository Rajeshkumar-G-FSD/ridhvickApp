// Turns Google Drive share links into embeddable image URLs, and builds responsive srcsets.

export function driveFileId(input) {
  if (!input) return null;
  let u;
  try { u = new URL(String(input).trim()); } catch { return null; }
  if (u.hostname === 'lh3.googleusercontent.com') {
    const m = u.pathname.match(/^\/d\/([\w-]+)/);
    return m ? m[1] : null;
  }
  if (u.hostname !== 'drive.google.com' && u.hostname !== 'docs.google.com') return null;
  const m = u.pathname.match(/\/(?:file\/)?d\/([\w-]+)/);
  if (m) return m[1];
  const id = u.searchParams.get('id');
  return id && /^[\w-]+$/.test(id) ? id : null;
}

// Returns { url, driveFileId } for a usable link, or { error } explaining what is wrong.
export function normalizeImageLink(input) {
  const s = String(input || '').trim();
  if (!s) return { error: 'Empty link' };
  if (/\/folders\//.test(s)) {
    return { error: 'This is a folder link. Open the image itself in Google Drive and copy its link.' };
  }
  const id = driveFileId(s);
  if (id) return { url: `https://lh3.googleusercontent.com/d/${id}`, driveFileId: id };
  if (/^https:\/\/\S+$/i.test(s)) return { url: s };
  return { error: 'Not a Google Drive or https image link' };
}

const WIDTHS = [400, 800, 1200, 1600, 2000];

export function responsiveSources(url) {
  if (!url) return {};
  const id = driveFileId(url);
  if (id) {
    const base = `https://lh3.googleusercontent.com/d/${id}`;
    return {
      src: `${base}=w1200`,
      srcSet: WIDTHS.map((w) => `${base}=w${w} ${w}w`).join(', '),
      fallback: `https://drive.google.com/thumbnail?id=${id}&sz=w1600`,
    };
  }
  try {
    const u = new URL(url);
    if (u.hostname === 'images.unsplash.com') {
      const at = (w) => {
        const v = new URL(u);
        v.searchParams.set('w', w);
        v.searchParams.set('auto', 'format');
        return v.toString();
      };
      return { src: at(1200), srcSet: WIDTHS.map((w) => `${at(w)} ${w}w`).join(', ') };
    }
  } catch {}
  return { src: url };
}
