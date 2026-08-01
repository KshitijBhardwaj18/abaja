import {
	Category,
	OnboardingStatus,
	Supplier,
	SupplierCategory,
	SupplierStatus,
	SupplierType as SupplierTypeEnum,
} from '@repo/db';
import { SupplierSchema, UploadSuppliersSchema } from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';

export type UploadSuppliersInput = z.infer<typeof UploadSuppliersSchema>;

export interface RawSupplierRow {
	Supplier?: string;
	Email?: string;
	Types?: string;
	Country?: string;
	Categories?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedSupplierRow {
	name: string;
	email: string;
	types: SupplierTypeEnum[];
	country: string;
	categoryCodes?: string[];
}

export interface ParsedSuppliersOutput {
	suppliers: ParsedSupplierRow[];
}

export type SupplierCategoryType = Omit<SupplierCategory, 'category'> & {
	category: Omit<Category, 'createdAt' | 'updatedAt'>;
};

export type SupplierType = Supplier & {
	categories: SupplierCategoryType[];
	hasPassword?: boolean;
};

export type SupplierInput = z.infer<typeof SupplierSchema>;

export type { SupplierTypeEnum };

export type SuppliersQueryParams = PaginatedRequestType & {
	ids?: string[];
	search?: string;
	status?: OnboardingStatus;
	supplierStatus?: SupplierStatus;
	country?: string;
	categoryId?: string;
	type?: SupplierTypeEnum;
};

export type SupplierStats = {
	total: number;
	onboarding: number;
	onboarded: number;
	blacklisted: number;
};
