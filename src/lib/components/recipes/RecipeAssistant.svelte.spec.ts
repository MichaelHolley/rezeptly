import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import RecipeAssistant from './RecipeAssistant.svelte';

describe('RecipeAssistant.svelte', () => {
	afterEach(() => vi.restoreAllMocks());

	it('opens with static guidance without making a request and preserves the draft while closed', async () => {
		const fetchSpy = vi.spyOn(globalThis, 'fetch');
		render(RecipeAssistant, { recipeId: 1, onApplied: vi.fn() });

		await page.getByRole('button', { name: 'Open recipe assistant' }).click();
		await expect.element(page.getByText('What would you like to refine?')).toBeInTheDocument();
		await page.getByPlaceholder('Ask about this recipe…').fill('Make it brighter');
		await page.getByRole('button', { name: 'Close recipe assistant' }).click();
		await page.getByRole('button', { name: 'Open recipe assistant' }).click();

		await expect
			.element(page.getByPlaceholder('Ask about this recipe…'))
			.toHaveValue('Make it brighter');
		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it.each([
		['Meta+.', '{Meta>}.{/Meta}'],
		['Control+.', '{Control>}.{/Control}']
	])('toggles the panel with %s and focuses the composer', async (_name, keys) => {
		render(RecipeAssistant, { recipeId: 1, onApplied: vi.fn() });
		const composer = page.getByPlaceholder('Ask about this recipe…');

		await userEvent.keyboard(keys);
		await expect.element(composer).toHaveFocus();

		await userEvent.keyboard(keys);
		await expect.element(composer).not.toBeInTheDocument();
	});

	it('ignores a bare period', async () => {
		render(RecipeAssistant, { recipeId: 1, onApplied: vi.fn() });

		await userEvent.keyboard('.');

		await expect.element(page.getByPlaceholder('Ask about this recipe…')).not.toBeInTheDocument();
	});

	it.each([
		['the keyboard open', 0],
		['the keyboard open and the viewport panned', 120]
	])('keeps the composer in the visible area with %s', async (_name, offsetTop) => {
		const visibleHeight = 400;
		await page.viewport(390, 844);
		render(RecipeAssistant, { recipeId: 1, onApplied: vi.fn() });
		await page.getByRole('button', { name: 'Open recipe assistant' }).click();
		const composer = page.getByPlaceholder('Ask about this recipe…');
		await expect.element(composer).toBeVisible();

		const viewport = window.visualViewport!;
		vi.spyOn(viewport, 'height', 'get').mockReturnValue(visibleHeight);
		vi.spyOn(viewport, 'offsetTop', 'get').mockReturnValue(offsetTop);
		viewport.dispatchEvent(new Event('resize'));

		const panel = page.getByRole('complementary', { name: 'Recipe assistant' });
		await expect
			.poll(() => composer.element().getBoundingClientRect().bottom)
			.toBeLessThanOrEqual(offsetTop + visibleHeight);
		expect(panel.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(offsetTop);
	});
});
