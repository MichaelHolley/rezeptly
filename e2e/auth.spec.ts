import { expect, test } from '@playwright/test';
import { createRecipe, uniqueName } from './helpers';

test.use({ storageState: { cookies: [], origins: [] } });

const login = async (page: import('@playwright/test').Page, path = '/auth') => {
	const password = process.env.AUTH_PASSWORD;
	if (!password) throw new Error('AUTH_PASSWORD is not set');

	await page.goto(path);
	await page.getByPlaceholder('Password').fill(password);
	await page.getByRole('button', { name: 'Login' }).click();
};

test('redirects unauthenticated visitors from protected routes to login', async ({ page }) => {
	await page.goto('/create');

	await expect(page).toHaveURL('/auth?returnTo=%2Fcreate');
	await expect(page.getByPlaceholder('Password')).toBeVisible();
});

test('rejects a wrong password and stays unauthenticated', async ({ page }) => {
	await page.goto('/auth');
	await page.getByPlaceholder('Password').fill('definitely-wrong');
	await page.getByRole('button', { name: 'Login' }).click();

	await expect(page.getByText('Invalid password')).toBeVisible();
	await expect(page).toHaveURL('/auth');

	await page.goto('/create');
	await expect(page).toHaveURL('/auth?returnTo=%2Fcreate');
});

test('logs in and returns to the requested route', async ({ page }) => {
	await login(page, '/create');

	await expect(page).toHaveURL('/create');
	await expect(page.getByPlaceholder('Password')).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
});

test('keeps write permissions after a full page reload', async ({ page }) => {
	await login(page);
	await expect(page).toHaveURL('/');

	const slug = await createRecipe(page, uniqueName('E2E Auth Reload'), { published: true });

	const response = await page.goto(`/${slug}`);
	expect(await response!.text()).toContain('Edit Recipe Details');

	await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Drafts' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Unpublish' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Edit Recipe Details' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Delete Recipe' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Edit instructions' })).toBeVisible();
});

test('logs out and loses access to protected routes', async ({ page }) => {
	await login(page);
	await expect(page).toHaveURL('/');
	const name = uniqueName('E2E Logout Draft');
	await createRecipe(page, name);
	await page.getByRole('link', { name: 'Drafts' }).click();
	await expect(page).toHaveTitle('rezeptly | Drafts');
	await page.getByRole('link', { name }).click();
	await expect(page.getByRole('heading', { name })).toBeVisible();

	await page.getByRole('button', { name: 'Logout' }).click();

	await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
	await page.waitForLoadState('networkidle');
	await expect(page).toHaveURL('/');
	await expect(page.getByRole('button', { name: 'Logout' })).toHaveCount(0);

	await page.goto('/create');
	await expect(page).toHaveURL('/auth?returnTo=%2Fcreate');
});

test('stays logged in with unsaved instructions when leaving is cancelled on logout', async ({
	page
}) => {
	await login(page);
	await expect(page).toHaveURL('/');
	const slug = await createRecipe(page, uniqueName('E2E Logout Unsaved'));
	await page.getByTitle('Edit instructions').click();
	await page.getByRole('button', { name: 'Add the first step' }).click();
	const step = page.getByPlaceholder('Describe what to do in this step.');
	await step.fill('Unsaved text');

	const dialog = page.waitForEvent('dialog');
	const logoutClick = page.getByRole('button', { name: 'Logout' }).click();
	await (await dialog).dismiss();
	await logoutClick;
	await page.waitForLoadState('networkidle');

	await expect(page).toHaveURL(`/${slug}`);
	await expect(step).toHaveValue('Unsaved text');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByText('Unsaved text')).toBeVisible();
	await expect(step).toHaveCount(0);
});
