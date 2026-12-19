<script lang="ts">
	import TimerIcon from '@lucide/svelte/icons/timer';
	import XIcon from '@lucide/svelte/icons/x';
	import { formatClock, formatMinutes } from './clock';
	import type { CookingTimers } from './timers.svelte';

	type Props = {
		timers: CookingTimers;
		timerKey: string;
		minutes: number;
		onStart: () => void;
	};
	const { timers, timerKey, minutes, onStart }: Props = $props();

	const timer = $derived(timers.get(timerKey));
	const duration = $derived(formatMinutes(minutes));
</script>

{#if !timer}
	<button
		type="button"
		onclick={onStart}
		class="inline-flex h-14 items-center gap-3 rounded-xl bg-orange-100 px-5 text-base font-medium text-orange-950 transition-colors hover:bg-orange-200 focus-visible:ring-3 focus-visible:ring-orange-400/60 focus-visible:outline-none"
	>
		<TimerIcon class="size-5" aria-hidden="true" />
		Start {duration} timer
	</button>
{:else}
	<div
		class="inline-flex h-14 items-center gap-4 rounded-xl bg-orange-500 pr-2 pl-5 text-white {timer.finished
			? 'motion-safe:animate-pulse'
			: ''}"
	>
		<TimerIcon class="size-5" aria-hidden="true" />
		<span class="text-2xl font-semibold tabular-nums">
			{timer.finished ? "Time's up" : formatClock(timers.remaining(timer))}
		</span>
		<button
			type="button"
			onclick={() => timers.dismiss(timerKey)}
			class="grid size-10 place-items-center rounded-lg hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none"
			aria-label={timer.finished ? `Dismiss the ${duration} timer` : `Stop the ${duration} timer`}
		>
			<XIcon class="size-5" />
		</button>
	</div>
{/if}
