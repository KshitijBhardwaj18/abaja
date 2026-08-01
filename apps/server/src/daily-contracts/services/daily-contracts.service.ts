import {
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateDailyContractDto } from '../dto/create-daily-contract.dto';
import type { DailyContractsQueryDto } from '../dto/daily-contracts-query.dto';
import type { LogDailyContractItemDto } from '../dto/log-daily-contract-item.dto';
import type { UpdateDailyContractDto } from '../dto/update-daily-contract.dto';
import { DailyContractsAuditService } from './daily-contracts-audit.service';

@Injectable()
export class DailyContractsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditService: DailyContractsAuditService
	) {}

	// ── Queries ──

	async getAll(query: DailyContractsQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.DailyContractWhereInput = {};

		if (query.supplierId?.length) {
			where.supplierId = { in: query.supplierId };
		}

		if (query.dateFrom || query.dateTo) {
			where.issueDate = {
				...(query.dateFrom ? { gte: new Date(query.dateFrom) } : {}),
				...(query.dateTo ? { lte: new Date(query.dateTo) } : {}),
			};
		}

		if (query.search) {
			where.OR = [
				{ dcNumber: { contains: query.search, mode: 'insensitive' } },
				{
					supplier: {
						name: { contains: query.search, mode: 'insensitive' },
					},
				},
				{
					organisation: {
						name: { contains: query.search, mode: 'insensitive' },
					},
				},
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.dailyContract.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
				include: {
					organisation: { select: { id: true, name: true } },
					supplier: { select: { id: true, name: true } },
				},
			}),
			this.prisma.dailyContract.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async getSummary(id: string) {
		const dc = await this.prisma.dailyContract.findUnique({
			where: { id },
			select: {
				id: true,
				dcNumber: true,
				contractAmount: true,
				poNumber: true,
				isoReference: true,
				issueDate: true,
				expiryDate: true,
				duration: true,
				deliveryTerms: true,
				paymentTerms: true,
				deliverTo: true,
				supplierContact: true,
				organisation: { select: { id: true, name: true } },
				category: { select: { id: true, name: true } },
				supplier: { select: { id: true, name: true } },
				items: {
					select: { totalPrice: true, currency: true, exchangeRate: true },
				},
			},
		});

		if (!dc) {
			throw new NotFoundException(`Daily contract with id '${id}' not found`);
		}

		const loggedSoFar = dc.items.reduce((sum, item) => {
			const amount = Number(item.totalPrice);
			const currency = item.currency ?? 'OMR';
			if (currency === 'OMR') return sum + amount;
			const rate = Number(item.exchangeRate) || 0;
			return sum + amount * rate;
		}, 0);

		const contractAmount = Number(dc.contractAmount);

		return {
			...dc,
			loggedSoFar,
			remaining: contractAmount > 0 ? contractAmount - loggedSoFar : 0,
		};
	}

	async getById(id: string) {
		const dailyContract = await this.prisma.dailyContract.findUnique({
			where: { id },
			include: {
				organisation: { select: { id: true, name: true } },
				category: { select: { id: true, name: true } },
				supplier: { select: { id: true, name: true } },
				items: {
					include: {
						item: {
							select: { id: true, name: true, code: true, hsCode: true },
						},
						vehicles: true,
					},
				},
			},
		});

		if (!dailyContract) {
			throw new NotFoundException(`Daily contract with id '${id}' not found`);
		}

		return dailyContract;
	}

	// ── Create ──

	async create(dto: CreateDailyContractDto, actorId: string) {
		const maxRetries = 3;
		let dailyContract: { id: string } | null = null;
		let dcNumber = '';

		for (let attempt = 0; attempt < maxRetries; attempt++) {
			try {
				dailyContract = await this.prisma.$transaction(async (tx) => {
					dcNumber = await this.generateDcNumber(tx);
					return tx.dailyContract.create({
						data: {
							dcNumber,
							organisationId: dto.organisationId,
							categoryId: dto.categoryId,
							supplierId: dto.supplierId ?? null,
							contractAmount: dto.contractAmount,
							poNumber: dto.poNumber ?? null,
							isoReference: dto.isoReference ?? null,
							issueDate: new Date(dto.issueDate),
							duration: dto.duration ?? '',
							expiryDate: new Date(dto.expiryDate),
							deliveryTerms: dto.deliveryTerms ?? null,
							paymentTerms: dto.paymentTerms ?? null,
							deliverTo: dto.deliverTo ?? null,
							supplierContact: dto.supplierContact ?? null,
							notesSpecialTerms: dto.notesSpecialTerms ?? null,
							termsAndConditions: dto.termsAndConditions ?? [],
						},
						select: { id: true },
					});
				});
				break;
			} catch (error) {
				const isUniqueViolation =
					error instanceof Prisma.PrismaClientKnownRequestError &&
					error.code === 'P2002';
				if (!isUniqueViolation || attempt === maxRetries - 1) {
					throw isUniqueViolation
						? new ConflictException(
								'Failed to generate a unique DC number. Please try again.'
							)
						: error;
				}
			}
		}

		if (!dailyContract) {
			throw new ConflictException(
				'Failed to generate a unique DC number. Please try again.'
			);
		}

		const snapshot = await this.auditService.findSnapshot(dailyContract.id);
		if (snapshot) {
			this.auditService.emitCreated({
				dailyContractId: dailyContract.id,
				actorId,
				dcNumber,
				snapshot,
			});
		}

		return { message: 'Daily contract created successfully' };
	}

	// ── Update ──

	async update(id: string, dto: UpdateDailyContractDto, actorId: string) {
		const before = await this.auditService.findSnapshot(id);
		if (!before) {
			throw new NotFoundException(`Daily contract with id '${id}' not found`);
		}

		const data: Prisma.DailyContractUpdateInput = {};

		if (dto.organisationId !== undefined)
			data.organisation = { connect: { id: dto.organisationId } };
		if (dto.categoryId !== undefined)
			data.category = { connect: { id: dto.categoryId } };
		if (dto.supplierId !== undefined)
			data.supplier = dto.supplierId
				? { connect: { id: dto.supplierId } }
				: { disconnect: true };
		if (dto.contractAmount !== undefined)
			data.contractAmount = dto.contractAmount;
		if (dto.poNumber !== undefined) data.poNumber = dto.poNumber ?? null;
		if (dto.isoReference !== undefined)
			data.isoReference = dto.isoReference ?? null;
		if (dto.issueDate !== undefined) data.issueDate = new Date(dto.issueDate);
		if (dto.duration !== undefined) data.duration = dto.duration;
		if (dto.expiryDate !== undefined)
			data.expiryDate = new Date(dto.expiryDate);
		if (dto.deliveryTerms !== undefined)
			data.deliveryTerms = dto.deliveryTerms ?? null;
		if (dto.paymentTerms !== undefined)
			data.paymentTerms = dto.paymentTerms ?? null;
		if (dto.deliverTo !== undefined) data.deliverTo = dto.deliverTo ?? null;
		if (dto.supplierContact !== undefined)
			data.supplierContact = dto.supplierContact ?? null;
		if (dto.notesSpecialTerms !== undefined)
			data.notesSpecialTerms = dto.notesSpecialTerms ?? null;
		if (dto.termsAndConditions !== undefined)
			data.termsAndConditions = dto.termsAndConditions;

		await this.prisma.dailyContract.update({ where: { id }, data });

		const after = await this.auditService.findSnapshot(id);
		if (after) {
			this.auditService.emitUpdated({
				dailyContractId: id,
				actorId,
				before,
				after,
			});
		}

		return { message: 'Daily contract updated successfully' };
	}

	// ── Delete ──

	async delete(id: string, actorId: string) {
		const snapshot = await this.auditService.findSnapshot(id);
		if (!snapshot) {
			throw new NotFoundException(`Daily contract with id '${id}' not found`);
		}

		this.auditService.emitDeleted({
			dailyContractId: id,
			actorId,
			snapshot,
		});

		await this.prisma.dailyContract.delete({ where: { id } });
		return { message: 'Daily contract deleted successfully' };
	}

	// ── Log Item ──

	async logItem(
		dailyContractId: string,
		dto: LogDailyContractItemDto,
		actorId: string
	) {
		const { contractItem, dcNumber } = await this.prisma.$transaction(
			async (tx) => {
				const contract = await tx.dailyContract.findUnique({
					where: { id: dailyContractId },
					select: { id: true, dcNumber: true },
				});

				if (!contract) {
					throw new NotFoundException(
						`Daily contract with id '${dailyContractId}' not found`
					);
				}

				const item = await tx.dailyContractItem.create({
					data: {
						dailyContractId,
						itemId: dto.itemId,
						purchaseType: dto.purchaseType,
						quantity: dto.quantity,
						uom: dto.uom,
						unitPrice: dto.unitPrice,
						vat: dto.vat,
						totalPrice: dto.totalPrice,
						currency: dto.currency ?? null,
						exchangeRate: dto.exchangeRate ?? null,
						vehicles: dto.vehicles?.length
							? {
									create: dto.vehicles.map((v) => ({
										vehicleType: v.vehicleType,
										vehicleNumber: v.vehicleNumber,
										tripNumber: v.tripNumber ?? null,
										quantity: v.quantity,
										uom: v.uom,
										rate: v.rate,
										amount: v.amount,
									})),
								}
							: undefined,
					},
					include: {
						item: { select: { id: true, name: true, code: true } },
						vehicles: true,
					},
				});

				return { contractItem: item, dcNumber: contract.dcNumber };
			}
		);

		this.auditService.emitItemLogged({
			dailyContractId,
			actorId,
			dcNumber,
			itemName: contractItem.item?.name ?? 'Unknown',
			quantity: dto.quantity,
			uom: dto.uom,
			totalPrice: dto.totalPrice,
		});

		return contractItem;
	}

	// ── Number generation ──

	private async generateDcNumber(
		tx: Prisma.TransactionClient
	): Promise<string> {
		const prefix = 'DR';

		const lastDc = await tx.dailyContract.findFirst({
			where: { dcNumber: { startsWith: prefix } },
			orderBy: { createdAt: 'desc' },
			select: { dcNumber: true },
		});

		let sequence = 1;
		if (lastDc) {
			const parts = lastDc.dcNumber.split('/');
			const lastSeq = Number.parseInt(parts[parts.length - 1], 10);
			if (!Number.isNaN(lastSeq)) {
				sequence = lastSeq + 1;
			}
		}

		return `${prefix}/${String(sequence).padStart(4, '0')}`;
	}
}
