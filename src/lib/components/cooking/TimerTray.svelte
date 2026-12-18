<script lang="ts">
	import TimerIcon from '@lucide/svelte/icons/timer';
	import XIcon from '@lucide/svelte/icons/x';
	import { formatClock } from './parse-durations';
	import type { CookingTimers } from './timers.svelte';

	type Props = {
		timers: CookingTimers;
		onShowStep: (stepIndex: number) => void;
	};
	const { timers, onShowStep }: Props = $props();
</script>

{#if timers.list.length > 0}
	<ul class="no-scrollbar flex gap-2 overflow-x-auto" aria-label="Running timers">
		{#each timers.list as timer (timer.key)}
			<li
				class="flex shrink-0 items-center rounded-full pl-1 text-sm {timer.finished
					? 'bg-orange-500 text-white motion-safe:animate-pulse'
					: 'bg-orange-100 text-orange-950'}"
			>
				<button
					type="button"
					onclick={() => onShowStep(timer.stepIndex)}
					class="flex items-center gap-2 rounded-full py-1.5 pr-1 pl-2 focus-visible:ring-3 focus-visible:ring-orange-400/60 focus-visible:outline-none"
					aria-label="Show {timer.label}"
				>
					<TimerIcon class="size-4" aria-hidden="true" />
					<span class="max-w-36 truncate">{timer.label}</span>
					<span class="font-semibold tabular-nums">
						{timer.finished ? "Time's up" : formatClock(timers.remaining(timer))}
					</span>
				</button>
				<button
					type="button"
					onclick={() => timers.dismiss(timer.key)}
					class="grid size-9 place-items-center rounded-full focus-visible:ring-3 focus-visible:ring-orange-400/60 focus-visible:outline-none {timer.finished
						? 'hover:bg-white/20'
						: 'hover:bg-orange-200'}"
					aria-label={timer.finished ? `Dismiss ${timer.label} timer` : `Stop ${timer.label} timer`}
				>
					<XIcon class="size-4" />
				</button>
			</li>
		{/each}
	</ul>
{/if}
