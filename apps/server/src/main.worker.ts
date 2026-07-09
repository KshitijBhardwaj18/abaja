import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EmailAgentModule } from './email-agent/email-agent.module';

async function bootstrap() {
	const app = await NestFactory.createApplicationContext(EmailAgentModule);
	const logger = new Logger('EmailAgentWorker');
	logger.log('Email-agent worker started');

	const shutdown = async (signal: string) => {
		logger.log(`Received ${signal} - shutting down worker`);
		await app.close();
		process.exit(0);
	};

	process.on('SIGTERM', () => void shutdown('SIGTERM'));
	process.on('SIGINT', () => void shutdown('SIGINT'));
}

bootstrap().catch((error) => {
	console.error('Email-agent worker failed to start:', error);
	process.exit(1);
});
