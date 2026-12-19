import { describe, expect, it } from 'vitest';
import { parseStepParam, stepLabel } from './steps';

describe('parseStepParam', () => {
	it.each([
		[null, 5, 0],
		['1', 5, 0],
		['3', 5, 2],
		['2.5', 5, 1],
		['1.0000001', 5, 0],
		['0', 5, 0],
		['-4', 5, 0],
		['99', 5, 4],
		['Infinity', 5, 4],
		['abc', 5, 0],
		['', 5, 0],
		['3', 0, 0]
	])('maps %j with %i steps to step index %i', (value, stepCount, index) => {
		expect(parseStepParam(value, stepCount)).toBe(index);
	});
});

describe('stepLabel', () => {
	it.each([
		['Sear', 0, 'Sear'],
		['  Rest  ', 1, 'Rest'],
		['', 2, 'Step 3'],
		['   ', 3, 'Step 4'],
		[null, 4, 'Step 5'],
		[undefined, 5, 'Step 6']
	])('labels heading %j at index %i as %s', (heading, index, label) => {
		expect(stepLabel(heading, index)).toBe(label);
	});
});
