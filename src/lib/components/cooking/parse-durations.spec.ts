import { describe, expect, it } from 'vitest';
import { formatClock, splitDurations } from './parse-durations';

describe('splitDurations', () => {
	it.each([
		['Simmer for 10 minutes.', '10 minutes', 600],
		['Bake 25–30 min until golden', '25–30 min', 1500],
		['Rest 5-10 mins', '5-10 mins', 300],
		['Let it rise for 1.5 hours', '1.5 hours', 5400],
		['Ruhen lassen, 1,5 Stunden', '1,5 Stunden', 5400],
		['Etwa 20 Minuten köcheln', '20 Minuten', 1200],
		['Weitere 2 Std. garen', '2 Std', 7200],
		['Braise 3h', '3h', 10800],
		['Whisk for 30 seconds', '30 seconds', 30],
		['Cook 8 to 10 minutes', '8 to 10 minutes', 480]
	])('finds the duration in %j', (text, match, seconds) => {
		const duration = splitDurations(text).find((segment) => segment.type === 'duration');

		expect(duration).toEqual({ type: 'duration', text: match, seconds });
	});

	it.each([
		['Add 2 handfuls of spinach'],
		['Preheat the oven to 180 °C'],
		['Use 3 shallots'],
		['Cook for 0 minutes']
	])('leaves %j as plain text', (text) => {
		expect(splitDurations(text)).toEqual([{ type: 'text', text }]);
	});

	it('keeps the surrounding text in order', () => {
		expect(splitDurations('Fry 2 min, flip, then 1 min more')).toEqual([
			{ type: 'text', text: 'Fry ' },
			{ type: 'duration', text: '2 min', seconds: 120 },
			{ type: 'text', text: ', flip, then ' },
			{ type: 'duration', text: '1 min', seconds: 60 },
			{ type: 'text', text: ' more' }
		]);
	});
});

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
