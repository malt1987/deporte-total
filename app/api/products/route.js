import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { isAdmin } from '../../../lib/auth';
import { readStore, writeStore } from '../../../lib/store';

const CATS = ['Mujer', 'Hombre', 'Accesorios'];

export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  try {
    const f = await req.formData();
    const file = f.get('file');
    const name = String(f.get('name') || '').trim().slice(0, 70);
    const price = Number(f.get('price'));
    const category = String(f.get('category'));
    if (!file || typeof file === 'string' || !file.type.startsWith('image/')) return NextResponse.json({ error: 'Falta la foto.' }, { status: 400 });
    if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: 'La foto pesa más de 4 MB.' }, { status: 400 });
    if (!name || !(price >= 0) || !CATS.includes(category)) return NextResponse.json({ error: 'Revisa nombre, precio y categoría.' }, { status: 400 });
    const id = crypto.randomUUID();
    const blob = await put(`img/${id}.jpg`, file, { access: 'public', addRandomSuffix: false, contentType: 'image/jpeg' });
    const store = await readStore();
    store.products.push({ id, name, price, category, image: blob.url, order: Date.now() });
    await writeStore(store);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error al guardar.' }, { status: 500 });
  }
}
