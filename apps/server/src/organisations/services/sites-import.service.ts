import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OrganisationSitesService } from './organisation-sites.service';
import { SitesParseService } from './sites-parse.service';

@Injectable()
export class SitesImportService {
	private readonly logger = new Logger(SitesImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: SitesParseService,
		private readonly sitesService: OrganisationSitesService
	) {}

	async uploadSites(file: Express.Multer.File) {
		const { sites } = this.parseService.parseSites(file.buffer);

		let created = 0;
		let skipped = 0;

		for (const row of sites) {
			const org = await this.prisma.organisation.findUnique({
				where: { code: row.orgCode },
				select: { id: true },
			});

			if (!org) {
				this.logger.warn(
					`Organisation with code '${row.orgCode}' not found, skipping row`
				);
				skipped++;
				continue;
			}

			if (row.siteCode) {
				const existingSite = await this.prisma.organisationSite.findUnique({
					where: { code: row.siteCode },
					select: { id: true },
				});

				if (existingSite) {
					await this.prisma.organisationSite.update({
						where: { id: existingSite.id },
						data: { name: row.siteName },
					});
					await this.prisma.siteOrganisation.upsert({
						where: {
							siteId_organisationId: {
								siteId: existingSite.id,
								organisationId: org.id,
							},
						},
						update: {},
						create: { siteId: existingSite.id, organisationId: org.id },
					});
					created++;
					continue;
				}

				await this.prisma.organisationSite.create({
					data: {
						name: row.siteName,
						code: row.siteCode,
						isActive: false,
						organisations: { create: [{ organisationId: org.id }] },
					},
				});
				created++;
			} else {
				const code = await this.sitesService.generateUniqueCode(row.siteName);
				await this.prisma.organisationSite.create({
					data: {
						name: row.siteName,
						code,
						isActive: false,
						organisations: { create: [{ organisationId: org.id }] },
					},
				});
				created++;
			}
		}

		this.logger.log(
			`Sites upload: ${created} created/updated, ${skipped} skipped`
		);
		return {
			success: true,
			message: `Sites uploaded: ${created} created/updated, ${skipped} skipped (invalid org code)`,
			created,
			skipped,
		};
	}
}
