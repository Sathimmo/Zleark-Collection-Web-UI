import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { homeOf, mayOpen } from '@/lib/roles';

// Sends people to the right pages and keeps the login fresh. Pages and actions check the role again.
export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const role = req.auth?.user.role ?? null;
  if (role && (pathname === '/login' || pathname === '/signup')) return NextResponse.redirect(new URL(homeOf(role), req.nextUrl));
  if (mayOpen(pathname, role)) return NextResponse.next();
  if (role) return NextResponse.redirect(new URL(homeOf(role), req.nextUrl));
  const login = new URL('/login', req.nextUrl);
  login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
});

export const config = { matcher: ['/((?!api|_next/static|_next/image|images|logos|icon|favicon).*)'] };
