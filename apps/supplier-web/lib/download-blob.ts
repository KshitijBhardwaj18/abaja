export function downloadBlob(blob: Blob, filename: string) {
	const url = globalThis.URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	globalThis.URL.revokeObjectURL(url);
}
