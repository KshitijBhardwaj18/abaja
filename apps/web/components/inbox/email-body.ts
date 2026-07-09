function decodeEntities(input: string): string {
	return input
		.replace(/&nbsp;/g, ' ')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#0?39;/g, "'")
		.replace(/&apos;/g, "'")
		.replace(/&amp;/g, '&');
}

const QUOTE_MARKERS: RegExp[] = [
	/\bOn .+?\bwrote:/s,
	/-{2,}\s*Original Message\s*-{2,}/i,
	/(^|\n)_{5,}/,
	/\bFrom:\s.+?\b(Sent|Date):\s/s,
	/(^|\n)>{1,}\s/,
];

function splitQuoted(text: string): { main: string; quoted: string } {
	let cut = -1;
	for (const re of QUOTE_MARKERS) {
		const m = text.match(re);
		if (m?.index !== undefined && (cut === -1 || m.index < cut)) {
			cut = m.index;
		}
	}
	if (cut === -1) {
		return { main: text.trim(), quoted: '' };
	}
	return { main: text.slice(0, cut).trim(), quoted: text.slice(cut).trim() };
}

export function cleanBody(raw: string | null): {
	main: string;
	quoted: string;
} {
	const decoded = decodeEntities((raw ?? '').replace(/\r\n/g, '\n'));
	const { main, quoted } = splitQuoted(decoded);
	return {
		main: main.replace(/\n{3,}/g, '\n\n').trim(),
		quoted: quoted.replace(/\n{3,}/g, '\n\n').trim(),
	};
}

export function cleanPreview(raw: string | null): string {
	const { main } = splitQuoted(
		decodeEntities((raw ?? '').replace(/\r\n/g, ' '))
	);
	return main.replace(/\s+/g, ' ').trim();
}

export function prettySender(address: string | null): string {
	if (!address) {
		return 'Unknown sender';
	}
	if (/\/O=|\/CN=RECIPIENTS/i.test(address)) {
		return 'Albahja Procurement';
	}
	return address;
}
