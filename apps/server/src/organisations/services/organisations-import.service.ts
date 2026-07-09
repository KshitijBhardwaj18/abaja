import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrganisationsService } from './organisations.service';
import { OrganisationsParseService } from './organisations-parse.service';

@Injectable()
export class OrganisationsImportService {
	private readonly logger = new Logger(OrganisationsImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: OrganisationsParseService,
		private readonly organisationsService: OrganisationsService
	) {}

	async uploadOrganisations(file: Express.Multer.File) {
		const { organisations } = this.parseService.parseOrganisations(file.buffer);

		let created = 0;
		let updated = 0;

		for (const row of organisations) {
			const existing = await this.prisma.organisation.findUnique({
				where: { code: row.code },
				select: { id: true },
			});

			if (existing) {
				await this.organisationsService.updateOrganisation(existing.id, {
					name: row.name,
					isoFormNumber: row.isoFormNumber,
					address: row.address,
				});
				await this.syncActiveState(existing.id, row.isActive);
				updated++;
			} else {
				const org = await this.organisationsService.createOrganisation({
					code: row.code,
					name: row.name,
					isoFormNumber: row.isoFormNumber,
					address: row.address,
					isFMApprovalRequired: false,
				});
				await this.syncActiveState(org.id, row.isActive);
				created++;
			}
		}

		this.logger.log(
			`Organisations upload: ${created} created, ${updated} updated`
		);
		return {
			success: true,
			message: `Organisations uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async syncActiveState(id: string, desiredIsActive: boolean) {
		const current = await this.prisma.organisation.findUnique({
			where: { id },
			select: { isActive: true },
		});
		if (current && current.isActive !== desiredIsActive) {
			await this.organisationsService.toggleActive(id);
		}
	}
}
