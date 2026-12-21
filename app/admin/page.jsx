'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { Copy, ExternalLink, Eye, EyeOff, Images, Inbox, LayoutTemplate, LogOut, Pencil, Trash2 } from 'lucide-react';
import { app, db } from '../../lib/firebase';
import { brands } from '../../lib/brands';
import { siteImageSlots } from '../../lib/siteImages';
import { normalizeImageLink } from '../../lib/images';
import { invalidateSiteData, newestFirst } from '../../lib/siteData';
import SmartImage from '../../components/SmartImage';

const auth = () => getAuth(app);
const STATUSES = ['New', 'Contacted', 'Quoted', 'Closed'];
const EMPTY_FORM = { brand: brands[0].name, category: brands[0].products[0], name: '', description: '', links: '', published: true };
const AUTH_MESSAGES = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/user-not-found': 'No admin account with that email.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/too-many-requests': 'Too many attempts. Try again in a few minutes.',
  'auth/operation-not-allowed': 'Email/Password sign-in is not enabled. Turn it on in Firebase Console › Authentication › Sign-in method.',
  'auth/configuration-not-found': 'Firebase Authentication is not set up yet. Enable Email/Password in Firebase Console › Authentication.',
};
const authMessage = (err) => AUTH_MESSAGES[err.code] || err.message;
const fmtDate = (v) => (v?.toDate ? v.toDate().toLocaleString() : '');

export default function Admin() {
  const [user, setUser] = useState(undefined); // undefined while Firebase checks the session
  const [isAdmin, setIsAdmin] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [siteImages, setSiteImages] = useState({});

  useEffect(() => onAuthStateChanged(auth(), async (u) => {
    setUser(u);
    setIsAdmin(null);
    if (!u) return;
    try {
      const snap = await getDoc(doc(db, 'admins', u.uid));
      setIsAdmin(snap.exists());
    } catch (err) {
      setIsAdmin(false);
      setMsg('Could not check admin access: ' + err.message);
    }
  }), []);

  const load = useCallback(async () => {
    try {
      const [p, e, s] = await Promise.all([getDocs(collection(db, 'products')), getDocs(collection(db, 'enquiries')), getDocs(collection(db, 'siteImages'))]);
      setProducts(p.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst));
      setEnquiries(e.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst));
      setSiteImages(Object.fromEntries(s.docs.map((d) => [d.id, d.data()])));
    } catch (err) {
      setMsg('Could not load data: ' + err.message);
    }
  }, []);
  useEffect(() => { if (isAdmin) load(); }, [isAdmin, load]);
  const changed = () => { invalidateSiteData(); return load(); };

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try { await signInWithEmailAndPassword(auth(), email.trim(), password); }
    catch (err) { setMsg(authMessage(err)); }
    finally { setBusy(false); }
  }
  async function resetPassword() {
    if (!email.trim()) return setMsg('Enter your email above first.');
    try { await sendPasswordResetEmail(auth(), email.trim()); setMsg('Password reset email sent.'); }
    catch (err) { setMsg(authMessage(err)); }
  }

  if (user === undefined || (user && isAdmin === null)) {
    return <main className="container section"><p style={{ textAlign: 'center', color: '#637087' }}>Checking admin access…</p></main>;
  }

  if (!user) {
    return (
      <main className="container section" style={{ maxWidth: 480 }}>
        <div className="admin-card">
          <h1 style={{ color: '#0b2148', marginTop: 0 }}>Admin Login</h1>
          <p style={{ color: '#637087' }}>RIDHVICK APPARELS administrator</p>
          <form onSubmit={login}>
            <label className="field">Email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
            <label className="field" style={{ marginTop: 14 }}>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
            <button className="btn" style={{ marginTop: 18, width: '100%' }} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <button type="button" className="linkbtn" onClick={resetPassword}>Forgot password?</button>
          {msg && <p className="notice" style={{ marginTop: 14 }}>{msg}</p>}
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="container section" style={{ maxWidth: 620 }}>
        <div className="admin-card">
          <h1 style={{ color: '#0b2148', marginTop: 0 }}>Not an admin yet</h1>
          <p>You are signed in as <b>{user.email}</b>, but this account has no admin access.</p>
          <p>In Firebase Console › Firestore Database, add a document to the <code>admins</code> collection whose <b>Document ID</b> is this user ID:</p>
          <p className="uid-box"><code>{user.uid}</code><button type="button" className="btn light small" onClick={() => navigator.clipboard?.writeText(user.uid)}><Copy size={14} /> Copy</button></p>
          <p style={{ color: '#637087', fontSize: 14 }}>Give it one field, for example <code>email</code> = <code>{user.email}</code>, then reload this page.</p>
          {msg && <p className="notice">{msg}</p>}
          <button type="button" className="btn light" onClick={() => signOut(auth())}><LogOut size={16} /> Sign out</button>
        </div>
      </main>
    );
  }

  const tabs = [['products', 'Product images', Images], ['site', 'Website images', LayoutTemplate], ['enquiries', `B2B Enquiries (${enquiries.length})`, Inbox]];
  return (
    <main className="admin-shell">
      <aside className="admin-side">
        <div className="logo" style={{ color: '#fff' }}>RIDHVICK<small>ADMIN</small></div>
        {tabs.map(([id, label, Icon]) => (
          <button type="button" key={id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setMsg(''); }}><Icon size={16} /> {label}</button>
        ))}
        <a href="/" target="_blank" rel="noreferrer"><ExternalLink size={16} /> View website</a>
        <button type="button" onClick={() => signOut(auth())}><LogOut size={16} /> Sign out</button>
      </aside>
      <section className="admin-main">
        <div className="admin-head">
          <div><h1>Admin Dashboard</h1><p>Add images from Google Drive and manage enquiries.</p></div>
          <span className="admin-user">{user.email}</span>
        </div>
        {msg && <p className="notice" style={{ marginTop: 15 }}>{msg}</p>}
        {tab === 'products' && <ProductsTab products={products} onChange={changed} setMsg={setMsg} />}
        {tab === 'site' && <SiteImagesTab siteImages={siteImages} onChange={changed} setMsg={setMsg} />}
        {tab === 'enquiries' && <EnquiriesTab enquiries={enquiries} onChange={load} setMsg={setMsg} />}
      </section>
    </main>
  );
}

