import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { config } from 'src/common/env-config';
import type { TokenResponse } from './outlook.types';

const DELEGATED_SCOPES =
	'offline_access https://graph.microsoft.com/Mail.Read https://graph.microsoft.com/Mail.ReadWrite https://graph.microsoft.com/Mail.Send';

@Injectable()
export class MailboxAuthService {
	private readonly logger = new Logger(MailboxAuthService.name);
	private cachedAccessToken: string | null = null;
	private cachedExpiresAt: Date | null = null;
	private refreshToken = config.outlook.refreshToken;

	async getAccessToken(): Promise<string> {
		if (
			this.cachedAccessToken &&
			this.cachedExpiresAt &&
			this.cachedExpiresAt > new Date()
		) {
			return this.cachedAccessToken;
		}

		return this.refreshAccessToken();
	}

	private async refreshAccessToken(): Promise<string> {
		const { clientId, clientSecret, tenantId } = config.outlook;

		if (!this.refreshToken) {
			throw new UnauthorizedException(
				'OUTLOOK_REFRESH_TOKEN is not set. Run `pnpm outlook:authorize` to mint one.'
			);
		}

		const params = new URLSearchParams({
			client_id: clientId,
			client_secret: clientSecret,
			grant_type: 'refresh_token',
			refresh_token: this.refreshToken,
			scope: DELEGATED_SCOPES,
		});

		const response = await fetch(
			`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
			{
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: params.toString(),
			}
		);

		const data = (await response.json()) as TokenResponse;

		if (!response.ok) {
			this.logger.error('Failed to refresh Outlook token', data);
			throw new UnauthorizedException(
				data.error_description ||
					'Failed to refresh Outlook token. Re-run `pnpm outlook:authorize`.'
			);
		}

		if (data.refresh_token && data.refresh_token !== this.refreshToken) {
			this.refreshToken = data.refresh_token;
			this.persistRefreshToken(data.refresh_token);
		}

		this.cachedAccessToken = data.access_token;
		this.cachedExpiresAt = new Date(
			Date.now() + data.expires_in * 1000 - 60_000
		);

		return data.access_token;
	}

	private persistRefreshToken(token: string): void {
		if (config.environment === 'production') {
			this.logger.warn(
				'Outlook refresh token rotated — update OUTLOOK_REFRESH_TOKEN in your secrets.'
			);
			return;
		}

		try {
			const envPath = resolve(process.cwd(), '.env');
			const current = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
			const line = `OUTLOOK_REFRESH_TOKEN=${token}`;
			const next = /^OUTLOOK_REFRESH_TOKEN=.*$/m.test(current)
				? current.replace(/^OUTLOOK_REFRESH_TOKEN=.*$/m, line)
				: `${current}${current.endsWith('\n') || current === '' ? '' : '\n'}${line}\n`;
			writeFileSync(envPath, next);
			this.logger.log('Outlook refresh token rotated — saved to .env.');
		} catch (error: unknown) {
			const detail = error instanceof Error ? error.message : String(error);
			this.logger.warn(
				`Outlook refresh token rotated but could not be saved (${detail}) — updated in memory only.`
			);
		}
	}
}
