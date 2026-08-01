import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { json, urlencoded } from 'express';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { config } from './common/env-config';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
	const app = await NestFactory.create(AppModule, {
		bodyParser: false,
	});

	// Disable ETags on API responses. Otherwise conditional requests return
	// 304 Not Modified, which the web client's axios treats as an error and
	// turns into a forced logout (e.g. GET /api/users/me on refresh).
	app.getHttpAdapter().getInstance().set('etag', false);

	app.use(cookieParser());

	app.enableCors({
		origin: config.urls.cors,
		credentials: true,
	});

	app.useGlobalPipes(
		new ValidationPipe({
			exceptionFactory: (errors) => {
				return new BadRequestException({
					message: 'Something went wrong',
					data: errors,
				});
			},
			whitelist: true,
			transform: true,
			transformOptions: {
				enableImplicitConversion: false,
			},
		})
	);

	app.useGlobalFilters(new GlobalExceptionFilter());
	app.use(json({ limit: '10mb' }));
	app.use(urlencoded({ extended: true, limit: '10mb' }));
	app.setGlobalPrefix('api');
	app.useLogger(app.get(Logger));

	const swaggerConfig = new DocumentBuilder()
		.setTitle('Albahja API')
		.setDescription('Albahja API Documentation')
		.setVersion('1.0')
		.addCookieAuth('staff.session_token')
		.build();

	const document = SwaggerModule.createDocument(app, swaggerConfig);
	if (config.environment !== 'production') {
		SwaggerModule.setup('/api/docs', app, document);
	}

	await app.listen(config.port, config.host);
}

bootstrap().catch((error) => {
	console.error('Failed to start application:', error);
	process.exit(1);
});
