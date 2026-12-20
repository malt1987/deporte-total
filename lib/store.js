import { put, list } from '@vercel/blob';
import seed from '../data/seed.json';

const KEY = 'data/store.json';
export const hasBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export async function readStore() {
  const base = structuredClone(seed);
  if (!hasBlob()) return base;
  try {
    const { blobs } = await list({ prefix: KEY, limit: 1 });
    if (!blobs.length) return base;
    const r = await fetch(blobs[0].url + '?t=' + Date.now(), { cache: 'no-store' });
    const s = await r.json();
    return { settings: { ...base.settings, ...(s.settings || {}) }, products: s.products || [] };
  } catch {
    return base;
  }
}

export async function writeStore(store) {
  if (!hasBlob()) throw new Error('Falta conectar Vercel Blob (BLOB_READ_WRITE_TOKEN).');
  await put(KEY, JSON.stringify(store), {
    access: 'public',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json',
  });
}
