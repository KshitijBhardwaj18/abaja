import { NextResponse } from 'next/server';

// Browsers block cross-origin `fetch()` reads of S3 assets that don't send
// CORS headers (native <img> tags render fine without CORS, but reading the
// bytes to embed in a client-generated PDF requires it). This route fetches
// the asset server-side — where CORS doesn't apply — and streams it back
// same-origin. Restricted to our S3 bucket host to avoid becoming an open
// proxy for arbitrary URLs.
const ALLOWED_HOST_PATTERN = /^[\w.-]+\.s3\.[\w-]+\.amazonaws\.com$/;
const MAX_BYTES = 10 * 1024 * 1024; // 10MB — letterhead/stamp images are small

export async function GET(request: Request) {
	const url = new URL(request.url).searchParams.get('url');
	if (!url) {
		return NextResponse.json({ message: 'Missing url param' }, { status: 400 });
	}

	let target: URL;
	try {
		target = new URL(url);
	} catch {
		return NextResponse.json({ message: 'Invalid url' }, { status: 400 });
	}

	if (
		target.protocol !== 'https:' ||
		!ALLOWED_HOST_PATTERN.test(target.hostname)
	) {
		return NextResponse.json({ message: 'URL not allowed' }, { status: 400 });
	}

	const upstream = await fetch(target.toString());
	if (!upstream.ok || !upstream.body) {
		return NextResponse.json(
			{ message: 'Failed to fetch image' },
			{ status: 502 }
		);
	}

	const contentType = upstream.headers.get('content-type') ?? 'image/png';
	if (!contentType.startsWith('image/')) {
		return NextResponse.json(
			{ message: 'Upstream did not return an image' },
			{ status: 502 }
		);
	}

	const contentLength = Number(upstream.headers.get('content-length'));
	if (Number.isFinite(contentLength) && contentLength > MAX_BYTES) {
		return NextResponse.json({ message: 'Image too large' }, { status: 502 });
	}

	return new NextResponse(upstream.body, {
		status: 200,
		headers: { 'Content-Type': contentType },
	});
}
