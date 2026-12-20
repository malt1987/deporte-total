import { NextResponse } from 'next/server';
import { isAdmin } from '../../../lib/auth';
import { hasBlob, readStore } from '../../../lib/store';

export const dynamic = 'force-dynamic';
export async function GET() {
  const admin = await isAdmin();
  if (!admin) return NextResponse.json({ admin: false });
  const s = await readStore();
  return NextResponse.json({ admin: true, blob: hasBlob(), products: s.products.sort((a, b) => b.order - a.order), settings: s.settings });
}
