<script lang="ts">
	import { updateInstructions } from '#lib/api/instructions/instructions.remote.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import type { RecipeWithDetails } from '#lib/server/types.js';
	import { reportError } from '#lib/shared/toast.js';
	import { cn } from '#lib/utils.js';
	import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import CheckIcon from '@lucide/svelte/icons/check';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import TimerIcon from '@lucide/svelte/icons/timer';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import { flushSync, untrack } from 'svelte';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { slide } from 'svelte/transition';

	type Step = {
		id: number;
		heading: string;
		description: string;
		timerMinutes: number | null;
	};

	const {
		recipe,
		onSave
	}: {
		recipe: RecipeWithDetails;
		onSave?: () => void;
	} = $props();

	let nextId = 0;

	let steps = $state<Step[]>(
		untrack(() =>
			[...recipe.instructions]
				.sort((a, b) => a.stepOrder - b.stepOrder)
				.map((instruction) => ({
					id: nextId++,
					heading: instruction.heading ?? '',
					description: instruction.instructions,
					timerMinutes: instruction.timerMinutes
				}))
		)
	);

	const headingInputs: Record<number, HTMLInputElement | null> = {};

	const isSaving = $derived(!!updateInstructions.pending);
	const duration = $derived(prefersReducedMotion.current ? 0 : 180);

	const addStep = () => {
		const id = nextId++;
		steps.push({ id, heading: '', description: '', timerMinutes: null });

		flushSync();
		headingInputs[id]?.focus();
	};

	/** Focus moves to the next step's remove button, or to "Add step" after the last one. */
	const removeStep = (button: HTMLElement, index: number) => {
		const nextRow = button.closest('li')?.nextElementSibling;
		steps.splice(index, 1);

		flushSync();
		nextRow?.querySelector<HTMLElement>('button:last-of-type')?.focus();
	};

	/** Moving a row in the DOM drops its focus, and the pressed button is disabled at either end. */
	const moveStep = (button: HTMLButtonElement, from: number, to: number) => {
		const opposite = to < from ? button.nextElementSibling : button.previousElementSibling;
		[steps[from], steps[to]] = [steps[to], steps[from]];

		flushSync();
		(button.disabled ? (opposite as HTMLElement) : button).focus();
	};

	/** Steps are keyed by id, so each input keeps its own bound value instead of the form's value at its index. */
	const withoutValue = <T extends { value?: unknown }>(attrs: T): Omit<T, 'value'> => {
		const copy = { ...attrs };
		delete copy.value;
		return copy;
	};

	const numberClass =
		'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-150 sm:size-10';
</script>

<form
	{...updateInstructions.enhance(async ({ submit }) => {
		try {
			if (await submit()) {
				onSave?.();
			}
		} catch (error) {
			reportError(error);
		}
	})}
