import {
	MODE_OF_TRANSPORT_LABELS,
	type ModeOfTransportEnum,
} from '@repo/enums';
import type { PurchaseOrderType } from '@repo/types';
import { formatDate } from '@repo/utils';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface LoadedImage {
	dataUrl: string;
	width: number;
	height: number;
}

async function loadImage(url: string): Promise<LoadedImage> {
	// Routed through our own same-origin proxy — S3 assets don't send CORS
	// headers, so a direct cross-origin fetch() would be blocked.
	const res = await fetch(`/api/image-proxy?url=${encodeURIComponent(url)}`);
	if (!res.ok) throw new Error('Failed to load image');
	const blob = await res.blob();
	const dataUrl = await new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = reject;
		reader.readAsDataURL(blob);
	});
	const { width, height } = await new Promise<{
		width: number;
		height: number;
	}>((resolve, reject) => {
		const img = new Image();
		img.onload = () =>
			resolve({ width: img.naturalWidth, height: img.naturalHeight });
		img.onerror = reject;
		img.src = dataUrl;
	});
	return { dataUrl, width, height };
}

function fitToBox(
	naturalWidth: number,
	naturalHeight: number,
	maxWidth: number,
	maxHeight: number
) {
	const aspect = naturalWidth / naturalHeight;
	let width = maxWidth;
	let height = width / aspect;
	if (height > maxHeight) {
		height = maxHeight;
		width = height * aspect;
	}
	return { width, height };
}

