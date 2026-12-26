import { z } from 'zod';

export const DURATION_BUCKETS = [5, 15, 30, 45, 60, 90, 120, 180] as const;
export type DurationBucket = (typeof DURATION_BUCKETS)[number];

export const durationMinutesSchema = z
	.int()
	.refine(
		(minutes) => (DURATION_BUCKETS as readonly number[]).includes(minutes),
		`Duration must be one of ${DURATION_BUCKETS.join(', ')} minutes`
	);

export function formatDuration(minutes: number): string {
	switch (minutes) {
		case 60:
			return '1 h';
		case 90:
			return '1.5 h';
		case 120:
			return '2 h';
		case 180:
			return '3+ h';
		default:
			return `${minutes} min`;
	}
}

export const DURATION_OPTIONS = DURATION_BUCKETS.map((minutes) => ({
	value: minutes,
	label: formatDuration(minutes)
}));
