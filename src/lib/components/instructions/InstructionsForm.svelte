<script lang="ts">
	import { updateInstructions } from '#lib/api/instructions/instructions.remote.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import type { RecipeWithDetails } from '#lib/server/types.js';
	import { reportError } from '#lib/shared/toast.js';
	import CheckIcon from '@lucide/svelte/icons/check';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import ChevronUpIcon from '@lucide/svelte/icons/chevron-up';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import TimerIcon from '@lucide/svelte/icons/timer';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import { onMount } from 'svelte';

	type Step = {
		heading: string | null;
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

	let steps = $state<Step[]>([]);

	onMount(() => {
		steps = getStepsFromRecipe();
	});

	const addStep = () => (steps = [...steps, { heading: '', description: '', timerMinutes: null }]);

	const removeStep = (index: number) => {
		steps = (steps as Step[]).filter((_, i) => i !== index);
	};

	const moveUp = (i: number) => {
		if (i === 0) return;

		[steps[i - 1], steps[i]] = [steps[i], steps[i - 1]];
	};

	const moveDown = (i: number) => {
		if (i === steps.length - 1) return;

		[steps[i + 1], steps[i]] = [steps[i], steps[i + 1]];
	};

	const getStepsFromRecipe = () => {
		return [...recipe.instructions]
			.sort((a, b) => a.stepOrder - b.stepOrder)
			.map((instruction) => ({
				heading: instruction.heading,
				description: instruction.instructions,
				timerMinutes: instruction.timerMinutes
			}));
	};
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

	<div class="flex flex-col gap-8">
		{#each steps as step, i (i)}
			<div class="flex flex-row gap-2 **:gap-2">
				<div class="flex grow flex-col">
					<div class="flex flex-row items-center justify-between">
						<Input
							{...updateInstructions.fields.instructions[i].heading.as('text')}
							value={step.heading}
							placeholder="Short, descriptive heading"
						/>
						<Button
							variant="secondary"
							onclick={() => removeStep(i)}
							title="Remove step"
							disabled={!!updateInstructions.pending}
						>
							<TrashIcon />
						</Button>
					</div>
					<Textarea
						placeholder="Start by describing the step in detail..."
						required
						{...updateInstructions.fields.instructions[i].instructions.as('text')}
						value={step.description}
					/>
					<label class="flex items-center gap-2 text-sm text-zinc-500">
						<TimerIcon class="size-4" aria-hidden="true" />
						Timer
						<Input
							{...updateInstructions.fields.instructions[i].timerMinutes.as('number')}
							value={step.timerMinutes ?? ''}
							min={1}
							max={1440}
							placeholder="None"
							class="w-24"
						/>
						minutes
					</label>
				</div>
				<div class="flex flex-col items-center justify-center gap-1">
					<Button
						variant="outline"
						onclick={() => moveUp(i)}
						disabled={i == 0 || !!updateInstructions.pending}
						title="Swap with previous step"
					>
						<ChevronUpIcon />
					</Button>
					{i + 1}
					<Button
						variant="outline"
						onclick={() => moveDown(i)}
						disabled={i == steps.length - 1 || !!updateInstructions.pending}
						title="Swap with next step"
					>
						<ChevronDownIcon />
					</Button>
				</div>
			</div>
		{/each}

		<div class="mt-4 flex flex-row justify-between gap-2">
			<div></div>
			<Button
				onclick={addStep}
				variant="outline"
				type="button"
				disabled={!!updateInstructions.pending}
			>
				<PlusIcon />
				Add Step
			</Button>
			<Button type="submit" disabled={!!updateInstructions.pending}>
				<CheckIcon />
				Save
			</Button>
		</div>
	</div>
</form>