export async function generatePoPdf(po: PurchaseOrderType) {
	const doc = new jsPDF({ unit: 'mm', format: 'a4' });
	const pw = doc.internal.pageSize.getWidth();
	const ph = doc.internal.pageSize.getHeight();
	const m = 15;
	const cw = pw - m * 2;

	const requisitionOrg = po.requisition?.organisation ?? null;
	const organisation = po.letterheadOrganisation ?? requisitionOrg;
	const footerOrg = po.footerOrganisation ?? requisitionOrg;
	const stampOrg = po.stampOrganisation ?? requisitionOrg;

	// ── LOAD ORGANISATION LETTERHEAD (fetched once, drawn on every page) ──
	const [headerImage, footerImage, stampImage] = await Promise.all([
		organisation?.headerUrl
			? loadImage(organisation.headerUrl).catch(() => null)
			: Promise.resolve(null),
		footerOrg?.footerUrl
			? loadImage(footerOrg.footerUrl).catch(() => null)
			: Promise.resolve(null),
		stampOrg?.stampUrl
			? loadImage(stampOrg.stampUrl).catch(() => null)
			: Promise.resolve(null),
	]);

	const header = headerImage
		? fitToBox(headerImage.width, headerImage.height, cw, 42)
		: null;
	const footer = footerImage
		? fitToBox(footerImage.width, footerImage.height, cw, 24)
		: null;
	const stamp = stampImage
		? fitToBox(stampImage.width, stampImage.height, 30, 30)
		: null;

	const topStart = header ? m + header.height + 4 : m;
	const bottomLimit = footer ? m + footer.height + 4 : m;

	let y = topStart;

	doc.setDrawColor(0);
	doc.setLineWidth(0.3);

	// ── TITLE ────────────────────────────────────────────────────────
	doc.setFontSize(13);
	doc.setFont('helvetica', 'bold');
	doc.text('PURCHASE ORDER', pw / 2, y, { align: 'center' });
	const tw = doc.getTextWidth('PURCHASE ORDER');
	doc.line((pw - tw) / 2, y + 1, (pw + tw) / 2, y + 1);
	y += 8;

	doc.setFontSize(9);
	doc.setFont('helvetica', 'normal');

	const transportLabel = po.modeOfTransport
		? (MODE_OF_TRANSPORT_LABELS[po.modeOfTransport as ModeOfTransportEnum] ??
			po.modeOfTransport)
		: '—';

	const quarter = cw / 4;

	// ── HEADER TABLE ─────────────────────────────────────────────────
	// One 4-column autoTable so row 1 can show Date / Req No / PO No /
	// Document Ref side by side, while later rows merge pairs of columns
	// (colSpan: 2) to form the same two-block layout as before.
	autoTable(doc, {
		startY: y,
		theme: 'grid',
		styles: {
			fontSize: 9,
			cellPadding: { top: 1.5, bottom: 1.5, left: 2, right: 2 },
			lineWidth: 0.4,
			lineColor: [0, 0, 0],
			textColor: [0, 0, 0],
		},
		headStyles: { fillColor: [255, 255, 255] },
		columnStyles: {
			0: { cellWidth: quarter },
			1: { cellWidth: quarter },
			2: { cellWidth: quarter },
			3: { cellWidth: quarter },
		},
		body: [
			[
				{
					content: `DATE\n${formatDate(po.poDate) ?? '—'}`,
					styles: { fontStyle: 'bold' },
				},
				{
					content: `REQ. NO.\n${po.requisitionNumber}`,
					styles: { fontStyle: 'bold' },
				},
				{
					content: `Purchase Order No\n${po.poNumber}`,
					styles: { fontStyle: 'bold' },
				},
				{
					content: `Document REF. No.\n${po.isoDocumentRef || '—'}`,
					styles: { fontStyle: 'bold' },
				},
			],
			[
				{ content: '', colSpan: 2 },
				{ content: `PO CURRENCY :  ${po.currency ?? '—'}`, colSpan: 2 },
			],
			[
				{ content: `To,\n  ${po.toSupplier ?? '—'}`, colSpan: 2 },
				{
					content: `Correspondence Address:\n${po.correspondenceAddress ?? '—'}`,
					colSpan: 2,
				},
			],
			[
				{
					content:
						po.termsAndConditions.length > 0
							? `Terms and Conditions\n${po.termsAndConditions.map((t, i) => `${i + 1}. ${t}`).join('\n')}`
							: 'Terms and Conditions\n—',
					colSpan: 2,
				},
				{
					content: `Payment Terms  :  ${po.paymentTerms || '—'}\nInspection  :  ${po.inspectionTerms || '—'}\n\nDelivery Required :  ${formatDate(po.deliveryRequiredBy) ?? '—'}\nDelivery to  :  ${po.deliveryTo || '—'}\nMode of Transport  :  ${transportLabel}`,
					colSpan: 2,
				},
			],
		],
		margin: { left: m, right: m, top: topStart, bottom: bottomLimit },
	});

	y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
		.finalY;
	y += 6;

	doc.setFont('helvetica', 'normal');
	doc.setFontSize(9);
	doc.text('Dear Sir ,', m, y);
	y += 5;
	doc.text(
		'We here with confirm our order for the supply of following items    -',
		m,
		y
	);
	y += 7;

	// ── LINE ITEMS TABLE ─────────────────────────────────────────────
	const subtotal = Number(po.subtotal);
	const vatAmount = Number(po.vatAmount);
	const totalAmount = Number(po.totalAmount);
	const currency = (po.currency ?? '').toLowerCase();

	autoTable(doc, {
		startY: y,
		theme: 'grid',
		styles: {
			fontSize: 9,
			cellPadding: 2,
			lineWidth: 0.4,
			lineColor: [0, 0, 0],
			textColor: [0, 0, 0],
		},
		headStyles: {
			fillColor: [255, 255, 255],
			fontStyle: 'bold',
		},
		head: [
			[
				{ content: 'No.', styles: { halign: 'center' } },
				'Product Description',
				{ content: 'Qty', styles: { halign: 'center' } },
				{ content: 'Unit Price', styles: { halign: 'right' } },
				{
					content: `Total Amount\n(${currency})`,
					styles: { halign: 'right' },
				},
			],
		],
		body: [
			...(po.subject
				? [
						[
							{
								content: po.subject,
								colSpan: 5,
								styles: {
									fontStyle: 'bold' as const,
									halign: 'left' as const,
								},
							},
						],
					]
				: []),
			...po.polines.map((line) => [
				{ content: String(line.srNo), styles: { halign: 'center' as const } },
				line.productName,
				{
					content:
						`${Number(line.quantity)} ${line.requisitionLine?.uom ?? ''}`.trim(),
					styles: { halign: 'center' as const },
				},
				{
					content: Number(line.unitRate).toFixed(3),
					styles: { halign: 'right' as const },
				},
				{
					content: Number(line.lineTotal).toFixed(3),
					styles: { halign: 'right' as const },
				},
			]),
			[
				{
					content: `Total Amount (${currency})`,
					colSpan: 4,
					styles: { halign: 'center', fontStyle: 'bold' },
				},
				{
					content: subtotal.toFixed(3),
					styles: { halign: 'right', fontStyle: 'bold' },
				},
			],
			[
				{
					content: 'Add :   VAT',
					colSpan: 4,
					styles: { halign: 'center' },
				},
				{ content: vatAmount.toFixed(3), styles: { halign: 'right' } },
			],
			[
				{
					content: po.totalAmountWords
						? `Net   Amount (${currency})\n${po.totalAmountWords}`
						: `Net   Amount (${currency})`,
					colSpan: 4,
					styles: { halign: 'center', fontStyle: 'bold' },
				},
				{
					content: totalAmount.toFixed(3),
					styles: { halign: 'right', fontStyle: 'bold' },
				},
			],
		],
		columnStyles: {
			0: { cellWidth: 12 },
			1: { cellWidth: 'auto' },
			2: { cellWidth: 22 },
			3: { cellWidth: 28 },
			4: { cellWidth: 32 },
		},
		margin: { left: m, right: m, top: topStart, bottom: bottomLimit },
	});

	y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
		.finalY;
	y += 6;

	// ── NOTE ─────────────────────────────────────────────────────────
	if (po.confirmationWriteup) {
		doc.setFillColor(255, 247, 200);
		const noteLines = doc.splitTextToSize(
			po.confirmationWriteup,
			cw - 6
		) as string[];
		const noteHeight = noteLines.length * 4 + 3;
		doc.rect(m, y - 3, cw, noteHeight, 'F');
		doc.setFont('helvetica', 'bold');
		doc.setFontSize(9);
		for (const line of noteLines) {
			doc.text(line, m + 2, y);
			y += 4;
		}
		y += 3;
	}

	// ── DOCUMENTS REQUIRED ───────────────────────────────────────────
	if (po.documentsRequired.length > 0) {
		doc.setFont('helvetica', 'bold');
		doc.setFontSize(9);
		const dt = 'Documents Required As Follows,';
		doc.text(dt, m, y);
		doc.line(m, y + 0.5, m + doc.getTextWidth(dt), y + 0.5);
		y += 5;
		doc.setFont('helvetica', 'normal');

		for (const item of po.documentsRequired) {
			const lines = doc.splitTextToSize(`•   ${item}`, cw - 8) as string[];
			for (const line of lines) {
				doc.text(line, m + 4, y);
				y += 4;
			}
		}
		y += 3;
	}

	// ── CLOSING ──────────────────────────────────────────────────────
	doc.setFont('helvetica', 'normal');
	doc.setFontSize(9);
	doc.text(
		'You are requested to confirm receipt and your acceptance to the above Purchase Order.',
		m,
		y
	);
	y += 5;
	doc.text('Thanking You & Yours Faithfully,', m, y);
	y += 6;
	doc.setFont('helvetica', 'bold');
	doc.text(`FOR ${(organisation?.name ?? '').toUpperCase()}`, m, y);

	if (stamp) {
		doc.addImage(
			stampImage?.dataUrl ?? '',
			'PNG',
			m,
			y + 4,
			stamp.width,
			stamp.height
		);
	}

	// ── LETTERHEAD ON EVERY PAGE ───────────────────────────────────────
	const pageCount = doc.getNumberOfPages();
	for (let i = 1; i <= pageCount; i++) {
		doc.setPage(i);

		if (header) {
			const x = m + (cw - header.width) / 2;
			doc.addImage(
				headerImage?.dataUrl ?? '',
				'PNG',
				x,
				m,
				header.width,
				header.height
			);
			if (organisation?.isoFormNumber) {
				doc.setFont('helvetica', 'normal');
				doc.setFontSize(8);
				doc.text(
					`ISO Form No: ${organisation.isoFormNumber}`,
					pw - m,
					m + header.height + 3,
					{ align: 'right' }
				);
			}
		}

		if (footer) {
			const x = m + (cw - footer.width) / 2;
			doc.addImage(
				footerImage?.dataUrl ?? '',
				'PNG',
				x,
				ph - m - footer.height,
				footer.width,
				footer.height
			);
		}
	}

	// ── SAVE ─────────────────────────────────────────────────────────
	doc.save(`${po.poNumber}.pdf`);
}
