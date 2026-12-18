<script lang="ts">
	import { parseInstruction } from '#lib/components/instructions/parse-instruction.js';
	import type { Instruction } from '#lib/server/types.js';
	import { splitDurations } from './parse-durations';
	import TimerChip from './TimerChip.svelte';
	import type { CookingTimers } from './timers.svelte';

	type Props = {
		instr: Instruction;
		stepIndex: number;
		stepCount: number;
		timers: CookingTimers;
		onStartTimer: (timer: { key: string; seconds: number }) => void;
	};
	const { instr, stepIndex, stepCount, timers, onStartTimer }: Props = $props();

	const blocks = $derived(parseInstruction(instr.instructions));
</script>

{#snippet richText(text: string, path: string)}
	{#each splitDurations(text) as segment, index (index)}
		{#if segment.type === 'text'}{segment.text}{:else}<TimerChip
				{timers}
				timerKey="{instr.id}:{path}:{index}"
				text={segment.text}
				onStart={() =>
					onStartTimer({ key: `${instr.id}:${path}:${index}`, seconds: segment.seconds })}
			/>{/if}
	{/each}
{/snippet}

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
				<p class="whitespace-pre-wrap">{@render richText(block.text, `${blockIndex}`)}</p>
			{:else if block.type === 'unordered-list'}
				<ul class="ml-[1.1em] list-outside list-disc space-y-2 marker:text-zinc-300">
					{#each block.items as item, itemIndex (itemIndex)}
						<li>{@render richText(item.text, `${blockIndex}.${itemIndex}`)}</li>
					{/each}
				</ul>
			{:else}
				<ol
					start={block.start}
					class="ml-[1.3em] list-outside list-decimal space-y-2 marker:font-sans marker:text-[0.7em] marker:text-zinc-400"
				>
					{#each block.items as item, itemIndex (itemIndex)}
						<li>{@render richText(item.text, `${blockIndex}.${itemIndex}`)}</li>
					{/each}
				</ol>
			{/if}
		{/each}
	</div>
</article>
