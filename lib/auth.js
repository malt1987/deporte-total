import crypto from 'crypto';
import { cookies } from 'next/headers';

const secret = () => (process.env.SESSION_SECRET || '') + (process.env.ADMIN_PASSWORD || '');
const sign = (v) => crypto.createHmac('sha256', secret()).update(v).digest('hex');

export function makeToken() {
  const exp = String(Date.now() + 7 * 864e5);
  return exp + '.' + sign(exp);
}
export function validToken(t) {
  if (!t || !process.env.ADMIN_PASSWORD) return false;
  const [e, s] = t.split('.');
  if (!e || !s || Number(e) < Date.now()) return false;
  const a = Buffer.from(sign(e)), b = Buffer.from(s);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export async function isAdmin() {
  return validToken((await cookies()).get('dt_admin')?.value);
}
export function checkPassword(p) {
  const a = Buffer.from(String(p || '')), b = Buffer.from(process.env.ADMIN_PASSWORD || '');
  return b.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}
