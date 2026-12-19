<script lang="ts">
	import { parseInstruction } from '#lib/components/instructions/parse-instruction.js';
	import type { Instruction } from '#lib/server/types.js';
	import StepTimer from './StepTimer.svelte';
	import type { CookingTimers } from './timers.svelte';

	type Props = {
		instr: Instruction;
		stepIndex: number;
		stepCount: number;
		timers: CookingTimers;
		onStartTimer: (minutes: number) => void;
	};
	const { instr, stepIndex, stepCount, timers, onStartTimer }: Props = $props();

	const blocks = $derived(parseInstruction(instr.instructions));
</script>

<article aria-labelledby="step-title-{instr.id}">
	<p class="flex items-baseline gap-2 font-fraunces leading-none" aria-hidden="true">
		<span class="text-[clamp(4.5rem,3rem+8vw,8rem)] font-black tracking-tighter text-zinc-300">
			{stepIndex + 1}
		</span>
		<span class="font-sans text-base font-medium text-zinc-400">of {stepCount}</span>
	</p>

	<h2
		id="step-title-{instr.id}"
		class="mt-4 font-fraunces text-2xl font-semibold tracking-tight sm:text-3xl"
	>
		<span class="sr-only">Step {stepIndex + 1} of {stepCount}{instr.heading ? ': ' : ''}</span>
		{instr.heading ?? ''}
	</h2>

	<div
		class="mt-4 max-w-[34ch] space-y-5 font-fraunces text-[clamp(1.5rem,1.15rem+1.4vw,2.25rem)] leading-[1.45] text-zinc-900"
	>
		{#each blocks as block, blockIndex (blockIndex)}
			{#if block.type === 'prose'}
				<p class="whitespace-pre-wrap">{block.text}</p>
			{:else if block.type === 'unordered-list'}
				<ul class="ml-[1.1em] list-outside list-disc space-y-2 marker:text-zinc-300">
					{#each block.items as item, itemIndex (itemIndex)}
						<li>{item.text}</li>
					{/each}
				</ul>
			{:else}
				<ol
					start={block.start}
					class="ml-[1.3em] list-outside list-decimal space-y-2 marker:font-sans marker:text-[0.7em] marker:text-zinc-400"
				>
					{#each block.items as item, itemIndex (itemIndex)}
						<li>{item.text}</li>
					{/each}
				</ol>
			{/if}
		{/each}
	</div>

	{#if instr.timerMinutes}
		{@const minutes = instr.timerMinutes}
		<div class="mt-8">
			<StepTimer
				{timers}
				timerKey={String(instr.id)}
				{minutes}
				onStart={() => onStartTimer(minutes)}
			/>
		</div>
	{/if}
</article>
