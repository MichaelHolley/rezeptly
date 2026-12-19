import { z } from 'zod';
import type { CookingTimer } from './timers.svelte';

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

const storedTimersSchema = z.array(
	z.object({ key: z.string(), label: z.string(), endsAt: z.number() })
);

const storageKey = (recipeId: number) => `rezeptly:cooking-timers:${recipeId}`;

/**
 * Rebuilds saved timers for the recipe's current steps. Drops timers whose step is gone or that
 * ended over a day ago; timers that ran out while the page was closed come back finished.
 */
export function parseStoredTimers(
	raw: string | null,
	stepKeys: string[],
	now: number
): CookingTimer[] {
	if (!raw) return [];

	let parsed;
	try {
		parsed = storedTimersSchema.safeParse(JSON.parse(raw));
	} catch {
		return [];
	}
	if (!parsed.success) return [];

	return parsed.data.flatMap((timer) => {
		const stepIndex = stepKeys.indexOf(timer.key);
		if (stepIndex === -1 || timer.endsAt < now - MAX_AGE_MS) return [];

		return [{ ...timer, stepIndex, finished: timer.endsAt <= now }];
	});
}

export function loadTimers(recipeId: number, stepKeys: string[]): CookingTimer[] {
	try {
		return parseStoredTimers(localStorage.getItem(storageKey(recipeId)), stepKeys, Date.now());
	} catch {
		return [];
	}
}

export function saveTimers(recipeId: number, timers: CookingTimer[]) {
	try {
		if (timers.length === 0) localStorage.removeItem(storageKey(recipeId));
		else localStorage.setItem(storageKey(recipeId), JSON.stringify(timers));
	} catch {
		// Storage is blocked or full; timers still run for this visit
	}
}
