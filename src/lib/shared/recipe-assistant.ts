import { COURSES } from '#lib/shared/course.js';
import { DURATION_BUCKETS, durationMinutesSchema } from '#lib/shared/duration.js';
import type { UIMessage } from 'ai';
import { z } from 'zod';

const nullableTextSchema = z.string().trim().min(1).nullable();

export const assistantDetailsStateSchema = z.object({
	name: z.string().trim().min(1).describe('The name of the recipe'),
	description: nullableTextSchema.describe(
		'A short summary of the dish, or null only when the writer asked to clear it'
	),
	course: z
		.enum(COURSES)
		.nullable()
		.describe('The position of the dish in a meal, or null only when the writer asked to clear it'),
	durationMinutes: durationMinutesSchema
		.nullable()
		.describe(
			`Total time needed, as one of these exact values in minutes: ${DURATION_BUCKETS.join(', ')}. Pick the nearest one, or null only when the writer asked to clear it.`
		),
	portions: z
		.int()
		.min(1)
		.max(99)
		.nullable()
		.describe('Number of portions, or null only when the writer asked to clear it')
});

const assistantDetailChangeSchema = z.discriminatedUnion('field', [
	z.object({
		field: z.literal('name').describe('Selects the recipe name'),
		value: assistantDetailsStateSchema.shape.name
	}),
	z.object({
		field: z.literal('description').describe('Selects the recipe description'),
		value: assistantDetailsStateSchema.shape.description
	}),
	z.object({
		field: z.literal('course').describe('Selects the recipe course'),
		value: assistantDetailsStateSchema.shape.course
	}),
	z.object({
		field: z.literal('durationMinutes').describe('Selects the recipe duration'),
		value: assistantDetailsStateSchema.shape.durationMinutes
	}),
	z.object({
		field: z.literal('portions').describe('Selects the number of portions'),
		value: assistantDetailsStateSchema.shape.portions
	})
]);

export const assistantDetailsProposalSchema = z.object({
	changes: z
		.array(assistantDetailChangeSchema)
		.min(1)
		.max(5)
		.refine(
			(changes) => new Set(changes.map(({ field }) => field)).size === changes.length,
			'Each detail may only be changed once'
		)
		.describe(
			'One entry per detail the writer explicitly asked to change. A request to change one detail must produce exactly one entry. Never copy current values or add null placeholders. Use null only when the writer explicitly asked to clear that detail.'
		)
});

const assistantIngredientGroupSchema = z.object({
	heading: nullableTextSchema.describe(
		'The ingredient section heading, or null for the ungrouped block'
	),
	items: z
		.array(z.string().trim().min(1))
		.describe('Every ingredient in this group, in its desired order')
});

const assistantIngredientGroupsSchema = z
	.array(assistantIngredientGroupSchema)
	.min(1)
	.refine(
		(groups) => groups.slice(1).every(({ heading }) => heading),
		'Only the first group may be ungrouped; every later group must have a heading'
	);

export const assistantIngredientProposalSchema = z.object({
	expected: assistantIngredientGroupsSchema.describe(
		'An exact copy of all current ingredient groups, including the ungrouped group, order and empty named sections'
	),
	replacement: assistantIngredientGroupsSchema.describe(
		'The complete desired ingredient groups, including every unchanged group and ingredient. The ungrouped group (null heading) may be omitted or left empty when no ingredient should stay ungrouped. Removing a section keeps its ingredients: append them in order to the end of the ungrouped group. Only drop ingredients the writer explicitly asked to delete.'
	)
});

export const assistantInstructionSchema = z.object({
	heading: nullableTextSchema.describe('The heading of this step, or null when it has none'),
	instructions: z.string().trim().min(1).describe('The text of this step'),
	timerMinutes: z
		.int()
		.min(1)
		.max(1440)
		.nullable()
		.describe(
			"Minutes for this step's cooking timer, or null when it has none. Keep the current value unless the writer asks to add, change or remove a timer."
		)
});

export const assistantInstructionProposalSchema = z.object({
	expected: z
		.array(assistantInstructionSchema)
		.describe('An exact copy of the complete current instruction list, in its current order'),
	replacement: z
		.array(assistantInstructionSchema)
		.describe('The complete desired instruction list, including every unchanged step')
});

export type AssistantDetailsState = z.infer<typeof assistantDetailsStateSchema>;
export type AssistantDetailChange = z.infer<typeof assistantDetailChangeSchema>;
export type AssistantDetailsProposal = z.infer<typeof assistantDetailsProposalSchema>;
export type AssistantIngredientProposal = z.infer<typeof assistantIngredientProposalSchema>;
export type AssistantInstruction = z.infer<typeof assistantInstructionSchema>;
export type AssistantInstructionProposal = z.infer<typeof assistantInstructionProposalSchema>;

export type AssistantToolResult =
	| { status: 'applied'; recipe: { id: number; slug: string } }
	| { status: 'stale' | 'unavailable' | 'failed'; message: string };

export type RecipeAssistantTools = {
	updateDetails: { input: AssistantDetailsProposal; output: AssistantToolResult };
	replaceIngredients: { input: AssistantIngredientProposal; output: AssistantToolResult };
	replaceInstructions: { input: AssistantInstructionProposal; output: AssistantToolResult };
};

export type RecipeAssistantMessage = UIMessage<
	unknown,
	Record<string, unknown>,
	RecipeAssistantTools
>;

export function listProposalIsStale<T>(current: T[], expected: T[]): boolean {
	return JSON.stringify(current) !== JSON.stringify(expected);
}