function DriveHelp() {
  return (
    <p className="notice" style={{ marginTop: 0 }}>
      In Google Drive, right-click the image › <b>Share</b> › General access: <b>Anyone with the link</b> › <b>Copy link</b>, then paste it here.
      Paste several links (one per line) to add many images to the same category at once.
    </p>
  );
}

function ProductsTab({ products, onChange, setMsg }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('All brands');

  const brand = brands.find((b) => b.name === form.brand);
  const categories = [...new Set([...(brand?.products || []), form.category])];
  const parsed = useMemo(() => form.links.split(/\s+/).filter(Boolean).map((link) => ({ link, ...normalizeImageLink(link) })), [form.links]);
  const valid = parsed.filter((p) => p.url);
  const invalid = parsed.filter((p) => p.error);
  const shown = products.filter((p) => filter === 'All brands' || p.brand === filter);

  function reset(keepPlace = true) {
    setForm((f) => (keepPlace ? { ...EMPTY_FORM, brand: f.brand, category: f.category, published: f.published } : EMPTY_FORM));
    setEditId(null);
  }

  async function save(e) {
    e.preventDefault();
    if (!valid.length) return setMsg('Paste at least one Google Drive image link.');
    if (invalid.length) return setMsg('Fix or remove the links marked in red first.');
    if (editId && valid.length > 1) return setMsg('When editing, use exactly one link.');
    if (valid.length > 400) return setMsg('Add at most 400 images at a time.');
    setSaving(true);
    try {
      const base = { brand: form.brand, category: form.category, name: form.name.trim() || form.category, description: form.description.trim(), published: form.published, updatedAt: serverTimestamp() };
      const image = (v) => ({ imageUrl: v.url, sourceUrl: v.link, driveFileId: v.driveFileId || null });
      if (editId) {
        await updateDoc(doc(db, 'products', editId), { ...base, ...image(valid[0]) });
        setMsg('Image updated. It is live on the website now.');
      } else {
        const batch = writeBatch(db);
        valid.forEach((v) => batch.set(doc(collection(db, 'products')), { ...base, ...image(v), createdAt: serverTimestamp() }));
        await batch.commit();
        setMsg(`${valid.length} image${valid.length > 1 ? 's' : ''} added to ${form.brand} › ${form.category}${form.published ? ' and live on the website.' : ' as hidden (not published).'}`);
      }
      reset();
      await onChange();
    } catch (err) {
      setMsg('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(p) {
    setEditId(p.id);
    setForm({ brand: p.brand, category: p.category, name: p.name || '', description: p.description || '', links: p.sourceUrl || p.imageUrl, published: p.published !== false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function togglePublished(p) {
    try { await updateDoc(doc(db, 'products', p.id), { published: !p.published, updatedAt: serverTimestamp() }); await onChange(); }
    catch (err) { setMsg(err.message); }
  }
  async function remove(p) {
    if (!confirm(`Remove "${p.name}" from the website? (The file stays in Google Drive.)`)) return;
    try { await deleteDoc(doc(db, 'products', p.id)); setMsg('Image removed.'); await onChange(); }
    catch (err) { setMsg(err.message); }
  }

  return (
    <>
      <div className="admin-card" style={{ marginTop: 22 }}>
        <h2 style={{ marginTop: 0 }}>{editId ? 'Edit image' : 'Add images from Google Drive'}</h2>
        <DriveHelp />
        <form onSubmit={save} className="form-grid">
          <label className="field">Brand
            <select value={form.brand} onChange={(e) => { const b = brands.find((x) => x.name === e.target.value); setForm({ ...form, brand: b.name, category: b.products[0] }); }}>
              {brands.map((b) => <option key={b.name} value={b.name}>{b.name} — {b.category}</option>)}
            </select>
          </label>
          <label className="field">Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field full">Google Drive image link{editId ? '' : 's (one per line)'}
            <textarea value={form.links} onChange={(e) => setForm({ ...form, links: e.target.value })} placeholder="https://drive.google.com/file/d/…/view?usp=sharing" required style={{ minHeight: editId ? 60 : 110 }} />
          </label>
          {parsed.length > 0 && (
            <div className="field full">
              <span>Preview ({valid.length} ready{invalid.length ? `, ${invalid.length} with problems` : ''}) — if a preview stays grey, the file is not shared as “Anyone with the link”.</span>
              <div className="preview-grid">
                {parsed.map((p, i) => p.url
                  ? <SmartImage key={i} className="media" src={p.url} alt={`Preview ${i + 1}`} sizes="120px" />
                  : <div key={i} className="preview-error" title={p.link}>{p.error}</div>)}
              </div>
            </div>
          )}
          <label className="field">Product name (optional)<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={form.category} /></label>
          <label className="field">Description (optional)<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label className="checkfield"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Show on website</label>
          <div className="form-actions">
            <button className="btn" disabled={saving}>{saving ? 'Saving…' : editId ? 'Update image' : `Add ${valid.length || ''} image${valid.length === 1 ? '' : 's'}`}</button>
            {editId && <button type="button" className="btn light" onClick={() => reset(false)}>Cancel edit</button>}
          </div>
        </form>
      </div>

      <div className="admin-card" style={{ marginTop: 20 }}>
        <div className="admin-head" style={{ marginBottom: 14 }}>
          <h2 style={{ margin: 0 }}>Uploaded images ({shown.length})</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="admin-filter"><option>All brands</option>{brands.map((b) => <option key={b.name}>{b.name}</option>)}</select>
        </div>
        {shown.length === 0 ? <p style={{ color: '#637087' }}>No images yet. Add some above.</p> : (
          <div className="admin-thumbs">
            {shown.map((p) => (
              <div className={`admin-thumb${p.published ? '' : ' hidden'}`} key={p.id}>
                <SmartImage className="media" src={p.imageUrl} alt={p.name} sizes="(max-width: 560px) 50vw, 220px" />
                <div className="admin-thumb-body">
                  <b>{p.name}</b>
                  <small>{p.brand} › {p.category}</small>
                  <small>{p.published ? 'Live on website' : 'Hidden'}</small>
                  <div className="admin-thumb-actions">
                    <button type="button" title="Edit" aria-label="Edit" onClick={() => startEdit(p)}><Pencil size={15} /></button>
                    <button type="button" title={p.published ? 'Hide from website' : 'Show on website'} aria-label={p.published ? 'Hide' : 'Show'} onClick={() => togglePublished(p)}>{p.published ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                    <button type="button" title="Delete" aria-label="Delete" onClick={() => remove(p)}><Trash2 size={15} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function SiteImagesTab({ siteImages, onChange, setMsg }) {
  const [links, setLinks] = useState({});
  const [saving, setSaving] = useState(null);

  async function save(slot) {
    const r = normalizeImageLink(links[slot.id]);
    if (r.error) return setMsg(`${slot.label}: ${r.error}`);
    setSaving(slot.id);
    try {
      await setDoc(doc(db, 'siteImages', slot.id), { imageUrl: r.url, sourceUrl: links[slot.id].trim(), driveFileId: r.driveFileId || null, label: slot.label, updatedAt: serverTimestamp() });
      setLinks((l) => ({ ...l, [slot.id]: '' }));
      setMsg(`${slot.label} updated. It is live on the website now.`);
      await onChange();
    } catch (err) { setMsg('Save failed: ' + err.message); }
    finally { setSaving(null); }
  }
  async function resetSlot(slot) {
    if (!confirm(`Put the original ${slot.label} image back?`)) return;
    try { await deleteDoc(doc(db, 'siteImages', slot.id)); setMsg(`${slot.label} reset to the original image.`); await onChange(); }
    catch (err) { setMsg(err.message); }
  }

  return (
    <div className="admin-card" style={{ marginTop: 22 }}>
      <h2 style={{ marginTop: 0 }}>Website images</h2>
      <DriveHelp />
      <div className="slot-list">
        {siteImageSlots.map((slot) => {
          const custom = siteImages[slot.id]?.imageUrl;
          const preview = normalizeImageLink(links[slot.id]).url;
          return (
            <div className="slot" key={slot.id}>
              <SmartImage className="media" src={preview || custom || slot.fallback} alt={slot.label} sizes="(max-width: 560px) 100vw, 260px" />
              <div className="slot-body">
                <b>{slot.label}</b>
                <small>{preview ? 'Preview of new image' : custom ? 'Custom image from Google Drive' : 'Original image'} · Document ID: <code>{slot.id}</code></small>
                <input value={links[slot.id] || ''} onChange={(e) => setLinks({ ...links, [slot.id]: e.target.value })} placeholder="Paste a Google Drive image link" />
                <div className="form-actions">
                  <button type="button" className="btn small" disabled={!links[slot.id] || saving === slot.id} onClick={() => save(slot)}>{saving === slot.id ? 'Saving…' : 'Save'}</button>
                  {custom && <button type="button" className="btn light small" onClick={() => resetSlot(slot)}>Reset to original</button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EnquiriesTab({ enquiries, onChange, setMsg }) {
  async function setStatus(id, status) {
    try { await updateDoc(doc(db, 'enquiries', id), { status }); setMsg('Enquiry updated.'); await onChange(); }
    catch (err) { setMsg(err.message); }
  }
  return (
    <div className="admin-card" style={{ marginTop: 22, overflowX: 'auto' }}>
      <h2 style={{ marginTop: 0 }}>B2B Enquiries ({enquiries.length})</h2>
      {enquiries.length === 0 ? <p style={{ color: '#637087' }}>No enquiries yet.</p> : (
        <table className="admin-table">
          <thead><tr><th>Received</th><th>Company / Contact</th><th>Product</th><th>Phone / Email</th><th>Message</th><th>Status</th></tr></thead>
          <tbody>
            {enquiries.map((e) => (
              <tr key={e.id}>
                <td>{fmtDate(e.createdAt)}</td>
                <td>{e.company}<br />{e.name}</td>
                <td>{e.brand} / {e.product}<br />Qty: {e.quantity}<br />{e.location}</td>
                <td><a href={`tel:${e.phone}`}>{e.phone}</a><br /><a href={`mailto:${e.email}`}>{e.email}</a></td>
                <td style={{ maxWidth: 260 }}>{e.message}</td>
                <td><select value={e.status} onChange={(x) => setStatus(e.id, x.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
