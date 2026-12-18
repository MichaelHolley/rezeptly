<script lang="ts">
	import TimerIcon from '@lucide/svelte/icons/timer';
	import { formatClock } from './parse-durations';
	import type { CookingTimers } from './timers.svelte';

	type Props = {
		timers: CookingTimers;
		timerKey: string;
		text: string;
		onStart: () => void;
	};
	const { timers, timerKey, text, onStart }: Props = $props();

	const timer = $derived(timers.get(timerKey));
</script>

{#if !timer}
	<button
		type="button"
		onclick={onStart}
		aria-label="Start a {text} timer"
		class="-mx-0.5 inline-flex items-baseline gap-1.5 rounded-lg bg-orange-100 px-2 text-orange-900 decoration-orange-400 underline-offset-4 transition-colors hover:bg-orange-200 focus-visible:ring-3 focus-visible:ring-orange-400/60 focus-visible:outline-none"
	>
		<TimerIcon class="size-[0.75em] shrink-0 self-center" aria-hidden="true" />
		{text}
	</button>
{:else if timer.finished}
	<button
		type="button"
		onclick={() => timers.dismiss(timerKey)}
		aria-label="Dismiss the finished {text} timer"
		class="inline-flex items-baseline gap-1.5 rounded-lg bg-orange-500 px-2 font-sans text-[0.8em] font-semibold text-white motion-safe:animate-pulse focus-visible:ring-3 focus-visible:ring-orange-400/60 focus-visible:outline-none"
	>
		<TimerIcon class="size-[0.9em] shrink-0 self-center" aria-hidden="true" />
		Time's up
	</button>
{:else}
	<span
		class="inline-flex items-baseline gap-1.5 rounded-lg bg-orange-500 px-2 font-sans text-[0.8em] font-semibold text-white tabular-nums"
	>
		<TimerIcon class="size-[0.9em] shrink-0 self-center" aria-hidden="true" />
		{formatClock(timers.remaining(timer))}
		<span class="sr-only">left of {text}</span>
	</span>
{/if}
