import type { BoxSpec, CartonSpec } from '@repo/types';

const capitalize = (value: string) =>
	value.charAt(0).toUpperCase() + value.slice(1);

export function formatCartonSpecSummary(
	cartonSpec: CartonSpec | null | undefined
): string | null {
	if (!cartonSpec) return null;
	const parts = [
		cartonSpec.boxType,
		cartonSpec.fluteType && `${cartonSpec.fluteType}-flute`,
		cartonSpec.plyCount && `${cartonSpec.plyCount}-ply`,
		cartonSpec.topLiner && `${capitalize(cartonSpec.topLiner)} Top`,
		cartonSpec.printFinish && capitalize(cartonSpec.printFinish),
		cartonSpec.gsm && `${cartonSpec.gsm} gsm`,
		cartonSpec.lengthMm &&
			cartonSpec.widthMm &&
			cartonSpec.heightMm &&
			`${cartonSpec.lengthMm}×${cartonSpec.widthMm}×${cartonSpec.heightMm} mm`,
	].filter(Boolean);
	return parts.length > 0 ? parts.join(' · ') : null;
}

export function formatBoxSpecSummary(
	boxSpec: BoxSpec | null | undefined
): string | null {
	if (!boxSpec) return null;
	const parts = [
		boxSpec.code,
		boxSpec.refNumber,
		boxSpec.sizeL &&
			boxSpec.sizeB &&
			boxSpec.sizeH &&
			`${boxSpec.sizeL}×${boxSpec.sizeB}×${boxSpec.sizeH} mm`,
		boxSpec.colour,
		boxSpec.board,
	].filter(Boolean);
	return parts.length > 0 ? parts.join(' · ') : null;
}
