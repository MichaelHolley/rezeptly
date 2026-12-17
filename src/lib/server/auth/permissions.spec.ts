import { beforeEach, describe, expect, it, vi } from 'vitest';

const event = vi.hoisted(() => ({ locals: { roles: undefined as string[] | undefined } }));

type Handler = (...args: unknown[]) => unknown;
type Registration = { factoryArgs: unknown[]; handler: Handler };

vi.mock('$app/server', () => {
	const register = (...args: unknown[]): Registration => ({
		factoryArgs: args.slice(0, -1),
		handler: args.at(-1) as Handler
	});

	return {
		form: register,
		command: register,
		query: register,
		getRequestEvent: () => event
	};
});

const { adminCommand, adminForm, adminQuery } = await import('./permissions');

const nonAdminRoles: [string[] | undefined][] = [[undefined], [[]], [['guest']]];

describe.each([
	['adminForm', adminForm],
	['adminCommand', adminCommand]
])('%s', (_, factory) => {
	const handler = vi.fn(async (input: unknown) => ({ received: input }));
	const registration = (factory as unknown as (...args: unknown[]) => Registration)(
		'schema',
		handler
	);

	beforeEach(() => handler.mockClear());

	it('passes the schema on to the factory', () => {
		expect(registration.factoryArgs).toEqual(['schema']);
	});

	it.each(nonAdminRoles)('rejects roles %j before running the handler', async (roles) => {
		event.locals.roles = roles;

		const call = async () => registration.handler('input');

		await expect(call()).rejects.toMatchObject({ status: 403 });
		expect(handler).not.toHaveBeenCalled();
	});

	it('runs the handler for admins and returns its result', async () => {
		event.locals.roles = ['admin'];

		await expect(registration.handler('input')).resolves.toEqual({ received: 'input' });
	});
});

describe('adminQuery', () => {
	const handler = vi.fn(() => 'admin data');
	const registration = adminQuery(handler) as unknown as Registration;

	beforeEach(() => handler.mockClear());

	it.each(nonAdminRoles)('redirects roles %j to /auth', (roles) => {
		event.locals.roles = roles;

		expect(() => registration.handler()).toThrow(
			expect.objectContaining({ status: 307, location: '/auth' })
		);
		expect(handler).not.toHaveBeenCalled();
	});

	it('runs the handler for admins and returns its result', () => {
		event.locals.roles = ['admin'];

		expect(registration.handler()).toBe('admin data');
	});
});
