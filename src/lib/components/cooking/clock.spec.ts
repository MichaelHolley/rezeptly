import { describe, expect, it } from 'vitest';
import { formatClock, formatMinutes } from './clock';

describe('formatClock', () => {
	it.each([
		[0, '0:00'],
		[65, '1:05'],
		[600, '10:00'],
		[3725, '1:02:05']
	])('formats %i seconds as %s', (seconds, clock) => {
		expect(formatClock(seconds)).toBe(clock);
	});
});

describe('formatMinutes', () => {
	it.each([
		[8, '8 min'],
		[60, '1 h'],
		[90, '1 h 30 min'],
		[125, '2 h 5 min']
	])('formats %i minutes as %s', (minutes, label) => {
		expect(formatMinutes(minutes)).toBe(label);
	});
});
