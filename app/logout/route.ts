import { NextResponse } from 'next/server';
import { COOKIE } from '@/lib/auth';

// Sign out: forget the passcode cookie and go back to the sign-in page.
export async function GET(req: Request) {
  const res = NextResponse.redirect(new URL('/login', req.url));
  res.cookies.set(COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
