import { page } from '$app/state';

const roles = (): string[] => page.data.roles ?? [];

export const PermissionsStore = {
	get canEdit() {
		return roles().includes('admin');
	},
	get isLoggedIn() {
		return roles().length > 0;
	}
};
