import { VOLUME_WEIGHT_DIVISOR } from '@repo/constants';

interface Dimensions {
	lengthCm: number | null;
	breadthCm: number | null;
	heightCm: number | null;
}

export function computeVolumeCbm(dims: Dimensions): number | null {
	if (dims.lengthCm && dims.breadthCm && dims.heightCm) {
		return (dims.lengthCm * dims.breadthCm * dims.heightCm) / 1_000_000;
	}
	return null;
}

export function computeVolumeWeight(dims: Dimensions): number | null {
	if (dims.lengthCm && dims.breadthCm && dims.heightCm) {
		return (
			(dims.lengthCm * dims.breadthCm * dims.heightCm) / VOLUME_WEIGHT_DIVISOR
		);
	}
	return null;
}
