<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { getRecipeBySlug } from '#lib/api/recipes/recipes.remote.js';
	import CookingStep from '#lib/components/cooking/CookingStep.svelte';
	import IngredientChecklist from '#lib/components/cooking/IngredientChecklist.svelte';
	import { chime, keepScreenAwake, unlockChime } from '#lib/components/cooking/kitchen-alerts.js';
	import { clampStep, parseStepParam, stepLabel } from '#lib/components/cooking/steps.js';
	import { loadTimers, saveTimers } from '#lib/components/cooking/timer-storage.js';
	import TimerTray from '#lib/components/cooking/TimerTray.svelte';
	import { CookingTimers, type CookingTimer } from '#lib/components/cooking/timers.svelte.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { viewTransition } from '#lib/utils.js';
	import ListChecksIcon from '@lucide/svelte/icons/list-checks';
	import UsersIcon from '@lucide/svelte/icons/users';
	import XIcon from '@lucide/svelte/icons/x';
	import { onDestroy, onMount, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { SvelteSet } from 'svelte/reactivity';
	import { fly } from 'svelte/transition';

	const { params } = $props();

	const recipe = $derived(await getRecipeBySlug(params.slug));
	const steps = $derived(recipe.instructions);
	const recipeHref = $derived(resolve('/(app)/[slug]', { slug: recipe.slug }));

	let stepIndex = $state(
		untrack(() => parseStepParam(page.url.searchParams.get('step'), steps.length))
	);
	let direction = $state(1);
	let ingredientsOpen = $state(false);
	let announcement = $state('');
	const checkedIngredients = new SvelteSet<number>();

	const isLastStep = $derived(stepIndex === steps.length - 1);

	const timers = new CookingTimers(
		(timer: CookingTimer) => {
			chime();
			announcement = `Time's up for ${timer.label}`;
		},
		(list) => saveTimers(recipe.id, list)
	);

	onMount(() => {
		timers.restore(
			loadTimers(
				recipe.id,
				steps.map((step) => String(step.id))
			)
		);
	});

	onDestroy(() => timers.destroy());

	/** After a reload the browser keeps audio muted until the next tap, so restored timers need one. */
	const unlockRestoredChime = () => {
		if (timers.list.some((timer) => !timer.finished)) unlockChime();
	};

	$effect(() => keepScreenAwake());

	const goTo = (index: number) => {
		const next = clampStep(index, steps.length);
		if (next === stepIndex) return;

		direction = next > stepIndex ? 1 : -1;
		stepIndex = next;

		const url = new URL(page.url.href);
		url.searchParams.set('step', String(next + 1));
		void goto(url, { state: {}, shallow: true, replace: true });
	};

	const labelFor = (index: number) => stepLabel(steps[index]?.heading, index);

	const startTimer = (minutes: number) => {
		unlockChime();
		timers.start({
			key: String(steps[stepIndex].id),
			seconds: minutes * 60,
			stepIndex,
			label: labelFor(stepIndex)
		});
	};

	const toggleIngredient = (id: number) => {
		if (checkedIngredients.has(id)) checkedIngredients.delete(id);
		else checkedIngredients.add(id);
	};

	const handleKeydown = (event: KeyboardEvent) => {
		unlockRestoredChime();
		if (event.defaultPrevented || ingredientsOpen) return;
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

		if (event.key === 'ArrowRight') goTo(stepIndex + 1);
		if (event.key === 'ArrowLeft') goTo(stepIndex - 1);
	};

	let swipeStart: { x: number; y: number } | null = null;

	const handlePointerDown = (event: PointerEvent) => {
		if (event.pointerType === 'touch') swipeStart = { x: event.clientX, y: event.clientY };
	};

	const handlePointerUp = (event: PointerEvent) => {
		if (!swipeStart) return;

		const dx = event.clientX - swipeStart.x;
		const dy = event.clientY - swipeStart.y;
		swipeStart = null;

		if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
		goTo(stepIndex + (dx < 0 ? 1 : -1));
	};
</script>

<svelte:head>
	<title>rezeptly | Cooking {recipe.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<svelte:window onkeydown={handleKeydown} onclick={unlockRestoredChime} />

{#snippet ingredientsHeading()}
	<span class="flex items-baseline gap-3">
		Ingredients
		{#if recipe.portions != null}
			<span class="flex items-center gap-1 font-sans text-sm font-normal text-zinc-500">
				<UsersIcon class="size-4 self-center" aria-hidden="true" />
				{recipe.portions} portions
			</span>
		{/if}
	</span>
{/snippet}

<svelte:boundary>
	<div class="flex h-dvh flex-col bg-white text-zinc-900">
		<header class="flex items-center gap-2 px-3 pt-3 md:px-6 md:pt-4">
			<Button
				href={recipeHref}
				variant="ghost"
				size="icon"
				class="size-11 shrink-0 rounded-full"
				aria-label="Exit cooking mode"
				title="Exit cooking mode"
			>
				<XIcon class="size-5" />
			</Button>
			<h1
				{@attach viewTransition(`recipe-title-${recipe.id}`)}
				class="min-w-0 flex-1 truncate font-fraunces text-lg font-semibold tracking-tight"
			>
				{recipe.name}
			</h1>
			<Sheet.Root bind:open={ingredientsOpen}>
				<Sheet.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline" class="h-11 shrink-0 rounded-full lg:hidden">
							<ListChecksIcon />
							Ingredients
						</Button>
					{/snippet}
				</Sheet.Trigger>
				<Sheet.Content side="bottom" class="max-h-[85dvh] rounded-t-2xl">
					<Sheet.Header>
						<Sheet.Title class="font-fraunces text-2xl font-semibold tracking-tight">
							{@render ingredientsHeading()}
						</Sheet.Title>
					</Sheet.Header>
					<div class="overflow-y-auto px-4 pb-8">
						<IngredientChecklist
							groups={recipe.ingredientGroups}
							checked={checkedIngredients}
							onToggle={toggleIngredient}
						/>
					</div>
				</Sheet.Content>
			</Sheet.Root>
		</header>

		{#if steps.length === 0}
			<main class="flex flex-1 flex-col items-start justify-center gap-4 px-6 md:px-12">
				<p class="max-w-[24ch] font-fraunces text-3xl leading-snug">
					This recipe has no steps yet.
				</p>
				<Button href={recipeHref} variant="outline">Back to recipe</Button>
			</main>
		{:else}
			<nav aria-label="Steps" class="px-3 md:px-6">
				<ol class="flex gap-1">
					{#each steps as step, index (step.id)}
						<li class="flex-1">
							<button
								type="button"
								onclick={() => goTo(index)}
								aria-label="Go to {labelFor(index)}"
								aria-current={index === stepIndex ? 'step' : undefined}
								class="group block w-full py-3 focus-visible:outline-none"
							>
								<span
									class="block h-1.5 rounded-full transition-colors group-focus-visible:ring-3 group-focus-visible:ring-zinc-400/60 {index <=
									stepIndex
										? 'bg-zinc-900'
										: 'bg-zinc-200 group-hover:bg-zinc-300'}"
								></span>
							</button>
						</li>
					{/each}
				</ol>
			</nav>

			<div class="flex min-h-0 flex-1">
				<aside
					class="hidden w-80 shrink-0 overflow-y-auto border-r border-zinc-200 px-6 py-6 lg:block xl:w-96"
					aria-label="Ingredients"
				>
					<h2 class="mb-4 font-fraunces text-2xl font-semibold tracking-tight">
						{@render ingredientsHeading()}
					</h2>
					<IngredientChecklist
						groups={recipe.ingredientGroups}
						checked={checkedIngredients}
						onToggle={toggleIngredient}
					/>
				</aside>

				<main
					class="flex-1 touch-pan-y overflow-x-hidden overflow-y-auto px-5 pt-4 pb-10 md:px-12 lg:px-16"
					onpointerdown={handlePointerDown}
					onpointerup={handlePointerUp}
					onpointercancel={() => (swipeStart = null)}
				>
					{#key steps[stepIndex].id}
						<div
							in:fly={{
								x: 32 * direction,
								duration: prefersReducedMotion.current ? 0 : 220
							}}
						>
							<CookingStep
								instr={steps[stepIndex]}
								{stepIndex}
								stepCount={steps.length}
								{timers}
								onStartTimer={startTimer}
							/>
						</div>
					{/key}
				</main>
			</div>

			<footer
				class="flex flex-col gap-3 border-t border-zinc-200 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6"
			>
				<TimerTray {timers} onShowStep={goTo} />
				<div class="flex gap-3">
					<Button
						variant="outline"
						class="h-14 flex-1 rounded-xl text-base sm:max-w-48"
						disabled={stepIndex === 0}
						onclick={() => goTo(stepIndex - 1)}
					>
						Back
					</Button>
					{#if isLastStep}
						<Button
							href={recipeHref}
							onclick={() => timers.clear()}
							class="h-14 flex-[2] rounded-xl text-base sm:ml-auto sm:max-w-80"
						>
							Finish cooking
						</Button>
					{:else}
						<Button
							class="h-14 flex-[2] rounded-xl text-base sm:ml-auto sm:max-w-80"
							onclick={() => goTo(stepIndex + 1)}
						>
							Next step
						</Button>
					{/if}
				</div>
			</footer>
		{/if}
	</div>

	<p class="sr-only" aria-live="assertive">{announcement}</p>
</svelte:boundary>
