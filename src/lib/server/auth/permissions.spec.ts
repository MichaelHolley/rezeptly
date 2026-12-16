import { beforeEach, describe, expect, it, vi } from 'vitest';

const event = vi.hoisted(() => ({ locals: { roles: undefined as string[] | undefined } }));

vi.mock('$app/server', () => {
	const handlerOf = (...args: unknown[]) => args.at(-1);
	return {
		form: handlerOf,
		command: handlerOf,
		query: handlerOf,
		getRequestEvent: () => event
	};
});

const { adminCommand, adminForm } = await import('./permissions');

type Handler = (...args: unknown[]) => Promise<unknown>;

describe.each([
	['adminForm', adminForm],
	['adminCommand', adminCommand]
])('%s', (_, factory) => {
	const handler = vi.fn(async (input: unknown) => ({ received: input }));
	const wrapped = (factory as unknown as (...args: unknown[]) => Handler)('schema', handler);

	beforeEach(() => handler.mockClear());

	it.each([[undefined], [[]], [['guest']]])(
		'rejects roles %j before running the handler',
		async (roles) => {
			event.locals.roles = roles;

			const call = async () => wrapped('input');

			await expect(call()).rejects.toMatchObject({ status: 403 });
			expect(handler).not.toHaveBeenCalled();
		}
	);

	it('runs the handler for admins and returns its result', async () => {
		event.locals.roles = ['admin'];

		await expect(wrapped('input')).resolves.toEqual({ received: 'input' });
	});
});
