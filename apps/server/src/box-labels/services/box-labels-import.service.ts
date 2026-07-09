import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import type { ParsedBoxLabelRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { BoxLabelsParseService } from './box-labels-parse.service';

@Injectable()
export class BoxLabelsImportService {
	private readonly logger = new Logger(BoxLabelsImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly parseService: BoxLabelsParseService
	) {}

	async uploadBoxLabels(file: Express.Multer.File) {
		const { boxLabels } = this.parseService.parseBoxLabels(file.buffer);

		const category = await this.prisma.category.findFirst({
			where: { showBoxSpec: true },
			select: { id: true },
		});
		if (!category) {
			throw new BadRequestException(
				'A category with Box Master enabled must exist before box/labels can be imported — enable it under Master Data → Categories first'
			);
		}

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const row of boxLabels) {
				const result = await this.upsertBoxLabel(tx, row, category.id);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`Box/Labels upload: ${created} created, ${updated} updated`
		);
		return {
			success: true,
			message: `Box/Labels uploaded: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsertBoxLabel(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		row: ParsedBoxLabelRow,
		categoryId: string
	): Promise<'created' | 'updated'> {
		const existing = await tx.boxLabel.findUnique({
			where: { code: row.code },
		});

		const data = {
			code: row.code,
			refNumber: row.refNumber ?? '',
			description: row.description ?? '',
			sizeL: row.sizeL,
			sizeB: row.sizeB,
			sizeH: row.sizeH,
			colour: row.colour,
			board: row.board,
			isActive: row.isActive,
		};

		if (existing) {
			await tx.boxLabel.update({ where: { id: existing.id }, data });
			return 'updated';
		}

		await tx.boxLabel.create({ data: { ...data, categoryId } });
		return 'created';
	}
}
