import { getSessionCookie } from 'better-auth/cookies';
import { type NextRequest, NextResponse } from 'next/server';

const authRoutes = ['/login'];

export async function proxy(req: NextRequest) {
	const { nextUrl } = req;
	const { pathname, origin } = nextUrl;

	// Optimistic session check: read the session cookie locally rather than
	// calling the auth API on every request. This middleware runs on every
	// navigation and every RSC prefetch, so hitting the server here floods
	// /api/auth/get-session. better-auth recommends getSessionCookie for
	// middleware; real session validation still happens on the API for every
	// data request, so a stale/expired cookie is rejected there.
	const sessionCookie = getSessionCookie(req, { cookiePrefix: 'staff' });

	if (!sessionCookie) {
		if (authRoutes.includes(pathname)) {
			return NextResponse.next();
		}
		return NextResponse.redirect(new URL('/login', origin));
	}

	if (authRoutes.includes(pathname)) {
		return NextResponse.redirect(new URL('/', origin));
	}

	return NextResponse.next();
}

export const config = {
	matcher: ['/((?!api|_next/static|_next/image|images|favicon.ico).*)'],
};
