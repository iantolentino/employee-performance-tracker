import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const isProtected = !['/login', '/forgot-password', '/forbidden', '/api/auth/login', '/api/auth/logout', '/api/auth/forgot', '/api/auth/reset'].some((path) => request.nextUrl.pathname.startsWith(path));
  const session = request.cookies.get('ept_session')?.value;
  if (isProtected && !session) return NextResponse.redirect(new URL('/login', request.url));
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