>
	<input {...updateInstructions.fields.recipeId.as('hidden', recipe.id)} />

	<ol class="flex flex-col">
		{#each steps as step, i (step.id)}
			<li
				class="group relative flex gap-4 pb-8 before:absolute before:top-0 before:bottom-0 before:left-4 before:w-px before:bg-zinc-200 sm:before:left-5"
				animate:flip={{ duration }}
				in:slide={{ duration }}
			>
				<span
					class={cn(
						numberClass,
						'bg-zinc-100 text-zinc-800 group-focus-within:bg-orange-500 group-focus-within:text-white'
					)}
					aria-hidden="true"
				>
					{i + 1}
				</span>

				<div class="min-w-0 flex-1">
					<div class="flex items-start gap-2">
						<Input
							{...withoutValue(updateInstructions.fields.instructions[i].heading.as('text'))}
							bind:ref={() => headingInputs[step.id] ?? null, (el) => (headingInputs[step.id] = el)}
							bind:value={step.heading}
							aria-label="Step {i + 1} heading"
							placeholder="Heading (optional)"
							class="-mx-2 h-auto rounded-md border-transparent px-2 py-1 font-fraunces text-xl font-semibold tracking-tight placeholder:font-normal placeholder:text-zinc-400 hover:bg-zinc-50 focus-visible:border-transparent focus-visible:bg-zinc-50 focus-visible:ring-0 md:text-xl sm:py-1.5"
						/>

						<div class="flex shrink-0 items-center text-zinc-400 sm:pt-0.5">
							<Button
								variant="ghost"
								size="icon-sm"
								onclick={(e) => moveStep(e.currentTarget as HTMLButtonElement, i, i - 1)}
								disabled={i === 0 || isSaving}
								title="Move step {i + 1} up"
							>
								<ArrowUpIcon />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								onclick={(e) => moveStep(e.currentTarget as HTMLButtonElement, i, i + 1)}
								disabled={i === steps.length - 1 || isSaving}
								title="Move step {i + 1} down"
							>
								<ArrowDownIcon />
							</Button>
							<Button
								variant="ghost"
								size="icon-sm"
								class="hover:bg-red-50 hover:text-destructive"
								onclick={(e) => removeStep(e.currentTarget, i)}
								disabled={isSaving}
								title="Remove step {i + 1}"
							>
								<TrashIcon />
							</Button>
						</div>
					</div>

					<Textarea
						{...withoutValue(updateInstructions.fields.instructions[i].instructions.as('text'))}
						bind:value={step.description}
						required
						aria-label="Step {i + 1} instructions"
						placeholder="Describe what to do in this step."
						class="-mx-2 mt-1 min-h-0 w-[calc(100%+1rem)] resize-none rounded-md border-transparent px-2 py-1.5 leading-relaxed text-zinc-700 hover:bg-zinc-50 focus-visible:border-transparent focus-visible:bg-zinc-50 focus-visible:ring-0"
					/>

					<label
						class="mt-2 inline-flex items-center gap-2 rounded-full border border-zinc-200 py-1 pr-3 pl-2.5 text-sm text-zinc-500 transition-colors focus-within:border-zinc-400 focus-within:text-zinc-800"
					>
						<TimerIcon class="size-4" aria-hidden="true" />
						<span>Timer</span>
						<input
							{...withoutValue(updateInstructions.fields.instructions[i].timerMinutes.as('number'))}
							bind:value={step.timerMinutes}
							min={1}
							max={1440}
							placeholder="–"
							aria-label="Step {i + 1} timer in minutes"
							class="w-10 bg-transparent text-right font-medium text-zinc-800 tabular-nums outline-none placeholder:font-normal placeholder:text-zinc-400 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
						/>
						<span>min</span>
					</label>
				</div>
			</li>
		{/each}

		<li class="flex items-center gap-4">
			<button
				type="button"
				onclick={addStep}
				disabled={isSaving}
				class="group flex items-center gap-4 rounded-full pr-4 text-left text-zinc-500 transition-colors outline-none hover:text-zinc-900 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
			>
				<span
					class={cn(
						numberClass,
						'border-2 border-dashed border-zinc-300 group-hover:border-orange-500 group-hover:text-orange-600'
					)}
				>
					<PlusIcon class="size-4" aria-hidden="true" />
				</span>
				<span class="font-medium">
					{steps.length === 0 ? 'Add the first step' : 'Add step'}
				</span>
			</button>
		</li>
	</ol>

	<div
		class="sticky bottom-0 z-20 mt-8 flex flex-col-reverse gap-3 border-t border-zinc-200 bg-white/95 py-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between"
	>
		<p class="text-sm text-zinc-500">
			Start a line with <kbd class="rounded bg-zinc-100 px-1 font-sans">-</kbd> or
			<kbd class="rounded bg-zinc-100 px-1 font-sans">1.</kbd> to make a list.
		</p>
		<Button type="submit" disabled={isSaving}>
			<CheckIcon />
			Save instructions
		</Button>
	</div>
</form>
