import type { RecipeWithDetails } from '#lib/server/types.js';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { page, userEvent } from 'vitest/browser';
import InstructionsForm from './InstructionsForm.svelte';

const renderSteps = (...names: string[]) => {
	const instructions = names.map((name, i) => ({
		heading: name,
		instructions: `Do ${name}`,
		timerMinutes: i + 1,
		stepOrder: i + 1
	}));

	render(InstructionsForm, { recipe: { id: 1, instructions } as unknown as RecipeWithDetails });
};

const button = (name: string) => page.getByRole('button', { name, exact: true });

const submittedSteps = () =>
	[...new FormData(document.querySelector('form')!)]
		.filter(([name]) => name.includes('instructions['))
		.map(([name, value]) => [name.replace(/^\w:|\/.*$/g, ''), value]);

const stepFields = (index: number, heading: string, description: string, timer: string) => [
	[`instructions[${index}].heading`, heading],
	[`instructions[${index}].instructions`, description],
	[`instructions[${index}].timerMinutes`, timer]
];

describe('InstructionsForm.svelte', () => {
	it('submits unsaved text and timers with their step after a move', async () => {
		renderSteps('A', 'B');
		await page.getByLabelText('Step 1 heading').fill('A edited');
		await page.getByLabelText('Step 1 instructions').fill('New text');
		await page.getByLabelText('Step 1 timer in minutes').fill('45');

		await button('Move step 1 down').click();

		await expect
			.poll(submittedSteps)
			.toEqual([
				...stepFields(0, 'B', 'Do B', '2'),
				...stepFields(1, 'A edited', 'New text', '45')
			]);
	});

	it.each([
		['middle', 2, [...stepFields(0, 'A', 'Do A', '1'), ...stepFields(1, 'C', 'Do C', '3')]],
		['last', 3, [...stepFields(0, 'A', 'Do A', '1'), ...stepFields(1, 'B', 'Do B', '2')]]
	])('stops submitting a removed %s step immediately', (_name, step, expected) => {
		renderSteps('A', 'B', 'C');
		const remove = button(`Remove step ${step}`).element() as HTMLElement;

		remove.click();

		expect(submittedSteps()).toEqual(expected);
	});

	it('focuses an added step at once so focus is not stolen from the next field', () => {
		renderSteps('A');

		(button('Add step').element() as HTMLElement).click();

		expect(document.activeElement?.getAttribute('aria-label')).toBe('Step 2 heading');
	});

	it.each([
		['Move step 2 down', 'Move step 3 down'],
		['Move step 3 up', 'Move step 2 up'],
		['Move step 3 down', 'Move step 4 up'],
		['Move step 2 up', 'Move step 1 down'],
		['Remove step 2', 'Remove step 2'],
		['Remove step 4', 'Add step']
	])('keeps keyboard focus in the list after "%s"', async (pressed, focused) => {
		renderSteps('A', 'B', 'C', 'D');
		(button(pressed).element() as HTMLElement).focus();

		await userEvent.keyboard('{Enter}');

		await expect.element(button(focused), { timeout: 1000 }).toHaveFocus();
	});
});
