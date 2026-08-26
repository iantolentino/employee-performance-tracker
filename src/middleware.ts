import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const isProtected = !['/login', '/api/auth/login', '/api/auth/logout'].some((path) => request.nextUrl.pathname.startsWith(path));
  const session = request.cookies.get('ept_session')?.value;
  if (isProtected && !session) return NextResponse.redirect(new URL('/login', request.url));
  if (request.nextUrl.pathname === '/login' && session) return NextResponse.redirect(new URL('/dashboard', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
