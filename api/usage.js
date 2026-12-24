/* Шығынды бақылау. Ашу: curl -H "Authorization: Bearer ADMIN_TOKEN" https://…/api/usage */
import { timingSafeEqual } from 'node:crypto';
import { usage } from './_lib/limits.js';
export async function GET(request) {
  const t = process.env.ADMIN_TOKEN || '', a = Buffer.from(request.headers.get('authorization') || ''), b = Buffer.from('Bearer ' + t);
  if (!t || a.length !== b.length || !timingSafeEqual(a, b)) return Response.json({ ok: false, code: 'forbidden' }, { status: 403 });
  return Response.json({ ok: true, ...(await usage(14)) }, { headers: { 'Cache-Control': 'no-store' } });
}
