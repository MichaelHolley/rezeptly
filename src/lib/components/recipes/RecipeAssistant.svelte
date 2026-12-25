<script lang="ts">
	import { formatMinutes } from '#lib/components/cooking/clock.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import {
		type AssistantDetailChange,
		type AssistantDetailsProposal,
		type AssistantToolResult,
		type RecipeAssistantMessage
	} from '#lib/shared/recipe-assistant.js';
	import type { IngredientNameGroup } from '#lib/shared/ingredients.js';
	import { Chat } from '@ai-sdk/svelte';
	import BotIcon from '@lucide/svelte/icons/bot';
	import CheckIcon from '@lucide/svelte/icons/check';
	import RotateCcwIcon from '@lucide/svelte/icons/rotate-ccw';
	import SendIcon from '@lucide/svelte/icons/send';
	import SquareIcon from '@lucide/svelte/icons/square';
	import XIcon from '@lucide/svelte/icons/x';
	import { tick, untrack } from 'svelte';
	import {
		DefaultChatTransport,
		isToolUIPart,
		lastAssistantMessageIsCompleteWithApprovalResponses
	} from 'ai';

	const {
		recipeId,
		onApplied
	}: {
		recipeId: number;
		onApplied: (result: Extract<AssistantToolResult, { status: 'applied' }>) => void;
	} = $props();

	let open = $state(false);
	let input = $state('');
	let composer = $state<HTMLTextAreaElement | null>(null);
	let keyboardInset = $state(0);
	let visibleHeight = $state<number>();
	const assistantRecipeId = untrack(() => recipeId);

	const chat = new Chat<RecipeAssistantMessage>({
		transport: new DefaultChatTransport({ api: `/api/recipes/${assistantRecipeId}/assistant` }),
		sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
		onFinish: ({ message }) => {
			let applied: Extract<AssistantToolResult, { status: 'applied' }> | undefined;
			for (const part of message.parts) {
				if (isToolUIPart(part) && part.state === 'output-available') {
					const result = part.output as AssistantToolResult;
					if (result.status === 'applied') applied = result;
				}
			}
			if (applied) onApplied(applied);
		}
	});

	const pendingApprovals = $derived(
		chat.messages.some((message) =>
			message.parts.some((part) => isToolUIPart(part) && part.state === 'approval-requested')
		)
	);
	const generating = $derived(chat.status === 'submitted' || chat.status === 'streaming');
	const composerDisabled = $derived(generating || pendingApprovals);

	/** Mobile keyboards cover fixed elements, so keep the panel inside the visual viewport. */
	$effect(() => {
		const viewport = window.visualViewport;
		if (!open || !viewport) return;

		const update = () => {
			const pinchZoomed = viewport.scale > 1.01;

			keyboardInset = pinchZoomed
				? 0
				: Math.max(0, window.innerHeight - viewport.offsetTop - viewport.height);
			visibleHeight = pinchZoomed ? undefined : viewport.height;
		};

		update();
		viewport.addEventListener('resize', update);
		viewport.addEventListener('scroll', update);

		return () => {
			viewport.removeEventListener('resize', update);
			viewport.removeEventListener('scroll', update);
		};
	});

	const examples = [
		'Make the description more inviting.',
		'Help me improve the order of these steps.',
		'What could I serve with this recipe?'
	];

	const detailLabels: Record<AssistantDetailChange['field'], string> = {
		name: 'Name',
		description: 'Description',
		course: 'Course',
		durationMinutes: 'Duration (minutes)',
		portions: 'Portions'
	};

	function detailRows(proposal: AssistantDetailsProposal) {
		return proposal.changes.map(({ field, value }) => ({
			label: detailLabels[field],
			value
		}));
	}

	function displayValue(value: unknown) {
		return value === null ? 'Clear current value' : String(value);
	}

	function resultMessage(result: AssistantToolResult) {
		if (result.status === 'applied') return 'Applied to the recipe.';
		return result.message;
	}

	async function submit() {
		const text = input.trim();
		if (!text || composerDisabled) return;
		input = '';
		await chat.sendMessage({ text });
	}

	async function toggle() {
		open = !open;
		if (!open) return;
		await tick();
		composer?.focus();
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		const modifier = event.metaKey || event.ctrlKey;
		if (!modifier || event.repeat || event.shiftKey || event.altKey || event.key !== '.') return;
		event.preventDefault();
		void toggle();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' && !event.shiftKey) {
			event.preventDefault();
			void submit();
		}
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

