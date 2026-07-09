import { exec } from 'node:child_process';
import {
	createServer,
	type IncomingMessage,
	type ServerResponse,
} from 'node:http';
import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';

loadEnv({ path: resolve(__dirname, '../.env') });

const PORT = 3847;
const REDIRECT_URI =
	process.env.OUTLOOK_AUTHORIZE_REDIRECT_URI ||
	`http://localhost:${PORT}/callback`;
const SCOPES = [
	'offline_access',
	'openid',
	'profile',
	'email',
	'https://graph.microsoft.com/User.Read',
	'https://graph.microsoft.com/Mail.Read',
	'https://graph.microsoft.com/Mail.ReadWrite',
	'https://graph.microsoft.com/Mail.Send',
].join(' ');

const CLIENT_ID = process.env.AZURE_CLIENT_ID;
const CLIENT_SECRET = process.env.AZURE_CLIENT_SECRET;
const TENANT_ID = process.env.AZURE_TENANT_ID || 'common';
const MAILBOX = process.env.OUTLOOK_MAILBOX?.toLowerCase().trim();

function fail(message: string): never {
	console.error(`\nError: ${message}\n`);
	process.exit(1);
}

if (!CLIENT_ID) fail('AZURE_CLIENT_ID is required in apps/server/.env');
if (!CLIENT_SECRET) fail('AZURE_CLIENT_SECRET is required in apps/server/.env');
if (!MAILBOX)
	fail(
		'OUTLOOK_MAILBOX is required in apps/server/.env (the Outlook address to use)'
	);

function openBrowser(url: string) {
	const cmd =
		process.platform === 'darwin'
			? `open "${url}"`
			: process.platform === 'win32'
				? `start "" "${url}"`
				: `xdg-open "${url}"`;
	exec(cmd, () => {
		/* ignore errors */
	});
}

function buildAuthUrl(): string {
	const params = new URLSearchParams({
		client_id: CLIENT_ID!,
		response_type: 'code',
		redirect_uri: REDIRECT_URI,
		scope: SCOPES,
		response_mode: 'query',
		prompt: 'consent',
	});

	return `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/authorize?${params.toString()}`;
}

async function exchangeCodeForTokens(code: string) {
	const params = new URLSearchParams({
		client_id: CLIENT_ID!,
		client_secret: CLIENT_SECRET!,
		grant_type: 'authorization_code',
		code,
		redirect_uri: REDIRECT_URI,
		scope: SCOPES,
	});

	const response = await fetch(
		`https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`,
		{
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: params.toString(),
		}
	);

	const data = (await response.json()) as {
		access_token?: string;
		refresh_token?: string;
		id_token?: string;
		error?: string;
		error_description?: string;
	};

	if (!response.ok || !data.access_token) {
		fail(data.error_description || data.error || 'Token exchange failed');
	}

	return data;
}

function decodeJwtEmail(token: string): string | null {
	const payload = token.split('.')[1];
	if (!payload) return null;

	try {
		const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
		const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
		const claims = JSON.parse(
			Buffer.from(padded, 'base64').toString('utf8')
		) as {
			preferred_username?: string;
			upn?: string;
			unique_name?: string;
			email?: string;
		};

		return (
			(
				claims.preferred_username ||
				claims.upn ||
				claims.unique_name ||
				claims.email ||
				''
			).toLowerCase() || null
		);
	} catch {
		return null;
	}
}

async function resolveSignedInEmail(tokens: {
	access_token: string;
	id_token?: string;
}): Promise<string> {
	if (tokens.id_token) {
		const fromIdToken = decodeJwtEmail(tokens.id_token);
		if (fromIdToken) return fromIdToken;
	}

	const fromAccessToken = decodeJwtEmail(tokens.access_token);
	if (fromAccessToken) return fromAccessToken;

	const response = await fetch('https://graph.microsoft.com/v1.0/me', {
		headers: { Authorization: `Bearer ${tokens.access_token}` },
	});

	const data = (await response.json()) as {
		mail?: string;
		userPrincipalName?: string;
		error?: { message?: string };
	};

	if (!response.ok) {
		fail(
			`Could not verify signed-in account: ${data.error?.message || response.statusText}`
		);
	}

	const email = (data.mail || data.userPrincipalName || '').toLowerCase();
	if (!email) fail('Could not determine signed-in email');

	return email;
}

