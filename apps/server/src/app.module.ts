import { Module, RequestMethod } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { LoggerModule } from 'nestjs-pino';
import { AirlinesModule } from './airlines/airlines.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AttachmentsModule } from './attachments/attachments.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { BillingModule } from './billing/billing.module';
import { BoxLabelsModule } from './box-labels/box-labels.module';
import { CartonsModule } from './cartons/cartons.module';
import { CashPurchasesModule } from './cash-purchases/cash-purchases.module';
import { CategoriesModule } from './categories/categories.module';
import { authStaff, authSupplier } from './common/auth';
import { PortalAuthGuard } from './common/guards/portal-auth.guard';
import { ContainerTypesModule } from './container-types/container-types.module';
import { CurrencyModule } from './currency/currency.module';
import { DailyContractsModule } from './daily-contracts/daily-contracts.module';
import { DesignationModule } from './designation/designation.module';
import { DocumentTypesModule } from './document-types/document-types.module';
import { DocumentsModule } from './documents/documents.module';
import { EmailAgentModule } from './email-agent/email-agent.module';
import { FreightPoModule } from './freight-po/freight-po.module';
import { FreightRfqModule } from './freight-rfq/freight-rfq.module';
import { ImportDocumentsModule } from './import-documents/import-documents.module';
import { InboxModule } from './inbox/inbox.module';
import { ItemsModule } from './items/items.module';
import { OrganisationsModule } from './organisations/organisations.module';
import { PayTermsModule } from './pay-terms/pay-terms.module';
import { PoModule } from './po/po.module';
import { PortsAndAirportsModule } from './ports-and-airports/ports-and-airports.module';
import { PrismaModule } from './prisma/prisma.module';
import { QuoteComparisonModule } from './quote-comparison/quote-comparison.module';
import { RequisitionModule } from './requisition/requisition.module';
import { RfqModule } from './rfq/rfq.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { TrackingModule } from './tracking/tracking.module';
import { UomModule } from './uom/uom.module';
import { UsersModule } from './users/users.module';

@Module({
	imports: [
		EmailAgentModule,
		EventEmitterModule.forRoot(),
		LoggerModule.forRoot({
			forRoutes: [{ method: RequestMethod.ALL, path: '*splat' }],
			pinoHttp: {
				transport: {
					targets: [
						{
							target: 'pino-pretty',
							options: {
								colorize: true,
								singleLine: false,
								translateTime: 'yyyy-mm-dd HH:MM:ss.l',
								hideObject: true,
								ignore: 'pid,hostname',
								messageFormat:
									'[{req.id}] {req.method} {req.url} - {msg}  {res.statusCode} {responseTime}',
							},
						},
					],
				},
				redact: ['req.headers', 'res.headers'],
				level: 'debug',
			},
		}),
		PrismaModule,
		AuthModule.forRoot({
			auth: authStaff,
			disableGlobalAuthGuard: true,
			disableTrustedOriginsCors: true,
			isGlobal: false,
		}),
		AuthModule.forRoot({
			auth: authSupplier,
			disableGlobalAuthGuard: true,
			disableTrustedOriginsCors: true,
			isGlobal: false,
		}),
		AuditLogsModule,
		UsersModule,
		CurrencyModule,
		UomModule,
		DesignationModule,
		PortsAndAirportsModule,
		CategoriesModule,
		OrganisationsModule,
		ItemsModule,
		SuppliersModule,
		RequisitionModule,
		RfqModule,
		QuoteComparisonModule,
		PoModule,
		AttachmentsModule,
		PayTermsModule,
		InboxModule,
		ImportDocumentsModule,
		ContainerTypesModule,
		DocumentTypesModule,
		AirlinesModule,
		BoxLabelsModule,
		CartonsModule,
		CashPurchasesModule,
		ShipmentsModule,
		FreightRfqModule,
		FreightPoModule,
		DocumentsModule,
		DailyContractsModule,
		TrackingModule,
		BillingModule,
	],
	controllers: [AppController],
	providers: [AppService, { provide: APP_GUARD, useClass: PortalAuthGuard }],
})
export class AppModule {}
