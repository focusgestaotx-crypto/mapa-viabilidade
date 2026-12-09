import { NextResponse } from 'next/server';
// Senha única de acesso (usuário qualquer). Defina APP_PASSWORD na Vercel.
export function middleware(req) {
  const h = req.headers.get('authorization') || '';
  const p = h.startsWith('Basic ') ? atob(h.slice(6)).split(':').slice(1).join(':') : '';
  if (process.env.APP_PASSWORD && p === process.env.APP_PASSWORD) return NextResponse.next();
  return new NextResponse('Acesso restrito', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Mapa"' } });
}
