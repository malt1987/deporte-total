import { NextResponse } from 'next/server';
import { isAdmin } from '../../../lib/auth';
import { readStore, writeStore } from '../../../lib/store';

const url = (v) => {
  v = String(v || '').trim();
  return v && !/^https?:\/\//i.test(v) ? 'https://' + v : v;
};

export async function PUT(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  try {
    const store = await readStore();
    store.settings = {
      whatsapp: String(b.whatsapp || '').replace(/\D/g, ''),
      instagram: url(b.instagram),
      facebook: url(b.facebook),
      tiktok: url(b.tiktok),
    };
    await writeStore(store);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
