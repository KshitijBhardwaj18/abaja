import {
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@repo/db';
import { AttachmentsService } from 'src/attachments/services/attachments.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CashPurchasesQueryDto } from '../dto/cash-purchases-query.dto';
import type { CreateCashPurchaseDto } from '../dto/create-cash-purchase.dto';
import type { UpdateCashPurchaseDto } from '../dto/update-cash-purchase.dto';
import { CashPurchasesAuditService } from './cash-purchases-audit.service';

@Injectable()
export class CashPurchasesService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly attachmentsService: AttachmentsService,
		private readonly auditService: CashPurchasesAuditService
	) {}

	// ── Queries ──

	async getAll(query: CashPurchasesQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.CashPurchaseWhereInput = {};

		if (query.organisationId?.length) {
			where.organisationId = { in: query.organisationId };
		}

		if (query.handlerId?.length) {
			where.handlerId = { in: query.handlerId };
		}

		if (query.search) {
			where.OR = [
				{ cpNumber: { contains: query.search, mode: 'insensitive' } },
				{
					supplier: {
						name: { contains: query.search, mode: 'insensitive' },
					},
				},
				{
					items: {
						some: {
							item: {
								name: { contains: query.search, mode: 'insensitive' },
							},
						},
					},
				},
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.cashPurchase.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
				include: {
					requisition: { select: { id: true, requisitionNumber: true } },
					organisation: { select: { id: true, name: true } },
					category: { select: { id: true, name: true } },
					supplier: { select: { id: true, name: true } },
					handler: { select: { id: true, name: true } },
					items: {
						include: {
							item: { select: { id: true, name: true } },
						},
					},
				},
			}),
			this.prisma.cashPurchase.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async getById(id: string) {
		const cashPurchase = await this.prisma.cashPurchase.findUnique({
			where: { id },
			include: {
				requisition: { select: { id: true, requisitionNumber: true } },
				organisation: { select: { id: true, name: true } },
				site: { select: { id: true, name: true } },
				category: { select: { id: true, name: true } },
				supplier: { select: { id: true, name: true } },
				handler: { select: { id: true, name: true } },
				logOnBehalfOf: { select: { id: true, name: true } },
				items: {
					include: {
						item: { select: { id: true, name: true, code: true } },
					},
				},
			},
		});

		if (!cashPurchase) {
			throw new NotFoundException(`Cash purchase with id '${id}' not found`);
		}

		return cashPurchase;
	}

	// ── Create ──

	async create(
		dto: CreateCashPurchaseDto,
		actorId: string,
		receipt?: Express.Multer.File
	) {
		const totalAmount = dto.items.reduce(
			(sum, item) => sum + item.quantity * item.amount,
			0
		);

		const maxRetries = 3;
		let cashPurchase: { id: string } | null = null;
		let cpNumber = '';

		for (let attempt = 0; attempt < maxRetries; attempt++) {
			cpNumber = await this.generateCpNumber();
			try {
				cashPurchase = await this.prisma.cashPurchase.create({
					data: {
						cpNumber,
						requisitionId: dto.requisitionId,
						organisationId: dto.organisationId,
						siteId: dto.siteId ?? null,
						categoryId: dto.categoryId,
						supplierId: dto.supplierId ?? null,
						handlerId: dto.handlerId ?? null,
						logOnBehalfOfId: dto.logOnBehalfOfId ?? null,
						purchaseDate: new Date(dto.purchaseDate),
						totalAmount,
						receiptNumber: dto.receiptNumber ?? null,
						notes: dto.notes ?? null,
						items: {
							create: dto.items.map((item) => ({
								itemId: item.itemId,
								quantity: item.quantity,
								uom: item.uom,
								amount: item.amount,
							})),
						},
					},
					select: { id: true },
				});
				break;
			} catch (error) {
				const isUniqueViolation =
					error instanceof Prisma.PrismaClientKnownRequestError &&
					error.code === 'P2002';
				if (!isUniqueViolation || attempt === maxRetries - 1) {
					throw isUniqueViolation
						? new ConflictException(
								'Failed to generate a unique CP number. Please try again.'
							)
						: error;
				}
			}
		}

		if (!cashPurchase) {
			throw new ConflictException(
				'Failed to generate a unique CP number. Please try again.'
			);
		}

		if (receipt) {
			await this.uploadReceipt(cashPurchase.id, receipt);
		}

		const snapshot = await this.auditService.findSnapshot(cashPurchase.id);
		if (snapshot) {
			this.auditService.emitCreated({
				cashPurchaseId: cashPurchase.id,
				actorId,
				cpNumber,
				snapshot,
				hasReceipt: !!receipt,
			});
		}

		return { message: 'Cash purchase created successfully' };
	}

	// ── Update ──

	async update(
		id: string,
		dto: UpdateCashPurchaseDto,
		actorId: string,
		receipt?: Express.Multer.File
	) {
		const before = await this.auditService.findSnapshot(id);
		if (!before) {
			throw new NotFoundException(`Cash purchase with id '${id}' not found`);
		}

		const data: Prisma.CashPurchaseUpdateInput = {};

		if (dto.requisitionId !== undefined)
			data.requisition = { connect: { id: dto.requisitionId } };
		if (dto.organisationId !== undefined)
			data.organisation = { connect: { id: dto.organisationId } };
		if (dto.siteId !== undefined)
			data.site = dto.siteId
				? { connect: { id: dto.siteId } }
				: { disconnect: true };
		if (dto.categoryId !== undefined)
			data.category = { connect: { id: dto.categoryId } };
		if (dto.supplierId !== undefined)
			data.supplier = dto.supplierId
				? { connect: { id: dto.supplierId } }
				: { disconnect: true };
		if (dto.handlerId !== undefined)
			data.handler = dto.handlerId
				? { connect: { id: dto.handlerId } }
				: { disconnect: true };
		if (dto.logOnBehalfOfId !== undefined)
			data.logOnBehalfOf = dto.logOnBehalfOfId
				? { connect: { id: dto.logOnBehalfOfId } }
				: { disconnect: true };
		if (dto.purchaseDate !== undefined)
			data.purchaseDate = new Date(dto.purchaseDate);
		if (dto.receiptNumber !== undefined)
			data.receiptNumber = dto.receiptNumber ?? null;
		if (dto.notes !== undefined) data.notes = dto.notes ?? null;

		if (dto.items !== undefined) {
			const totalAmount = dto.items.reduce(
				(sum, item) => sum + item.quantity * item.amount,
				0
			);
			data.totalAmount = totalAmount;
			data.items = {
				deleteMany: {},
				create: dto.items.map((item) => ({
					itemId: item.itemId,
					quantity: item.quantity,
					uom: item.uom,
					amount: item.amount,
				})),
			};
		}

		if (receipt) {
			await this.deleteReceipt(before.receiptUrl);
			const { url, meta } = await this.attachmentsService.uploadFile(
				receipt,
				`cash-purchases/${id}`
			);
			data.receiptUrl = url;
			data.receiptMeta = meta as Prisma.InputJsonValue;
		} else if (dto.removeReceipt) {
			await this.deleteReceipt(before.receiptUrl);
			data.receiptUrl = null;
			data.receiptMeta = Prisma.DbNull;
		}

		await this.prisma.cashPurchase.update({ where: { id }, data });

		const after = await this.auditService.findSnapshot(id);
		if (after) {
			this.auditService.emitUpdated({
				cashPurchaseId: id,
				actorId,
				before,
				after,
				receiptUploaded: !!receipt,
				receiptRemoved: !!dto.removeReceipt && !receipt,
			});
		}

		return { message: 'Cash purchase updated successfully' };
	}

	// ── Delete ──

	async delete(id: string, actorId: string) {
		const snapshot = await this.auditService.findSnapshot(id);
		if (!snapshot) {
			throw new NotFoundException(`Cash purchase with id '${id}' not found`);
		}

		this.auditService.emitDeleted({
			cashPurchaseId: id,
			actorId,
			snapshot,
		});

		await this.deleteReceipt(snapshot.receiptUrl);
		await this.prisma.cashPurchase.delete({ where: { id } });
		return { message: 'Cash purchase deleted successfully' };
	}

	// ── Receipt helpers ──

	private async uploadReceipt(
		cashPurchaseId: string,
		file: Express.Multer.File
	) {
		const { url, meta, key } = await this.attachmentsService.uploadFile(
			file,
			`cash-purchases/${cashPurchaseId}`
		);
		try {
			await this.prisma.cashPurchase.update({
				where: { id: cashPurchaseId },
				data: {
					receiptUrl: url,
					receiptMeta: meta as Prisma.InputJsonValue,
				},
			});
		} catch (error) {
			await this.attachmentsService.deleteFileByKey(key);
			throw error;
		}
	}

	private async deleteReceipt(receiptUrl: string | null) {
		if (!receiptUrl) return;
		await this.attachmentsService.deleteFileByUrl(receiptUrl);
	}

	// ── Number generation ──

	private async generateCpNumber(): Promise<string> {
		const now = new Date();
		const yy = String(now.getFullYear()).slice(-2);
		const mm = String(now.getMonth() + 1).padStart(2, '0');
		const dd = String(now.getDate()).padStart(2, '0');
		const prefix = `CP-${yy}-${mm}${dd}`;

		const lastCp = await this.prisma.cashPurchase.findFirst({
			where: { cpNumber: { startsWith: prefix } },
			orderBy: { cpNumber: 'desc' },
			select: { cpNumber: true },
		});

		let sequence = 1;
		if (lastCp) {
			const parts = lastCp.cpNumber.split('-');
			const lastSeq = Number.parseInt(parts[parts.length - 1], 10);
			if (!Number.isNaN(lastSeq)) {
				sequence = lastSeq + 1;
			}
		}

		return `${prefix}-${String(sequence).padStart(4, '0')}`;
	}
}
