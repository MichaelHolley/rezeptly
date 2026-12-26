import type { Tag } from '#lib/server/types.js';
import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page } from 'vitest/browser';
import DeleteTagConfirmationModal from './DeleteTagConfirmationModal.svelte';

const tags: Tag[] = [
	{ id: 1, name: 'Pasta', slug: 'pasta', category: 'type' },
	{ id: 2, name: 'Noodles', slug: 'noodles', category: 'type' }
];

const submittedIds = () =>
	[...new FormData(document.querySelector('form')!)].map(([name, value]) => [
		name.replace(/^\w:|\/.*$/g, ''),
		value
	]);

it('offers to move recipes as soon as it opens and submits the chosen tag', async () => {
	render(DeleteTagConfirmationModal, { tagId: 1, tagName: 'Pasta', recipeCount: 2, tags });

	await page.getByRole('button', { name: 'Delete Pasta' }).click();
	await page.getByRole('combobox', { name: 'Move recipes to' }).click();
	await expect.element(page.getByRole('button', { name: 'Noodles (Type)' })).toBeInTheDocument();
	await expect.element(page.getByRole('button', { name: 'Pasta (Type)' })).not.toBeInTheDocument();
	await page.getByRole('button', { name: 'Noodles (Type)' }).click();

	await expect.element(page.getByRole('button', { name: 'Move & Delete' })).toBeInTheDocument();
	expect(submittedIds()).toEqual([
		['tagId', '1'],
		['targetTagId', '2']
	]);
});
