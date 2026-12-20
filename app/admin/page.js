'use client';
import { useEffect, useRef, useState } from 'react';

function shrink(file, max = 1100) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height));
      const cv = document.createElement('canvas');
      cv.width = im.width * s; cv.height = im.height * s;
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(u);
      cv.toBlob((b) => (b ? ok(b) : no(new Error('No se pudo leer la foto.'))), 'image/jpeg', 0.85);
    };
    im.onerror = () => no(new Error('La foto no se pudo abrir.'));
    im.src = u;
  });
}

export default function Admin() {
  const [me, setMe] = useState(null);
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', category: 'Mujer' });
  const [soc, setSoc] = useState({ whatsapp: '', instagram: '', facebook: '', tiktok: '' });
  const [arm, setArm] = useState('');
  const fileRef = useRef();

  async function load() {
    const d = await fetch('/api/me', { cache: 'no-store' }).then((r) => r.json());
    setMe(d);
    if (d.settings) setSoc(d.settings);
  }
  useEffect(() => { load(); }, []);

  async function login(e) {
    e.preventDefault(); setMsg('Entrando…');
    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    if (!r.ok) return setMsg((await r.json()).error || 'No se pudo entrar.');
    setMsg(''); setPw(''); load();
  }
  async function logout() { await fetch('/api/logout', { method: 'POST' }); load(); }

  async function add() {
    if (!file) return setMsg('Elige una foto.');
    if (!form.name.trim()) return setMsg('Escribe el nombre.');
    if (form.price === '') return setMsg('Escribe el precio.');
    setMsg('Subiendo…');
    try {
      const blob = await shrink(file);
      const fd = new FormData();
      fd.set('file', blob, 'foto.jpg'); fd.set('name', form.name); fd.set('price', form.price); fd.set('category', form.category);
      const r = await fetch('/api/products', { method: 'POST', body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setForm({ ...form, name: '', price: '' }); setFile(null); if (fileRef.current) fileRef.current.value = '';
      setMsg('Publicado.'); load();
    } catch (e) { setMsg('No se pudo publicar: ' + e.message); }
  }
  async function setPrice(id, price) {
    const r = await fetch('/api/products/' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ price }) });
    setMsg(r.ok ? 'Precio guardado.' : (await r.json()).error);
  }
  async function remove(id) {
    if (arm !== id) { setArm(id); setTimeout(() => setArm(''), 3000); return; }
    const r = await fetch('/api/products/' + id, { method: 'DELETE' });
    setMsg(r.ok ? 'Borrado.' : (await r.json()).error); setArm(''); load();
  }
  async function saveSoc() {
    const r = await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(soc) });
    setMsg(r.ok ? 'Redes guardadas.' : (await r.json()).error); load();
  }

  if (!me) return <div className="adminwrap">Cargando…</div>;

  if (!me.admin) return (
    <form className="adminwrap f" onSubmit={login}>
      <h2>Administrar Deporte Total</h2>
      <input type="password" placeholder="Contraseña" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
      <button className="btn solid" type="submit">Entrar</button>
      <div className="msg" role="status">{msg}</div>
      <a href="/">Volver a la tienda</a>
    </form>
  );

  return (
    <div className="adminwrap">
      <h2>Administrar</h2>
      <a href="/">Ver la tienda</a> · <button className="btn sm" onClick={logout}>Salir</button>
      {!me.blob && <p className="msg">Falta conectar Vercel Blob: sin eso no se pueden guardar cambios.</p>}

      <h3>Agregar producto</h3>
      <div className="f">
        <label className="drop">
          {file ? <img src={URL.createObjectURL(file)} alt="Vista previa" /> : null}
          <span>{file ? 'Cambiar foto' : 'Elegir foto'}</span>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        <input placeholder="Nombre del producto" maxLength={70} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="number" min="0" step="0.5" placeholder="Precio en S/" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option>Mujer</option><option>Hombre</option><option>Accesorios</option>
        </select>
        <button className="btn solid" onClick={add}>Publicar producto</button>
        <div className="msg" role="status">{msg}</div>
      </div>

      <h3>WhatsApp y redes sociales</h3>
      <div className="f">
        <input inputMode="tel" placeholder="WhatsApp: 51999888777 (con código de país)" value={soc.whatsapp} onChange={(e) => setSoc({ ...soc, whatsapp: e.target.value })} />
        <input placeholder="Enlace de Instagram" value={soc.instagram} onChange={(e) => setSoc({ ...soc, instagram: e.target.value })} />
        <input placeholder="Enlace de Facebook" value={soc.facebook} onChange={(e) => setSoc({ ...soc, facebook: e.target.value })} />
        <input placeholder="Enlace de TikTok" value={soc.tiktok} onChange={(e) => setSoc({ ...soc, tiktok: e.target.value })} />
        <button className="btn" onClick={saveSoc}>Guardar redes</button>
      </div>

      <h3>Productos publicados</h3>
      {me.products.map((p) => (
        <div className="row" key={p.id}>
          <img src={p.image} alt="" />
          <div className="n">{p.name}<br /><span className="cat">{p.category}</span></div>
          <input type="number" min="0" step="0.5" aria-label={'Precio de ' + p.name} defaultValue={p.price} onBlur={(e) => Number(e.target.value) !== p.price && setPrice(p.id, e.target.value)} />
          <button className="btn sm" onClick={() => remove(p.id)}>{arm === p.id ? '¿Seguro?' : 'Borrar'}</button>
        </div>
      ))}
    </div>
  );
}
