'use client';
import { useState } from 'react';

const CATS = ['Todo', 'Mujer', 'Hombre', 'Accesorios'];
const money = (n) => 'S/ ' + Number(n || 0).toLocaleString('es-PE', { maximumFractionDigits: 2 });

export default function Shop({ products, whatsapp }) {
  const [filter, setFilter] = useState('Todo');
  const list = products.filter((p) => filter === 'Todo' || p.category === filter);
  return (
    <>
      <div className="tabs" role="group" aria-label="Categorías">
        {CATS.map((c) => (
          <button key={c} aria-pressed={c === filter} onClick={() => setFilter(c)}>{c}</button>
        ))}
      </div>
      <div className="grid">
        {list.length === 0 && <div className="empty" style={{ gridColumn: '1/-1' }}>No hay productos en esta categoría.</div>}
        {list.map((p, k) => {
          const msg = encodeURIComponent(`Hola, quiero pedir: ${p.name} (${money(p.price)})`);
          return (
            <article className="card" key={p.id} style={{ animationDelay: Math.min(k, 12) * 40 + 'ms' }}>
              <div className="ph"><img loading="lazy" src={p.image} alt={p.name} /></div>
              <div className="info">
                <h3>{p.name}</h3>
                <span className="cat">{p.category}</span>
                <span className="price">{money(p.price)}</span>
                {whatsapp && (
                  <a className="btn sm solid" style={{ marginTop: 10, textAlign: 'center' }} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${whatsapp}?text=${msg}`}>
                    Pedir por WhatsApp
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
