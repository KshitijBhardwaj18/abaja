/**
 * Multer/Busboy decodes multipart filenames as latin1 by default, but
 * browsers send them as UTF-8. Any non-ASCII character in the original
 * filename (e.g. macOS's narrow no-break space in "10.25.06 AM.png"
 * screenshots) comes through mangled — this reverses that mis-decode.
 */
export function decodeOriginalFilename(originalname: string): string {
	return Buffer.from(originalname, 'latin1').toString('utf8');
}