function sendHtml(res: ServerResponse, body: string) {
	res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
	res.end(body);
}

async function handleCallback(
	_req: IncomingMessage,
	res: ServerResponse,
	code: string,
	server: ReturnType<typeof createServer>
) {
	try {
		const tokens = await exchangeCodeForTokens(code);

		if (!tokens.refresh_token) {
			fail(
				'No refresh_token returned. Ensure offline_access scope is granted and retry with prompt=consent.'
			);
		}

		const signedInEmail = await resolveSignedInEmail({
			access_token: tokens.access_token!,
			id_token: tokens.id_token,
		});

		if (signedInEmail !== MAILBOX) {
			fail(
				`Signed in as "${signedInEmail}" but OUTLOOK_MAILBOX is "${MAILBOX}". Sign in with the mailbox account configured in .env.`
			);
		}

		console.log('\nSuccess! Add this to apps/server/.env:\n');
		console.log(`OUTLOOK_MAILBOX=${MAILBOX}`);
		console.log(`OUTLOOK_REFRESH_TOKEN=${tokens.refresh_token}`);
		console.log(
			'\nIf OUTLOOK_REFRESH_TOKEN already exists, replace it with the value above.\n'
		);

		sendHtml(
			res,
			`<html><body style="font-family:sans-serif;padding:2rem">
				<h1>Outlook authorization complete</h1>
				<p>Mailbox: <strong>${MAILBOX}</strong></p>
				<p>Copy <code>OUTLOOK_REFRESH_TOKEN</code> from your terminal into your secrets, then restart the server.</p>
				<p>You can close this tab.</p>
			</body></html>`
		);
	} catch (error) {
		const message =
			error instanceof Error ? error.message : 'Authorization failed';
		sendHtml(
			res,
			`<html><body><h1>Authorization failed</h1><p>${message}</p></body></html>`
		);
	} finally {
		server.close();
		process.exit(0);
	}
}

const authUrl = buildAuthUrl();

console.log('\nOutlook authorize bootstrap\n');
console.log(`Mailbox: ${MAILBOX}`);
console.log(`Redirect URI (must be registered in Azure): ${REDIRECT_URI}\n`);
console.log('Opening browser for Microsoft sign-in...\n');
console.log(`If the browser does not open, visit:\n${authUrl}\n`);

openBrowser(authUrl);

const server = createServer(async (req, res) => {
	const url = new URL(req.url || '/', `http://localhost:${PORT}`);

	if (url.pathname !== '/callback') {
		res.writeHead(404);
		res.end('Not found');
		return;
	}

	const error =
		url.searchParams.get('error_description') || url.searchParams.get('error');
	if (error) {
		sendHtml(
			res,
			`<html><body><h1>Authorization failed</h1><p>${error}</p></body></html>`
		);
		server.close();
		process.exit(1);
		return;
	}

	const code = url.searchParams.get('code');
	if (!code) {
		sendHtml(
			res,
			'<html><body><h1>Missing authorization code</h1></body></html>'
		);
		return;
	}

	await handleCallback(req, res, code, server);
});

server.listen(PORT, () => {
	console.log(`Waiting for OAuth callback on ${REDIRECT_URI} ...`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
	if (err.code === 'EADDRINUSE') {
		fail(
			`Port ${PORT} is in use. Stop the other process or set OUTLOOK_AUTHORIZE_REDIRECT_URI to a different port.`
		);
	}
	fail(err.message);
});
