import { Injectable, Logger } from '@nestjs/common';
import * as mammoth from 'mammoth';
import * as XLSX from 'xlsx';

const IMAGE_MEDIA_TYPES: Record<string, string> = {
	png: 'image/png',
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	gif: 'image/gif',
	webp: 'image/webp',
};

export type ParsedAttachment =
	| { kind: 'file'; data: Buffer; mediaType: string; filename: string }
	| { kind: 'text'; text: string }
	| null;

@Injectable()
export class AttachmentParserService {
	private readonly logger = new Logger(AttachmentParserService.name);

	async parse(
		buffer: Buffer,
		contentType: string,
		fileName: string
	): Promise<ParsedAttachment> {
		try {
			const type = contentType.toLowerCase();
			const name = fileName.toLowerCase();

			if (type.includes('pdf') || name.endsWith('.pdf')) {
				return {
					kind: 'file',
					data: buffer,
					mediaType: 'application/pdf',
					filename: fileName,
				};
			}

			const imageType = this.imageMediaType(type, name);
			if (imageType) {
				return {
					kind: 'file',
					data: buffer,
					mediaType: imageType,
					filename: fileName,
				};
			}

			if (this.isSpreadsheet(type, name)) {
				const text = this.clean(this.fromSpreadsheet(buffer));
				return text ? { kind: 'text', text } : null;
			}

			if (this.isWordDoc(type, name)) {
				const text = this.clean(await this.fromDocx(buffer));
				return text ? { kind: 'text', text } : null;
			}

			if (type.startsWith('text/') || name.endsWith('.txt')) {
				const text = this.clean(buffer.toString('utf8'));
				return text ? { kind: 'text', text } : null;
			}

			return null;
		} catch (error: unknown) {
			const detail = error instanceof Error ? error.message : String(error);
			this.logger.warn(`Failed to parse attachment ${fileName}: ${detail}`);
			return null;
		}
	}

	private imageMediaType(type: string, name: string): string | null {
		for (const [ext, mediaType] of Object.entries(IMAGE_MEDIA_TYPES)) {
			if (type.includes(ext) || name.endsWith(`.${ext}`)) {
				return mediaType;
			}
		}
		return null;
	}

	private isSpreadsheet(type: string, name: string): boolean {
		return (
			type.includes('spreadsheet') ||
			type.includes('excel') ||
			type.includes('csv') ||
			/\.(xlsx|xls|xlsm|ods|csv)$/.test(name)
		);
	}

	private isWordDoc(type: string, name: string): boolean {
		return type.includes('wordprocessingml') || name.endsWith('.docx');
	}

	private async fromDocx(buffer: Buffer): Promise<string> {
		const result = await mammoth.extractRawText({ buffer });
		return result.value ?? '';
	}

	private fromSpreadsheet(buffer: Buffer): string {
		const workbook = XLSX.read(buffer, { type: 'buffer' });
		return workbook.SheetNames.map((name) => {
			const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[name]);
			return `# Sheet: ${name}\n${csv}`;
		})
			.join('\n\n')
			.trim();
	}

	private clean(text: string): string | null {
		const trimmed = text.replace(/\s+\n/g, '\n').trim();
		return trimmed ? trimmed : null;
	}
}
