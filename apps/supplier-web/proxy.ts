import { type NextRequest, NextResponse } from 'next/server';
import { getSession } from './lib/auth-client';

const publicRoutes = ['/login', '/onboarding/set-password'];

export async function proxy(req: NextRequest) {
	const { nextUrl } = req;
	const { pathname, origin } = nextUrl;
	const isPublic = publicRoutes.includes(pathname);
	const token = await getSession({
		fetchOptions: {
			headers: req.headers,
		},
	});

	if (!token.data) {
		if (isPublic) {
			return NextResponse.next();
		}
		return NextResponse.redirect(new URL('/login', origin));
	}

	if (pathname === '/login') {
		return NextResponse.redirect(new URL('/', origin));
	}

	return NextResponse.next();
}

export const config = {
	matcher: ['/((?!api|_next/static|_next/image|images|favicon.ico).*)'],
};
