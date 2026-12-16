import { command, form, getRequestEvent, query } from '$app/server';
import { redirect } from '@sveltejs/kit';
import { throwNewPermissionError } from '../error';

export const ADMIN_ROLE = 'admin';
export type ROLE = typeof ADMIN_ROLE;

export function getRoles() {
	const { locals } = getRequestEvent();

	if (!locals.roles) {
		return undefined;
	}

	return locals.roles;
}

export function userCanWrite(): boolean {
	const roles = getRoles();

	if (roles === undefined) {
		return false;
	}

	return roles.includes(ADMIN_ROLE);
}

export const adminQuery = <T>(fn: () => T) => {
	return query(() => {
		if (!userCanWrite()) {
			redirect(307, '/auth');
		}

		return fn();
	});
};

type RemoteFactory = (...args: never[]) => unknown;
type UntypedFn = (...args: unknown[]) => unknown;

/** Wraps the handler (always the last argument) so it runs only for admins; keeps every overload of the factory. */
function adminOnly<Factory extends RemoteFactory>(factory: Factory): Factory;
function adminOnly(factory: UntypedFn): UntypedFn {
	return (...args) => {
		const handler = args.pop() as UntypedFn;

		return factory(...args, (...handlerArgs: unknown[]) => {
			if (!userCanWrite()) {
				throwNewPermissionError();
			}

			return handler(...handlerArgs);
		});
	};
}

export const adminForm = adminOnly(form);
export const adminCommand = adminOnly(command);
