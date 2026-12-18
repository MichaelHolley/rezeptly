export type TextSegment =
	{ type: 'text'; text: string } | { type: 'duration'; text: string; seconds: number };

const NUMBER = String.raw`\d+(?:[.,]\d+)?`;
const RANGE_SEPARATOR = String.raw`\s*(?:-|–|to|bis)\s*`;
const UNITS = 'hours?|hrs?|stunden?|std|h|minutes?|minuten?|mins?|seconds?|secs?|sekunden?|sek';

const DURATION_PATTERN = new RegExp(
	`(${NUMBER})(?:${RANGE_SEPARATOR}${NUMBER})?\\s*(${UNITS})\\b`,
	'gi'
);

function unitSeconds(unit: string): number {
	const normalized = unit.toLowerCase();
	if (/^(h|hr|std|stunde)/.test(normalized)) return 3600;
	if (/^(min)/.test(normalized)) return 60;
	return 1;
}

/** Splits text into plain runs and cooking durations; a range like "25–30 minutes" times its lower bound. */
export function splitDurations(text: string): TextSegment[] {
	const segments: TextSegment[] = [];
	let cursor = 0;

	for (const match of text.matchAll(DURATION_PATTERN)) {
		const amount = Number(match[1].replace(',', '.'));
		const seconds = Math.round(amount * unitSeconds(match[2]));
		if (seconds <= 0) continue;

		if (match.index > cursor) {
			segments.push({ type: 'text', text: text.slice(cursor, match.index) });
		}
		segments.push({ type: 'duration', text: match[0], seconds });
		cursor = match.index + match[0].length;
	}

	if (cursor < text.length) segments.push({ type: 'text', text: text.slice(cursor) });

	return segments;
}

export function formatClock(totalSeconds: number): string {
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	const pad = (value: number) => String(value).padStart(2, '0');

	return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}
