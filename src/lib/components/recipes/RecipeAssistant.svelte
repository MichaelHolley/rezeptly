<script lang="ts">
	import RecipeAssistantPanel from '#lib/components/recipes/RecipeAssistantPanel.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import type {
		AssistantToolResult,
		RecipeAssistantMessage
	} from '#lib/shared/recipe-assistant.js';
	import { Chat } from '@ai-sdk/svelte';
	import BotIcon from '@lucide/svelte/icons/bot';
	import { tick, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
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

	const desktop = new MediaQuery('(min-width: 48rem)');

	let open = $state(false);
	let openedByShortcut = false;
	let input = $state('');
	let composer = $state<HTMLTextAreaElement | null>(null);
	let keyboardInset = $state(0);
	let visibleHeight = $state('85svh');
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

	/** Mobile keyboards cover fixed elements, so keep the sheet inside the visual viewport. */
	$effect(() => {
		const viewport = window.visualViewport;
		if (!open || desktop.current || !viewport) return;

		const update = () => {
			const pinchZoomed = viewport.scale > 1.01;

			keyboardInset = pinchZoomed
				? 0
				: Math.max(0, window.innerHeight - viewport.offsetTop - viewport.height);
			visibleHeight = pinchZoomed ? '85svh' : `${viewport.height}px`;
		};

		update();
		viewport.addEventListener('resize', update);
		viewport.addEventListener('scroll', update);

		return () => {
			viewport.removeEventListener('resize', update);
			viewport.removeEventListener('scroll', update);
		};
	});

	function openFromButton() {
		openedByShortcut = false;
		open = true;
	}

	async function toggle() {
		openedByShortcut = true;
		open = !open;
		if (!open || !desktop.current) return;
		await tick();
		composer?.focus();
	}

	/** A tap must not pop up the mobile keyboard, so only the shortcut focuses the composer. */
	function handleSheetAutoFocus(event: Event) {
		if (!openedByShortcut) return;
		event.preventDefault();
		composer?.focus();
	}

	function handleWindowKeydown(event: KeyboardEvent) {
		const modifier = event.metaKey || event.ctrlKey;
		if (!modifier || event.repeat || event.shiftKey || event.altKey || event.key !== '.') return;
		event.preventDefault();
		void toggle();
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<Button
	size="icon-lg"
	class="bg-ai text-ai-foreground hover:bg-ai/90 fixed right-5 bottom-5 z-40 rounded-full shadow-lg"
	onclick={openFromButton}
	aria-label="Open recipe assistant"
	title="Open recipe assistant"
>
	<BotIcon class="size-5" />
</Button>

{#snippet panel(variant: 'sheet' | 'floating')}
	<RecipeAssistantPanel {chat} {variant} bind:input bind:composer onClose={() => (open = false)} />
{/snippet}

{#if !desktop.current}
	<Sheet.Root bind:open>
		<Sheet.Content
			side="bottom"
			showCloseButton={false}
			onOpenAutoFocus={handleSheetAutoFocus}
			style="--keyboard-inset: {keyboardInset}px; --visible-height: {visibleHeight}"
			class="gap-0 rounded-t-2xl border data-[side=bottom]:bottom-(--keyboard-inset) data-[side=bottom]:h-[min(85svh,var(--visible-height))]"
		>
			{@render panel('sheet')}
		</Sheet.Content>
	</Sheet.Root>
{:else if open}
	<aside
		class="bg-background fixed inset-y-20 right-6 z-50 flex w-[26rem] flex-col rounded-xl border shadow-2xl"
		aria-label="Recipe assistant"
	>
		{@render panel('floating')}
	</aside>
{/if}
