import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { FreightRequestSupplierStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { SaveFreightQuoteDto } from '../dto/save-freight-quote.dto';

@Injectable()
export class FreightRfqService {
	constructor(private readonly prisma: PrismaService) {}

	async getFreightRfqDetail(freightRequestId: string) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: {
				id: true,
				requestNumber: true,
				status: true,
				modeOfTransport: true,
				awardedSupplierId: true,
				cargoItems: {
					include: {
						poLineItem: { select: { hsCode: true } },
					},
					orderBy: { createdAt: 'asc' },
				},
				freightRequestSuppliers: {
					include: {
						supplier: {
							select: {
								id: true,
								name: true,
								email: true,
								code: true,
								country: true,
							},
						},
					},
					orderBy: { createdAt: 'asc' },
				},
			},
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		return fr;
	}

	async addForwarders(freightRequestId: string, supplierIds: string[]) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: { id: true },
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		const existing = await this.prisma.freightRequestSupplier.findMany({
			where: { freightRequestId, supplierId: { in: supplierIds } },
			select: { supplierId: true },
		});

		const existingSet = new Set(existing.map((e) => e.supplierId));
		const newIds = supplierIds.filter((id) => !existingSet.has(id));

		if (newIds.length === 0) {
			return { added: 0 };
		}

		await this.prisma.freightRequestSupplier.createMany({
			data: newIds.map((supplierId) => ({
				freightRequestId,
				supplierId,
				selectionStatus: FreightRequestSupplierStatus.DRAFT,
			})),
			skipDuplicates: true,
		});

		return { added: newIds.length };
	}

	async removeForwarder(freightRequestSupplierId: string) {
		const frs = await this.prisma.freightRequestSupplier.findUnique({
			where: { id: freightRequestSupplierId },
		});

		if (!frs) {
			throw new NotFoundException('Forwarder not found');
		}

		if (frs.selectionStatus !== FreightRequestSupplierStatus.DRAFT) {
			throw new BadRequestException(
				'Only forwarders with DRAFT status can be removed'
			);
		}

		await this.prisma.freightRequestSupplier.delete({
			where: { id: freightRequestSupplierId },
		});

		return { removed: true };
	}

	async sendRfqToForwarders(freightRequestId: string, supplierIds: string[]) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: { id: true, status: true },
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		return this.prisma.$transaction(async (tx) => {
			const now = new Date();

			await tx.freightRequestSupplier.updateMany({
				where: {
					freightRequestId,
					supplierId: { in: supplierIds },
					selectionStatus: FreightRequestSupplierStatus.DRAFT,
				},
				data: {
					selectionStatus: FreightRequestSupplierStatus.INVITED,
					sendAt: now,
				},
			});

			if (fr.status === 'NOT_SENT') {
				await tx.freightRequest.update({
					where: { id: freightRequestId },
					data: { status: 'RFQ_SENT' },
				});
			}

			return { sent: true };
		});
	}

	async saveQuote(freightRequestSupplierId: string, dto: SaveFreightQuoteDto) {
		const frs = await this.prisma.freightRequestSupplier.findUnique({
			where: { id: freightRequestSupplierId },
		});

		if (!frs) {
			throw new NotFoundException('Forwarder not found');
		}

		return this.prisma.freightRequestSupplier.update({
			where: { id: freightRequestSupplierId },
			data: {
				transitDays: dto.transitDays,
				rateValidUntil: dto.rateValidUntil
					? new Date(dto.rateValidUntil)
					: undefined,
				paymentTerms: dto.paymentTerms,
				certifications: dto.certifications,
				currency: dto.currency,
				originSubtotal: dto.originSubtotal,
				freightSubtotal: dto.freightSubtotal,
				destinationSubtotal: dto.destinationSubtotal,
				destCustomsDuties: dto.destCustomsDuties,
				quotedTotal: dto.quotedTotal,
				selectionStatus: FreightRequestSupplierStatus.RESPONDED,
				respondedAt: new Date(),
			},
			include: {
				supplier: {
					select: {
						id: true,
						name: true,
						email: true,
						code: true,
						country: true,
					},
				},
			},
		});
	}

	async getQuoteComparison(freightRequestId: string) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: {
				id: true,
				awardedSupplierId: true,
				freightRequestSuppliers: {
					where: {
						selectionStatus: {
							in: [
								FreightRequestSupplierStatus.INVITED,
								FreightRequestSupplierStatus.RESPONDED,
							],
						},
					},
					include: {
						supplier: { select: { id: true, name: true } },
					},
					orderBy: { createdAt: 'asc' },
				},
			},
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		const suppliers = fr.freightRequestSuppliers.map((frs) => ({
			id: frs.id,
			supplier: frs.supplier,
			transitDays: frs.transitDays,
			rateValidUntil: frs.rateValidUntil,
			paymentTerms: frs.paymentTerms,
			certifications: frs.certifications,
			currency: frs.currency,
			originSubtotal: frs.originSubtotal ? Number(frs.originSubtotal) : null,
			freightSubtotal: frs.freightSubtotal ? Number(frs.freightSubtotal) : null,
			destinationSubtotal: frs.destinationSubtotal
				? Number(frs.destinationSubtotal)
				: null,
			quotedTotal: frs.quotedTotal ? Number(frs.quotedTotal) : null,
			destCustomsDuties: frs.destCustomsDuties
				? Number(frs.destCustomsDuties)
				: null,
		}));

		return {
			id: fr.id,
			awardedSupplierId: fr.awardedSupplierId,
			suppliers,
		};
	}

	async awardForwarder(
		freightRequestId: string,
		freightRequestSupplierId: string
	) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: { id: true },
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		const frs = await this.prisma.freightRequestSupplier.findFirst({
			where: {
				id: freightRequestSupplierId,
				freightRequestId,
			},
		});

		if (!frs) {
			throw new BadRequestException('Supplier not found or has not responded');
		}

		// if (frs.selectionStatus !== FreightRequestSupplierStatus.RESPONDED) {
		// 	throw new BadRequestException('Supplier has not responded');
		// }

		return this.prisma.freightRequest.update({
			where: { id: freightRequestId },
			data: {
				awardedSupplierId: freightRequestSupplierId,
			},
			select: {
				id: true,
				awardedSupplierId: true,
			},
		});
	}

	async sendReminder(
		freightRequestId: string,
		freightRequestSupplierIds: string[]
	) {
		const now = new Date();

		const result = await this.prisma.freightRequestSupplier.updateMany({
			where: {
				freightRequestId,
				id: { in: freightRequestSupplierIds },
				selectionStatus: {
					in: [
						FreightRequestSupplierStatus.INVITED,
						FreightRequestSupplierStatus.QUOTE_DRAFTED,
					],
				},
			},
			data: { lastReminderSentAt: now },
		});

		return { reminded: result.count };
	}

	async unawardForwarder(freightRequestId: string) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: { id: true, awardedSupplierId: true },
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		if (!fr.awardedSupplierId) {
			throw new BadRequestException('No forwarder is currently awarded');
		}

		return this.prisma.freightRequest.update({
			where: { id: freightRequestId },
			data: { awardedSupplierId: null },
			select: {
				id: true,
				awardedSupplierId: true,
			},
		});
	}
}
