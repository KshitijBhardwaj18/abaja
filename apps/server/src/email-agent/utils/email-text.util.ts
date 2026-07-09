export function htmlToPlainText(content: string, contentType?: string): string {
	if (!content) {
		return '';
	}
	if (contentType?.toLowerCase() === 'html') {
		return content
			.replace(/<\s*(style|script)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
			.replace(/<br\s*\/?>/gi, '\n')
			.replace(/<\/\s*(p|div|li|tr|h[1-6]|blockquote)\s*>/gi, '\n')
			.replace(/<[^>]+>/g, '')
			.replace(/[ \t\f\v]+/g, ' ')
			.replace(/[ \t]*\n[ \t]*/g, '\n')
			.replace(/\n{3,}/g, '\n\n')
			.trim();
	}
	return content.trim();
}
