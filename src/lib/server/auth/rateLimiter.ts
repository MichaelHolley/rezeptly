/**
 * In-memory fixed-window rate limiter for login attempts. Best effort only: on Vercel every
 * server instance has its own budget. For strong guarantees, use a shared store.
 */

export const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const LOGIN_MAX_ATTEMPTS = 5;

// Expired keys are dropped once this many are tracked; active ones are kept.
const MAX_TRACKED_KEYS = 10_000;

type Attempt = { count: number; expiresAt: number };

const attempts = new Map<string, Attempt>();

function prune(now: number): void {
	for (const [key, attempt] of attempts) {
		if (attempt.expiresAt <= now) {
			attempts.delete(key);
		}
	}
}

export type RateLimitResult = { limited: boolean; retryAfterMs: number };

export function checkRateLimit(key: string, now: number = Date.now()): RateLimitResult {
	const attempt = attempts.get(key);

	if (!attempt || attempt.expiresAt <= now) {
		return { limited: false, retryAfterMs: 0 };
	}

	if (attempt.count >= LOGIN_MAX_ATTEMPTS) {
		return { limited: true, retryAfterMs: attempt.expiresAt - now };
	}

	return { limited: false, retryAfterMs: 0 };
}

export function recordFailedAttempt(key: string, now: number = Date.now()): void {
	if (attempts.size >= MAX_TRACKED_KEYS) {
		prune(now);
	}

	const attempt = attempts.get(key);

	if (!attempt || attempt.expiresAt <= now) {
		attempts.set(key, { count: 1, expiresAt: now + LOGIN_WINDOW_MS });
		return;
	}

	attempt.count += 1;
}

export function resetAttempts(key: string): void {
	attempts.delete(key);
}
