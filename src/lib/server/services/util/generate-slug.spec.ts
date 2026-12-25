import { describe, expect, it } from 'vitest';
import { generateSlug } from './generate-slug';

describe('generateSlug', () => {
	it('lowercases, drops special characters and folds umlauts', () => {
		expect(generateSlug('  Äpfel @ Öfen!  ')).toBe('apfel-ofen');
	});

	it.each(['', '!!!('])('returns undefined when nothing is left of %j', (title) => {
		expect(generateSlug(title)).toBeUndefined();
	});
});
