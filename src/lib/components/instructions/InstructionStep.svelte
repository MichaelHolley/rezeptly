<script lang="ts">
	import type { Instruction } from '#lib/server/types.js';
	import { formatMinutes } from '#lib/components/cooking/clock.js';
	import CheckIcon from '@lucide/svelte/icons/check';
	import TimerIcon from '@lucide/svelte/icons/timer';
	import { parseInstruction } from './parse-instruction';

	type Props = {
		instr: Instruction;
		stepNumber: number;
		done: boolean;
		onToggle: () => void;
	};
	const { instr, stepNumber, done, onToggle }: Props = $props();
	const blocks = $derived(parseInstruction(instr.instructions));
</script>

<div
	class="group flex flex-row gap-4 rounded-xl border p-5 shadow-xs transition-colors duration-150 {done
		? 'border-orange-300 bg-orange-50/40'
		: 'border-zinc-200 bg-white'}"
>
	<div class="shrink-0 pt-0.5">
		<button
			type="button"
			onclick={onToggle}
			aria-pressed={done}
			aria-label={done
				? `Unmark step ${stepNumber} as complete`
				: `Mark step ${stepNumber} as complete`}
			class="flex size-8 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-150 sm:size-10 {done
				? 'bg-orange-500 text-white'
				: 'bg-zinc-100 text-zinc-800 group-hover:bg-zinc-900 group-hover:text-white'}"
		>
			{#if done}
				<CheckIcon class="size-5" />
			{:else}
				{stepNumber}
			{/if}
		</button>
	</div>
	<div class="min-w-0 flex-1">
		{#if instr.heading}
			<button
				type="button"
				onclick={onToggle}
				class="mb-2 cursor-pointer text-left font-semibold transition-colors duration-150 tracking-tight {done
					? 'text-zinc-500 line-through'
					: ''}"
			>
				{instr.heading}
			</button>
		{/if}
		<div
			class="space-y-2 text-sm leading-relaxed transition-colors duration-150 {done
				? 'text-zinc-500'
				: 'text-zinc-700'}"
		>
			{#each blocks as block, index (index)}
				{#if block.type === 'prose'}
					<p class="whitespace-pre-wrap">{block.text}</p>
				{:else if block.type === 'unordered-list'}
					<ul class="ml-5 list-outside list-disc space-y-1">
						{#each block.items as item, itemIndex (itemIndex)}
							<li>{item.text}</li>
						{/each}
					</ul>
				{:else}
					<ol start={block.start} class="ml-5 list-outside list-decimal space-y-1">
						{#each block.items as item, itemIndex (itemIndex)}
							<li>{item.text}</li>
						{/each}
					</ol>
				{/if}
			{/each}
		</div>
		{#if instr.timerMinutes}
			<p class="mt-3 flex items-center gap-1.5 text-sm text-zinc-500">
				<TimerIcon class="size-4" aria-hidden="true" />
				Timer: {formatMinutes(instr.timerMinutes)}
			</p>
		{/if}
	</div>
</div>
