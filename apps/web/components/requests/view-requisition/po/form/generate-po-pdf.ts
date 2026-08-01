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

	const currency = po.currency ?? 'OMR';
	const subtotal = Number(po.subtotal ?? 0);
	const discountPct = Number(po.supplierDiscountPercentage ?? 0);
	const discountAmount = subtotal * (discountPct / 100);
	const vatAmount = Number(po.vatAmount);
	const totalAmount = Number(po.totalAmount);

	const transportLabel = po.modeOfTransport
		? (MODE_OF_TRANSPORT_LABELS[po.modeOfTransport as ModeOfTransportEnum] ??
			po.modeOfTransport)
		: '-';

	// ── Load images ──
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

	// ── Title ──
	doc.setFontSize(13);
	doc.setFont('helvetica', 'bold');
	doc.text('PURCHASE ORDER', pw / 2, y, { align: 'center' });
	const tw = doc.getTextWidth('PURCHASE ORDER');
	doc.line((pw - tw) / 2, y + 1, (pw + tw) / 2, y + 1);
	y += 8;

	doc.setFontSize(9);
	doc.setFont('helvetica', 'normal');

	const quarter = cw / 4;
	const half = cw / 2;

	// ── PO Reference table ──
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
					content: `PO DATE\n${formatDate(po.poDate) ?? '-'}`,
					styles: { fontStyle: 'bold' },
				},
				{
					content: `PO NUMBER\n${po.poNumber}`,
					styles: { fontStyle: 'bold' },
				},
				{
					content: `REQUISITION NO.\n${po.requisitionNumber}`,
					styles: { fontStyle: 'bold' },
				},
				{
					content: `CURRENCY\n${currency}`,
					styles: { fontStyle: 'bold' },
				},
			],
			[
				{
					content: `SUBJECT / QUOTATION REF.\n${po.subject || '-'}`,
					colSpan: 2,
					styles: { fontStyle: 'bold' },
				},
				{
					content: `DOCUMENT REF. NO.\n${po.isoDocumentRef || '-'}`,
					colSpan: 2,
					styles: { fontStyle: 'bold' },
				},
			],
		],
		margin: { left: m, right: m, top: topStart, bottom: bottomLimit },
	});

	y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
		.finalY;

	// ── Parties & Terms table ──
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
		headStyles: { fillColor: [255, 255, 255] },
		columnStyles: {
			0: { cellWidth: half },
			1: { cellWidth: half },
		},
		body: [
			[
				{
					content: `SUPPLIER\n${po.toSupplier ?? '-'}${po.toSupplierAddress ? `\n${po.toSupplierAddress}` : ''}`,
				},
				{
					content: `CORRESPONDENCE ADDRESS\n${po.correspondenceOrgName ? `${po.correspondenceOrgName}\n` : ''}${po.correspondenceAddress ?? '-'}`,
				},
			],
			[
				{
					content: `TERMS & CONDITIONS\nPayment Terms: ${po.paymentTerms || '-'}\nIncoterms: ${po.deliveryTerms || '-'}\nInspection: ${po.inspectionTerms || '-'}\nMode of Transport: ${transportLabel}`,
				},
				{
					content: `DELIVERY\nDeliver to: ${po.deliveryTo || '-'}\nRequired by: ${formatDate(po.deliveryRequiredBy) ?? '-'}`,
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
	doc.text(
		'Please arrange to supply the under-mentioned items as per the terms & conditions of this order.',
		m,
		y
	);
	y += 7;

	// ── Line items table ──
	const footerRows: Record<string, unknown>[][] = [];

	if (discountPct > 0) {
		footerRows.push([
			{
				content: `Discount (${discountPct}%)`,
				colSpan: 4,
				styles: { halign: 'right' as const },
			},
			{
				content: `-${discountAmount.toFixed(3)}`,
				styles: { halign: 'right' as const },
			},
		]);
	}

	for (const charge of po.additionalCharges ?? []) {
		footerRows.push([
			{
				content: charge.label,
				colSpan: 4,
				styles: { halign: 'right' as const },
			},
			{
				content: Number(charge.amount).toFixed(3),
				styles: { halign: 'right' as const },
			},
		]);
	}

	if (vatAmount !== 0) {
		footerRows.push([
			{
				content: 'VAT',
				colSpan: 4,
				styles: { halign: 'right' as const },
			},
			{
				content: vatAmount.toFixed(3),
				styles: { halign: 'right' as const },
			},
		]);
	}

	footerRows.push([
		{
			content: po.totalAmountWords
				? `Total (${currency})\n${po.totalAmountWords}`
				: `Total (${currency})`,
			colSpan: 4,
			styles: { halign: 'right' as const, fontStyle: 'bold' as const },
		},
		{
			content: totalAmount.toFixed(3),
			styles: { halign: 'right' as const, fontStyle: 'bold' as const },
		},
	]);

	if (currency !== 'OMR' && po.rateToOmanRial) {
		footerRows.push([
			{
				content: `Total (OMR)\nRate: 1 ${currency} = ${Number(po.rateToOmanRial)} OMR`,
				colSpan: 4,
				styles: { halign: 'right' as const, fontStyle: 'bold' as const },
			},
			{
				content: `OMR ${(totalAmount * Number(po.rateToOmanRial)).toFixed(3)}`,
				styles: { halign: 'right' as const, fontStyle: 'bold' as const },
			},
		]);
	}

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
				{ content: 'Sr.', styles: { halign: 'center' } },
				'Product Description',
				{ content: 'Qty', styles: { halign: 'center' } },
				{ content: 'Unit Price', styles: { halign: 'right' } },
				{ content: 'Amount', styles: { halign: 'right' } },
			],
		],
		body: [
			...po.polines.map((line) => [
				{
					content: String(line.srNo),
					styles: { halign: 'center' as const },
				},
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
			...footerRows,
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

	const maxY = ph - bottomLimit;
	const lineH = 4;

	function ensureSpace(needed: number) {
		if (y + needed > maxY) {
			doc.addPage();
			y = topStart;
		}
	}

	// ── Confirmation note ──
	if (po.confirmationWriteup) {
		const noteLines = doc.splitTextToSize(
			po.confirmationWriteup,
			cw - 6
		) as string[];
		const noteHeight = noteLines.length * lineH + 6;
		ensureSpace(noteHeight);
		doc.setFillColor(255, 247, 200);
		doc.rect(m, y - 3, cw, noteHeight, 'F');
		doc.setFont('helvetica', 'bold');
		doc.setFontSize(9);
		for (const line of noteLines) {
			doc.text(line, m + 2, y);
			y += lineH;
		}
		y += 3;
	}

	// ── Documents required ──
	if (po.documentsRequired.length > 0) {
		ensureSpace(12);
		doc.setFont('helvetica', 'bold');
		doc.setFontSize(9);
		const dt = 'Documents Required';
		doc.text(dt, m, y);
		doc.line(m, y + 0.5, m + doc.getTextWidth(dt), y + 0.5);
		y += 5;
		doc.setFont('helvetica', 'normal');

		for (let i = 0; i < po.documentsRequired.length; i++) {
			const lines = doc.splitTextToSize(
				`${i + 1}. ${po.documentsRequired[i]}`,
				cw - 8
			) as string[];
			for (const line of lines) {
				ensureSpace(lineH + 1);
				doc.text(line, m + 4, y);
				y += lineH;
			}
		}
		y += 3;
	}

	// ── Notes ──
	if (po.termsAndConditions.length > 0) {
		ensureSpace(12);
		doc.setFont('helvetica', 'bold');
		doc.setFontSize(9);
		const nt = 'Notes';
		doc.text(nt, m, y);
		doc.line(m, y + 0.5, m + doc.getTextWidth(nt), y + 0.5);
		y += 5;
		doc.setFont('helvetica', 'normal');

		for (let i = 0; i < po.termsAndConditions.length; i++) {
			const lines = doc.splitTextToSize(
				`${i + 1}. ${po.termsAndConditions[i]}`,
				cw - 8
			) as string[];
			for (const line of lines) {
				ensureSpace(lineH + 1);
				doc.text(line, m + 4, y);
				y += lineH;
			}
		}
		y += 3;
	}

	// ── Closing ──
	const closingHeight = stamp ? 10 + stamp.height : 18;
	ensureSpace(closingHeight);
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

	// ── Letterhead on every page ──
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

	doc.save(`${po.poNumber}.pdf`);
}
