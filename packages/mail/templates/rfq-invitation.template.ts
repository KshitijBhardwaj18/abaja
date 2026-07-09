export type RfqInvitationLine = {
	itemName: string;
	quantity: string | number;
	uom: string;
};

export type RfqInvitationTemplatePayload = {
	supplierName: string;
	rfqNumber: string;
	dueDate: string | null;
	lines: RfqInvitationLine[];
};

const escapeHtml = (value: string | number): string =>
	String(value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

export const rfqInvitationSubject = (rfqNumber: string): string =>
	`RFQ ${rfqNumber} — Request for Quotation`;

export const rfqInvitationTemplate = ({
	supplierName,
	rfqNumber,
	dueDate,
	lines,
}: RfqInvitationTemplatePayload): string => {
	const rows = lines
		.map(
			(line, index) => `
      <tr>
        <td style="padding: 8px 12px; border: 1px solid #e5e7eb; text-align: center;">${index + 1}</td>
        <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(line.itemName)}</td>
        <td style="padding: 8px 12px; border: 1px solid #e5e7eb; text-align: right;">${escapeHtml(line.quantity)}</td>
        <td style="padding: 8px 12px; border: 1px solid #e5e7eb;">${escapeHtml(line.uom)}</td>
      </tr>`
		)
		.join('');

	const dueLine = dueDate
		? `Kindly send your best pricing by <strong>${escapeHtml(dueDate)}</strong>.`
		: 'Kindly send your best pricing at the earliest.';

	return `
<div style="max-width: 640px; margin: 0 auto; padding: 20px; font-family: 'Arial', sans-serif; color: #333;">
  <h2 style="color: #3b82f6;">Request for Quotation — ${escapeHtml(rfqNumber)}</h2>
  <p style="font-size: 15px; line-height: 1.6;">Dear ${escapeHtml(supplierName)},</p>
  <p style="font-size: 15px; line-height: 1.6;">
    We would like to request your quotation for the following items under <strong>${escapeHtml(rfqNumber)}</strong>:
  </p>
  <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
    <thead>
      <tr style="background-color: #f3f4f6;">
        <th style="padding: 8px 12px; border: 1px solid #e5e7eb; text-align: center;">#</th>
        <th style="padding: 8px 12px; border: 1px solid #e5e7eb; text-align: left;">Item</th>
        <th style="padding: 8px 12px; border: 1px solid #e5e7eb; text-align: right;">Quantity</th>
        <th style="padding: 8px 12px; border: 1px solid #e5e7eb; text-align: left;">UOM</th>
      </tr>
    </thead>
    <tbody>${rows}
    </tbody>
  </table>
  <p style="font-size: 15px; line-height: 1.6;">${dueLine}</p>
  <p style="font-size: 15px; line-height: 1.6;">
    Please reply to this email with the unit price, lead time, and payment terms for each item.
  </p>
  <p style="font-size: 15px; line-height: 1.6; margin-top: 24px;">
    Regards,<br />
    Albahja Procurement
  </p>
</div>
`;
};
