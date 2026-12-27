<script lang="ts">
	import { editIngredient, removeIngredient } from '#lib/api/ingredients/ingredients.remote.js';
	import { getRecipeBySlug } from '#lib/api/recipes/recipes.remote.js';
	import FieldIssues from '#lib/components/common/FieldIssues.svelte';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { reportError } from '#lib/shared/toast.js';
	import type { Ingredient } from '#lib/server/types.js';
	import CheckIcon from '@lucide/svelte/icons/check';
	import GripVerticalIcon from '@lucide/svelte/icons/grip-vertical';
	import MoreHorizontalIcon from '@lucide/svelte/icons/more-horizontal';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import XIcon from '@lucide/svelte/icons/x';
	import { untrack } from 'svelte';
	import { dragHandle } from 'svelte-dnd-action';

	type MoveTarget = { id: number | null; name: string };

	const {
		ingredient,
		recipeId,
		recipeSlug,
		isEditing,
		onEditStart,
		onEditEnd,
		canMoveUp,
		canMoveDown,
		moveTargets,
		onMoveUp,
		onMoveDown,
		onMoveTo,
		disabled = false,
		reorderLocked
	}: {
		ingredient: Ingredient;
		recipeId: number;
		recipeSlug: string;
		isEditing: boolean;
		onEditStart: () => void;
		onEditEnd: () => void;
		canMoveUp: boolean;
		canMoveDown: boolean;
		moveTargets: MoveTarget[];
		onMoveUp: () => void;
		onMoveDown: () => void;
		onMoveTo: (sectionId: number | null) => void;
		disabled?: boolean;
		reorderLocked: boolean;
	} = $props();

	const editForm = $derived(editIngredient.for(ingredient.id));
	let inputRef = $state<HTMLInputElement | null>(null);
	let editValue = $state(untrack(() => ingredient.name));

	function editItem() {
		editValue = ingredient.name;
		onEditStart();
		setTimeout(() => inputRef?.focus(), 50);
	}

	function overrideIngredients(update: (items: Ingredient[]) => Ingredient[]) {
		return getRecipeBySlug(recipeSlug).withOverride((recipe) => ({
			...recipe,
			ingredientGroups: recipe.ingredientGroups.map((group) => ({
				...group,
				items: update(group.items)
			}))
		}));
	}

	function cancelEdit() {
		editForm.element?.reset();
		onEditEnd();
	}
</script>

<div class="flex flex-row items-center gap-1">
	<button
		type="button"
		use:dragHandle
		class="cursor-grab rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50"
		aria-label={`Drag ${ingredient.name}`}
		disabled={reorderLocked}
	>
		<GripVerticalIcon />
	</button>
	{#if isEditing}
		<form
			{...editForm.enhance(async ({ submit }) => {
				try {
					const saved = await submit().updates(
						overrideIngredients((items) =>
							items.map((item) => (item.id === ingredient.id ? { ...item, name: editValue } : item))
						)
					);
					if (saved) onEditEnd();
				} catch (error) {
					reportError(error);
				}
			})}
			class="flex flex-1 flex-row items-start gap-1"
		>
			<input {...editForm.fields.recipeId.as('hidden', recipeId)} />
			<input {...editForm.fields.ingrId.as('hidden', ingredient.id)} />
			<div class="form-group flex-1">
				<Input
					required
					{...editForm.fields.name.as('text')}
					bind:value={editValue}
					bind:ref={inputRef}
					disabled={!!editForm.pending}
					class="text-sm"
					onkeydown={(event) => {
						event.stopPropagation();
						if (event.key === 'Escape') cancelEdit();
					}}
				/>
				<FieldIssues issues={editForm.fields.name.issues()} />
			</div>
			<Button
				type="submit"
				variant="ghost"
				size="icon-sm"
				disabled={!!editForm.pending}
				title="Save ingredient"
			>
				<CheckIcon />
			</Button>
			<Button variant="ghost" size="icon-sm" onclick={cancelEdit} title="Cancel edit">
				<XIcon />
			</Button>
		</form>
	{:else}
		<button
			class="flex-1 cursor-pointer px-1 text-left text-sm"
			onclick={editItem}
			title="Edit ingredient"
		>
			{ingredient.name}
		</button>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger
				class={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
				aria-label={`Move ${ingredient.name}`}
				disabled={reorderLocked}
			>
				<MoreHorizontalIcon />
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end">
				<DropdownMenu.Group>
					<DropdownMenu.Item disabled={!canMoveUp} onSelect={onMoveUp}>Move up</DropdownMenu.Item>
					<DropdownMenu.Item disabled={!canMoveDown} onSelect={onMoveDown}
						>Move down</DropdownMenu.Item
					>
					{#if moveTargets.length > 0}
						<DropdownMenu.Sub>
							<DropdownMenu.SubTrigger>Move to section</DropdownMenu.SubTrigger>
							<DropdownMenu.SubContent>
								<DropdownMenu.Group>
									{#each moveTargets as target (`${target.id}`)}
										<DropdownMenu.Item onSelect={() => onMoveTo(target.id)}>
											{target.name}
										</DropdownMenu.Item>
									{/each}
								</DropdownMenu.Group>
							</DropdownMenu.SubContent>
						</DropdownMenu.Sub>
					{/if}
				</DropdownMenu.Group>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
		<Button
			variant="secondary"
			size="icon-sm"
			title="Delete ingredient"
			{disabled}
			onclick={async () => {
				try {
					await removeIngredient({ recipeId, ingrId: ingredient.id }).updates(
						overrideIngredients((items) => items.filter(({ id }) => id !== ingredient.id))
					);
				} catch (error) {
					reportError(error);
				}
			}}
		>
			<TrashIcon />
		</Button>
	{/if}
</div>
