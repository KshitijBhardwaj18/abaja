import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SuppliersService } from './suppliers.service';
import { SuppliersParseService } from './suppliers-parse.service';

@Injectable()
export class SuppliersImportService {
	private readonly logger = new Logger(SuppliersImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: SuppliersParseService,
		private readonly suppliersService: SuppliersService
	) {}

	async uploadSuppliers(file: Express.Multer.File, actorId: string) {
		const { suppliers } = this.parseService.parseSuppliers(file.buffer);

		let created = 0;
		let skipped = 0;

		for (const row of suppliers) {
			const existing = await this.prisma.supplier.findUnique({
				where: { email: row.email },
				select: { id: true },
			});

			if (existing) {
				this.logger.warn(
					`Supplier with email '${row.email}' already exists, skipping row`
				);
				skipped++;
				continue;
			}

			// Reuses the standard create flow — generates a code, creates the
			// linked user, sends the onboarding invite, and logs the audit
			// event exactly as a manual "Add Supplier" would.
			await this.suppliersService.createSupplier(
				{
					name: row.name,
					email: row.email,
					types: row.types,
					country: row.country,
				},
				actorId
			);
			created++;
		}

		this.logger.log(`Suppliers upload: ${created} created, ${skipped} skipped`);
		return {
			success: true,
			message: `Suppliers uploaded: ${created} created, ${skipped} skipped (already existed)`,
			created,
			updated: skipped,
		};
	}
}