{#snippet approvalActions(approvalId: string)}
	<div class="mt-3 flex gap-2">
		<Button
			size="sm"
			class="bg-ai text-ai-foreground hover:bg-ai/90"
			onclick={() => chat.addToolApprovalResponse({ id: approvalId, approved: true })}
		>
			<CheckIcon /> Approve
		</Button>
		<Button
			size="sm"
			variant="outline"
			onclick={() =>
				chat.addToolApprovalResponse({
					id: approvalId,
					approved: false,
					reason: 'The writer rejected this proposal.'
				})}
		>
			<XIcon /> Reject
		</Button>
	</div>
{/snippet}

{#snippet ingredientGroups(groups: IngredientNameGroup[], strike: boolean)}
	<div class:text-zinc-500={strike} class:line-through={strike} class="flex flex-col gap-2">
		{#each groups as group, index (`${group.heading ?? 'ungrouped'}-${index}`)}
			<div>
				{#if group.heading}<p class="font-medium">{group.heading}</p>{/if}
				<ul class="list-disc pl-5">
					{#each group.items as name, itemIndex (`${name}-${itemIndex}`)}
						<li>{name}</li>
					{:else}
						<li class="list-none italic text-zinc-500">
							{group.heading ? 'Empty section' : 'No ungrouped ingredients'}
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
{/snippet}

{#snippet toolState(part: { state: string; output?: unknown; errorText?: string })}
	{#if part.state === 'approval-responded'}
		<p class="mt-3 text-xs text-zinc-500">Decision saved. Waiting for the other proposals…</p>
	{:else if part.state === 'output-denied'}
		<p class="mt-3 text-xs font-medium text-zinc-500">Rejected</p>
	{:else if part.state === 'output-available'}
		{@const result = part.output as AssistantToolResult}
		<p class:text-red-600={result.status !== 'applied'} class="mt-3 text-xs font-medium">
			{resultMessage(result)}
		</p>
	{:else if part.state === 'output-error'}
		<p class="mt-3 text-xs font-medium text-red-600">{part.errorText}</p>
	{/if}
{/snippet}

<Button
	size="icon-lg"
	class="bg-ai text-ai-foreground hover:bg-ai/90 fixed right-5 bottom-5 z-40 rounded-full shadow-lg"
	onclick={() => (open = true)}
	aria-label="Open recipe assistant"
	title="Open recipe assistant"
>
	<BotIcon class="size-5" />
</Button>

{#if open}
	<button
		class="fixed inset-0 z-50 bg-black/35 md:hidden"
		onclick={() => (open = false)}
		aria-label="Dismiss recipe assistant"
	></button>
	<aside
		class="bg-background fixed inset-x-0 bottom-(--keyboard-inset) z-50 flex h-[min(85svh,var(--visible-height,85svh))] flex-col rounded-t-2xl border shadow-2xl md:inset-y-20 md:right-6 md:left-auto md:h-auto md:w-[26rem] md:rounded-xl"
		style:--keyboard-inset="{keyboardInset}px"
		style:--visible-height={visibleHeight === undefined ? undefined : `${visibleHeight}px`}
		aria-label="Recipe assistant"
	>
		<header class="flex items-center gap-3 border-b px-4 py-3">
			<div class="bg-ai/10 text-ai flex size-9 items-center justify-center rounded-full">
				<BotIcon />
			</div>
			<div>
				<h2 class="font-semibold">Recipe assistant</h2>
				<p class="text-xs text-zinc-500">Changes always need your approval.</p>
			</div>
			<Button
				variant="ghost"
				size="icon"
				class="ml-auto"
				onclick={() => (open = false)}
				aria-label="Close recipe assistant"
			>
				<XIcon />
			</Button>
		</header>

		<div class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
			{#if chat.messages.length === 0}
				<div class="flex h-full flex-col justify-center">
					<h3 class="text-lg font-semibold">What would you like to refine?</h3>
					<p class="mt-1 text-sm text-zinc-500">
						Ask about this recipe or request a change. Nothing is saved until you approve it.
					</p>
					<div class="mt-5 flex flex-col gap-2">
						{#each examples as example (example)}
							<button
								class="hover:border-ai hover:bg-ai/5 rounded-lg border p-3 text-left text-sm transition-colors"
								onclick={() => (input = example)}
							>
								{example}
							</button>
						{/each}
					</div>
				</div>
			{/if}

			{#each chat.messages as message (message.id)}
				<div class:ml-10={message.role === 'user'} class:mr-6={message.role === 'assistant'}>
					<p class="mb-1 text-xs font-medium text-zinc-500">
						{message.role === 'user' ? 'You' : 'Assistant'}
					</p>
					<div
						class:bg-ai={message.role === 'user'}
						class:text-ai-foreground={message.role === 'user'}
						class="space-y-3 rounded-xl border p-3 text-sm"
					>
						{#each message.parts as part, index (`${message.id}-${index}`)}
							{#if part.type === 'text'}
								<p class="whitespace-pre-wrap">{part.text}</p>
							{:else if part.type === 'tool-updateDetails' && part.state !== 'input-streaming' && part.input}
								<div>
									<p class="font-semibold">Proposed detail changes</p>
									<dl class="mt-2 space-y-2">
										{#each detailRows(part.input) as row (row.label)}
											<div>
												<dt class="text-xs font-medium text-zinc-500">{row.label}</dt>
												<dd>{displayValue(row.value)}</dd>
											</div>
										{/each}
									</dl>
									{#if part.state === 'approval-requested'}{@render approvalActions(
											part.approval.id
										)}{/if}
									{@render toolState(part)}
								</div>
							{:else if part.type === 'tool-replaceIngredients' && part.state !== 'input-streaming' && part.input}
								<div>
									<p class="font-semibold">Proposed ingredient changes</p>
									{#each [{ label: 'Current', groups: part.input.expected, strike: true }, { label: 'Proposed', groups: part.input.replacement, strike: false }] as list (list.label)}
										<p class="mt-2 text-xs font-medium text-zinc-500">{list.label}</p>
										{@render ingredientGroups(list.groups, list.strike)}
									{/each}
									{#if part.state === 'approval-requested'}{@render approvalActions(
											part.approval.id
										)}{/if}
									{@render toolState(part)}
								</div>
							{:else if part.type === 'tool-replaceInstructions' && part.state !== 'input-streaming' && part.input}
								<div>
									<p class="font-semibold">Proposed instruction changes</p>
									{#each [{ label: 'Current', items: part.input.expected, strike: true }, { label: 'Proposed', items: part.input.replacement, strike: false }] as list (list.label)}
										<p class="mt-2 text-xs font-medium text-zinc-500">{list.label}</p>
										<ol
											class="list-decimal space-y-2 pl-5"
											class:text-zinc-500={list.strike}
											class:line-through={list.strike}
										>
											{#each list.items as step, i (i)}
												<li>
													{#if step.heading}<strong
															>{step.heading}:
														</strong>{/if}{step.instructions}
													{#if step.timerMinutes}<span class="text-zinc-500">
															(timer: {formatMinutes(step.timerMinutes)})</span
														>{/if}
												</li>
											{:else}
												<li class="list-none italic text-zinc-500">Empty list</li>
											{/each}
										</ol>
									{/each}
									{#if part.state === 'approval-requested'}{@render approvalActions(
											part.approval.id
										)}{/if}
									{@render toolState(part)}
								</div>
							{/if}
						{/each}
					</div>
				</div>
			{/each}

			{#if generating}
				<div class="flex items-center gap-2 text-sm text-zinc-500"><Spinner /> Thinking…</div>
			{/if}
			{#if chat.error}
				<div class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
					<p>The assistant could not complete that response.</p>
					<Button size="sm" variant="outline" class="mt-2" onclick={() => chat.regenerate()}>
						<RotateCcwIcon /> Retry
					</Button>
				</div>
			{/if}
		</div>

		<form
			class="border-t p-3"
			onsubmit={(event) => {
				event.preventDefault();
				void submit();
			}}
		>
			<Textarea
				bind:ref={composer}
				bind:value={input}
				onkeydown={handleKeydown}
				placeholder={pendingApprovals
					? 'Resolve every proposal to continue…'
					: 'Ask about this recipe…'}
				rows={2}
				maxlength={2000}
				disabled={composerDisabled}
			/>
			<div class="mt-2 flex items-center justify-between">
				<p class="text-xs text-zinc-500">Enter to send · Shift+Enter for a new line</p>
				{#if generating}
					<Button
						type="button"
						size="icon"
						variant="outline"
						onclick={() => chat.stop()}
						aria-label="Stop response"
					>
						<SquareIcon class="size-3 fill-current" />
					</Button>
				{:else}
					<Button
						type="submit"
						size="icon"
						class="bg-ai text-ai-foreground hover:bg-ai/90"
						disabled={!input.trim() || composerDisabled}
						aria-label="Send message"
					>
						<SendIcon />
					</Button>
				{/if}
			</div>
		</form>
	</aside>
{/if}
