import type {
	DocumentAttachment,
	Documents,
	DocumentType,
	Supplier,
	User,
} from '@repo/db';
import type { DocumentFormSchema } from '@repo/schemas';
import type { z } from 'zod';

export type DocumentAttachmentType = DocumentAttachment;

export type DocumentRecord = Documents & {
	documentType?: Pick<DocumentType, 'id' | 'name'> | null;
	supplier?: Pick<Supplier, 'id' | 'name'> | null;
	uploadedByUser?: Pick<User, 'id' | 'name'> | null;
	attachments: DocumentAttachmentType[];
};

export type DocumentFormInput = z.infer<typeof DocumentFormSchema>;
