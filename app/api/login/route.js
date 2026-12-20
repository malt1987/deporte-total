import { NextResponse } from 'next/server';
import { checkPassword, makeToken } from '../../../lib/auth';

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  await new Promise((r) => setTimeout(r, 400));
  if (!checkPassword(password)) return NextResponse.json({ error: 'Contraseña incorrecta.' }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('dt_admin', makeToken(), { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 7 * 86400 });
  return res;
}
