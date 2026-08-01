import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import {
	FreightQuoteFieldType,
	FreightRequestSupplierStatus,
	Prisma as PrismaNamespace,
} from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { ShipmentsAuditService } from 'src/shipments/services/shipments-audit.service';
import type { SaveFieldValuesDto } from '../dto/save-field-values.dto';

@Injectable()
export class FreightRfqService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditService: ShipmentsAuditService
	) {}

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

	async addForwarders(
		freightRequestId: string,
		supplierIds: string[],
		actorId: string
	) {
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

		const suppliers = await this.prisma.supplier.findMany({
			where: { id: { in: newIds } },
			select: { name: true },
		});
		this.auditService.emitForwardersAdded({
			freightRequestId,
			actorId,
			supplierNames: suppliers.map((s) => s.name),
		});

		return { added: newIds.length };
	}

	async removeForwarder(freightRequestSupplierId: string, actorId: string) {
		const frs = await this.prisma.freightRequestSupplier.findUnique({
			where: { id: freightRequestSupplierId },
			include: { supplier: { select: { name: true } } },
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

		this.auditService.emitForwarderRemoved({
			freightRequestId: frs.freightRequestId,
			actorId,
			supplierName: frs.supplier.name,
		});

		return { removed: true };
	}

	async sendRfqToForwarders(
		freightRequestId: string,
		supplierIds: string[],
		actorId: string
	) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: { id: true, status: true },
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		await this.prisma.$transaction(async (tx) => {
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
		});

		const suppliers = await this.prisma.supplier.findMany({
			where: { id: { in: supplierIds } },
			select: { name: true },
		});
		this.auditService.emitRfqSent({
			freightRequestId,
			actorId,
			supplierNames: suppliers.map((s) => s.name),
		});

		return { sent: true };
	}

	// ── Quote comparison ──

	async getQuoteComparison(freightRequestId: string) {
		const [fr, quoteFields] = await Promise.all([
			this.prisma.freightRequest.findUnique({
				where: { id: freightRequestId },
				select: {
					id: true,
					awardedSupplierId: true,
					freightRequestSuppliers: {
						where: {
							selectionStatus: {
								in: [
									FreightRequestSupplierStatus.INVITED,
									FreightRequestSupplierStatus.INVITED,
									FreightRequestSupplierStatus.QUOTE_DRAFTED,
									FreightRequestSupplierStatus.LOCKED,
									FreightRequestSupplierStatus.RESPONDED,
								],
							},
						},
						include: {
							supplier: { select: { id: true, name: true } },
							quoteFieldValues: true,
						},
						orderBy: { createdAt: 'asc' },
					},
				},
			}),
			this.prisma.freightQuoteField.findMany({
				where: { freightRequestId },
				orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
			}),
		]);

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		const suppliers = fr.freightRequestSuppliers.map((frs) => {
			const fieldValues: Record<string, number | null> = {};
			for (const fv of frs.quoteFieldValues) {
				fieldValues[fv.freightQuoteFieldId] = fv.numericValue
					? Number(fv.numericValue)
					: null;
			}

			return {
				id: frs.id,
				supplier: frs.supplier,
				incoterm: frs.incoterm,
				transitDays: frs.transitDays,
				rateValidUntil: frs.rateValidUntil,
				paymentTerms: frs.paymentTerms,
				certifications: frs.certifications,
				currency: frs.currency,
				totalAddedCost: frs.totalAddedCost ? Number(frs.totalAddedCost) : null,
				landedCost: frs.landedCost ? Number(frs.landedCost) : null,
				fieldValues,
			};
		});

		return {
			id: fr.id,
			awardedSupplierId: fr.awardedSupplierId,
			quoteFields: quoteFields.map((f) => ({
				id: f.id,
				name: f.name,
				fieldType: f.fieldType,
				sortOrder: f.sortOrder,
			})),
			suppliers,
		};
	}

	// ── Dynamic quote fields ──

	async addQuoteField(
		freightRequestId: string,
		name: string,
		actorId: string,
		fieldType: FreightQuoteFieldType = FreightQuoteFieldType.CURRENCY
	) {
		const maxOrder = await this.prisma.freightQuoteField.aggregate({
			where: { freightRequestId },
			_max: { sortOrder: true },
		});

		const result = await this.prisma.freightQuoteField.create({
			data: {
				freightRequestId,
				name,
				fieldType,
				sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
			},
		});

		this.auditService.emitQuoteFieldAdded({
			freightRequestId,
			actorId,
			fieldName: name,
		});

		return result;
	}

	async renameQuoteField(fieldId: string, name: string, actorId: string) {
		const field = await this.prisma.freightQuoteField.findUnique({
			where: { id: fieldId },
		});

		if (!field) {
			throw new NotFoundException('Quote field not found');
		}

		const result = await this.prisma.freightQuoteField.update({
			where: { id: fieldId },
			data: { name },
		});

		if (field.name !== name) {
			this.auditService.emitQuoteFieldRenamed({
				freightRequestId: field.freightRequestId,
				actorId,
				oldName: field.name,
				newName: name,
			});
		}

		return result;
	}

	async deleteQuoteField(fieldId: string, actorId: string) {
		const field = await this.prisma.freightQuoteField.findUnique({
			where: { id: fieldId },
			select: { id: true, freightRequestId: true, name: true },
		});

		if (!field) {
			throw new NotFoundException('Quote field not found');
		}

		await this.prisma.freightQuoteField.delete({
			where: { id: fieldId },
		});

		// Recalculate totals for all suppliers of this freight request
		await this.recalculateTotals(field.freightRequestId);

		this.auditService.emitQuoteFieldDeleted({
			freightRequestId: field.freightRequestId,
			actorId,
			fieldName: field.name,
		});

		return { deleted: true };
	}

	async saveFieldValues(
		freightRequestSupplierId: string,
		dto: SaveFieldValuesDto,
		actorId: string
	) {
		const frs = await this.prisma.freightRequestSupplier.findUnique({
			where: { id: freightRequestSupplierId },
			include: { supplier: { select: { name: true } } },
		});

		if (!frs) {
			throw new NotFoundException('Forwarder not found');
		}

		await this.prisma.$transaction(async (tx) => {
			// Update predefined fields
			await tx.freightRequestSupplier.update({
				where: { id: freightRequestSupplierId },
				data: {
					incoterm: dto.incoterm,
					transitDays: dto.transitDays,
					rateValidUntil: dto.rateValidUntil
						? new Date(dto.rateValidUntil)
						: dto.rateValidUntil === null
							? null
							: undefined,
					paymentTerms: dto.paymentTerms,
					certifications: dto.certifications,
					currency: dto.currency,
					selectionStatus: FreightRequestSupplierStatus.RESPONDED,
					respondedAt: new Date(),
				},
			});

			// Upsert dynamic field values
			for (const fv of dto.values) {
				await tx.freightQuoteFieldValue.upsert({
					where: {
						freightQuoteFieldId_freightRequestSupplierId: {
							freightQuoteFieldId: fv.fieldId,
							freightRequestSupplierId,
						},
					},
					create: {
						freightQuoteFieldId: fv.fieldId,
						freightRequestSupplierId,
						numericValue:
							fv.numericValue != null
								? new PrismaNamespace.Decimal(fv.numericValue)
								: null,
					},
					update: {
						numericValue:
							fv.numericValue != null
								? new PrismaNamespace.Decimal(fv.numericValue)
								: null,
					},
				});
			}

			// Recalculate totalAddedCost and landedCost
			await this.recalculateSupplierTotals(tx, freightRequestSupplierId);
		});

		const updated = await this.prisma.freightRequestSupplier.findUnique({
			where: { id: freightRequestSupplierId },
			select: { totalAddedCost: true },
		});

		this.auditService.emitQuoteReceived({
			freightRequestId: frs.freightRequestId,
			actorId,
			supplierName: frs.supplier.name,
			totalAddedCost: updated?.totalAddedCost
				? Number(updated.totalAddedCost)
				: null,
		});

		return { saved: true };
	}

	private async recalculateSupplierTotals(
		tx: Parameters<Parameters<typeof this.prisma.$transaction>[0]>[0],
		freightRequestSupplierId: string
	) {
		const aggregate = await tx.freightQuoteFieldValue.aggregate({
			where: { freightRequestSupplierId },
			_sum: { numericValue: true },
		});

		const totalAddedCost =
			aggregate._sum.numericValue ?? new PrismaNamespace.Decimal(0);

		await tx.freightRequestSupplier.update({
			where: { id: freightRequestSupplierId },
			data: {
				totalAddedCost,
				landedCost: totalAddedCost,
			},
		});
	}

	private async recalculateTotals(freightRequestId: string) {
		const suppliers = await this.prisma.freightRequestSupplier.findMany({
			where: { freightRequestId },
			select: { id: true },
		});

		for (const supplier of suppliers) {
			const aggregate = await this.prisma.freightQuoteFieldValue.aggregate({
				where: { freightRequestSupplierId: supplier.id },
				_sum: { numericValue: true },
			});

			const totalAddedCost =
				aggregate._sum.numericValue ?? new PrismaNamespace.Decimal(0);

			await this.prisma.freightRequestSupplier.update({
				where: { id: supplier.id },
				data: {
					totalAddedCost,
					landedCost: totalAddedCost,
				},
			});
		}
	}

	// ── Award / Unaward ──

	async awardForwarder(
		freightRequestId: string,
		freightRequestSupplierId: string,
		actorId: string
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
			include: { supplier: { select: { name: true } } },
		});

		if (!frs) {
			throw new BadRequestException('Supplier not found or has not responded');
		}

		const result = await this.prisma.freightRequest.update({
			where: { id: freightRequestId },
			data: {
				awardedSupplierId: freightRequestSupplierId,
			},
			select: {
				id: true,
				awardedSupplierId: true,
			},
		});

		this.auditService.emitAwarded({
			freightRequestId,
			actorId,
			supplierName: frs.supplier.name,
		});

		return result;
	}

	async sendReminder(
		freightRequestId: string,
		freightRequestSupplierIds: string[],
		actorId: string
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

		if (result.count > 0) {
			const suppliers = await this.prisma.freightRequestSupplier.findMany({
				where: { id: { in: freightRequestSupplierIds } },
				include: { supplier: { select: { name: true } } },
			});
			this.auditService.emitReminderSent({
				freightRequestId,
				actorId,
				supplierNames: suppliers.map((s) => s.supplier.name),
			});
		}

		return { reminded: result.count };
	}

	async unawardForwarder(freightRequestId: string, actorId: string) {
		const fr = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: {
				id: true,
				awardedSupplierId: true,
				awardedSupplier: {
					select: { supplier: { select: { name: true } } },
				},
			},
		});

		if (!fr) {
			throw new NotFoundException('Freight request not found');
		}

		if (!fr.awardedSupplierId) {
			throw new BadRequestException('No forwarder is currently awarded');
		}

		const result = await this.prisma.freightRequest.update({
			where: { id: freightRequestId },
			data: { awardedSupplierId: null },
			select: {
				id: true,
				awardedSupplierId: true,
			},
		});

		this.auditService.emitUnawarded({
			freightRequestId,
			actorId,
			supplierName: fr.awardedSupplier?.supplier?.name ?? 'Unknown',
		});

		return result;
	}
}
