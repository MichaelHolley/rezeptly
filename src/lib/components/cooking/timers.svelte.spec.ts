import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CookingTimers } from './timers.svelte';

describe('CookingTimers', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	const timer = { key: 'step-1', label: 'Step 1', stepIndex: 0, seconds: 60 };

	it('counts down and finishes exactly once', () => {
		const onFinish = vi.fn();
		const timers = new CookingTimers(onFinish);

		timers.start(timer);
		vi.advanceTimersByTime(30_000);
		expect(timers.remaining(timers.get('step-1')!)).toBe(30);
		expect(onFinish).not.toHaveBeenCalled();

		vi.advanceTimersByTime(31_000);
		expect(timers.get('step-1')?.finished).toBe(true);
		expect(timers.remaining(timers.get('step-1')!)).toBe(0);

		vi.advanceTimersByTime(10_000);
		expect(onFinish).toHaveBeenCalledOnce();

		timers.destroy();
	});

	it('ignores a second start of a running timer', () => {
		const timers = new CookingTimers();

		timers.start(timer);
		vi.advanceTimersByTime(20_000);
		timers.start(timer);

		expect(timers.list).toHaveLength(1);
		expect(timers.remaining(timers.list[0])).toBe(40);

		timers.destroy();
	});

	it('keeps counting a restored timer and reports every change', () => {
		const onFinish = vi.fn();
		const onChange = vi.fn();
		const timers = new CookingTimers(onFinish, onChange);

		timers.restore([
			{ key: 'step-1', label: 'Step 1', stepIndex: 0, endsAt: Date.now() + 5_000, finished: false }
		]);
		expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ finished: false })]);

		vi.advanceTimersByTime(6_000);
		expect(onFinish).toHaveBeenCalledOnce();
		expect(onChange).toHaveBeenLastCalledWith([expect.objectContaining({ finished: true })]);

		timers.dismiss('step-1');
		expect(onChange).toHaveBeenLastCalledWith([]);
		expect(vi.getTimerCount()).toBe(0);
	});

	it('removes a dismissed timer and stops ticking when none are left', () => {
		const timers = new CookingTimers();

		timers.start(timer);
		timers.dismiss('step-1');

		expect(timers.list).toEqual([]);
		expect(vi.getTimerCount()).toBe(0);
	});

	it('clears every timer and reports the empty list', () => {
		const onChange = vi.fn();
		const timers = new CookingTimers(undefined, onChange);

		timers.start(timer);
		timers.start({ ...timer, key: 'step-2' });
		timers.clear();

		expect(timers.list).toEqual([]);
		expect(onChange).toHaveBeenLastCalledWith([]);
		expect(vi.getTimerCount()).toBe(0);
	});
});
