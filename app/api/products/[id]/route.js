import { NextResponse } from 'next/server';
import { del } from '@vercel/blob';
import { isAdmin } from '../../../../lib/auth';
import { readStore, writeStore } from '../../../../lib/store';

export async function PATCH(req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  try {
    const store = await readStore();
    const p = store.products.find((x) => x.id === id);
    if (!p) return NextResponse.json({ error: 'No existe.' }, { status: 404 });
    if (body.price !== undefined && Number(body.price) >= 0) p.price = Number(body.price);
    if (typeof body.name === 'string' && body.name.trim()) p.name = body.name.trim().slice(0, 70);
    await writeStore(store);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  const { id } = await params;
  try {
    const store = await readStore();
    const p = store.products.find((x) => x.id === id);
    store.products = store.products.filter((x) => x.id !== id);
    await writeStore(store);
    if (p && p.image.startsWith('http')) await del(p.image).catch(() => {});
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
