import { page } from '$app/state';
import { describe, expect, it, vi } from 'vitest';
import { PermissionsStore } from './roles.svelte';

vi.mock('$app/state', () => ({ page: { data: {} } }));

describe('PermissionsStore', () => {
	it.each([
		[undefined, false, false],
		[[], false, false],
		[['user'], true, false],
		[['user', 'admin'], true, true]
	])('roles %j → isLoggedIn %s, canEdit %s', (roles, isLoggedIn, canEdit) => {
		page.data.roles = roles;

		expect(PermissionsStore.isLoggedIn).toBe(isLoggedIn);
		expect(PermissionsStore.canEdit).toBe(canEdit);
	});
});
