import { describe, expect, it } from 'vitest';
import { parseStoredTimers } from './timer-storage';

const NOW = 1_800_000_000_000;
const HOUR = 60 * 60 * 1000;
const stepKeys = ['11', '12', '13'];

const stored = (...timers: { key: string; endsAt: number }[]) =>
	JSON.stringify(timers.map((timer) => ({ label: 'Simmer', ...timer })));

describe('parseStoredTimers', () => {
	it.each([
		['nothing saved', null, []],
		['broken JSON', '{not json', []],
		['the wrong shape', JSON.stringify([{ key: 12 }]), []],
		[
			'a running timer',
			stored({ key: '12', endsAt: NOW + 60_000 }),
			[{ key: '12', label: 'Simmer', endsAt: NOW + 60_000, stepIndex: 1, finished: false }]
		],
		[
			'a timer that ran out while away',
			stored({ key: '13', endsAt: NOW - HOUR }),
			[{ key: '13', label: 'Simmer', endsAt: NOW - HOUR, stepIndex: 2, finished: true }]
		],
		['a timer that ended over a day ago', stored({ key: '11', endsAt: NOW - 25 * HOUR }), []],
		['a timer for a removed step', stored({ key: '99', endsAt: NOW + 60_000 }), []]
	])('restores %s', (_case, raw, timers) => {
		expect(parseStoredTimers(raw, stepKeys, NOW)).toEqual(timers);
	});
});
