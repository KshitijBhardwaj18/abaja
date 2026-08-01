import 'dotenv/config';

export const config = {
	host: process.env.HOST || '0.0.0.0',
	port: Number.parseInt(process.env.PORT || '3001', 10),
	betterAuthSecret: process.env.BETTER_AUTH_SECRET || '',
	betterAuthUrl: process.env.BETTER_AUTH_URL || '',
	urls: {
		frontend: process.env.FRONTEND_URL || '',
		supplierFrontend: process.env.SUPPLIER_FRONTEND_URL || '',
		api: process.env.API_URL || '',
		cors:
			process.env.CORS_URLS?.split(',')
				.map((url) => url.trim())
				.filter(Boolean) || [],
		db: process.env.DATABASE_URL || '',
	},
	environment: process.env.NODE_ENV as 'development' | 'production' | 'staging',
	s3: {
		bucketName: process.env.S3_BUCKET_NAME || '',
		region: process.env.S3_REGION || '',
	},
	mail: {
		smtp: {
			host: process.env.SMTP_HOST || '',
			port: Number.parseInt(process.env.SMTP_PORT || '465', 10),
			auth: {
				user: process.env.SMTP_USER || '',
				pass: process.env.SMTP_PASSWORD || '',
			},
		},
		defaults: {
			from: process.env.SMTP_FROM || '',
			fromName: process.env.SMTP_FROM_NAME || 'Albahja',
		},
	},
	mailboxProvider: (process.env.MAILBOX_PROVIDER?.trim().toLowerCase() ||
		'graph') as 'graph' | 'ews',
	outlook: {
		mailbox: process.env.OUTLOOK_MAILBOX?.toLowerCase().trim() || '',
		refreshToken: process.env.OUTLOOK_REFRESH_TOKEN || '',
		clientId: process.env.AZURE_CLIENT_ID || '',
		clientSecret: process.env.AZURE_CLIENT_SECRET || '',
		tenantId: process.env.AZURE_TENANT_ID?.trim() || 'common',
	},
	ews: {
		url: process.env.EWS_URL?.trim() || '',
		username: process.env.EWS_USERNAME || '',
		password: process.env.EWS_PASSWORD || '',
		domain: process.env.EWS_DOMAIN || '',
	},
	sqs: {
		region: process.env.AWS_REGION || process.env.S3_REGION || 'ap-south-1',
		inboundQueueUrl: process.env.SQS_INBOUND_QUEUE_URL || '',
	},
	llm: {
		provider: (process.env.LLM_PROVIDER || 'anthropic') as
			| 'anthropic'
			| 'google'
			| 'openai',
		modelId: process.env.LLM_MODEL_ID || 'claude-haiku-4-5',
		anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
		googleApiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || '',
		openaiApiKey: process.env.OPENAI_API_KEY || '',
	},
	emailAgent: {
		enabled: process.env.EMAIL_AGENT_ENABLED?.trim().toLowerCase() === 'true',
		pollCron: process.env.EMAIL_POLL_CRON?.trim() || '*/1 * * * *',
		lookbackMinutes: Number.parseInt(
			process.env.EMAIL_POLL_LOOKBACK_MIN ?? '10',
			10
		),
		concurrency: Math.max(
			1,
			Number.parseInt(process.env.EMAIL_AGENT_CONCURRENCY ?? '5', 10)
		),
		draftEnabled:
			process.env.EMAIL_AGENT_DRAFT_ENABLED?.trim().toLowerCase() !== 'false',
	},
};
