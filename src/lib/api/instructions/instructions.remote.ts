import { adminForm } from '#lib/server/auth/permissions.js';
import * as instructionService from '#lib/server/services/instruction.service.js';
import { refreshRecipe } from '../recipes/refresh-recipe';
import { updateInstructionsSchema } from './update-instructions.schema';

export const updateInstructions = adminForm(
	updateInstructionsSchema,
	async ({ recipeId, instructions }) => {
		await instructionService.upsertInstructionsForRecipe(
			recipeId,
			instructions.map((item, i) => ({
				...item,
				timerMinutes: item.timerMinutes ?? null,
				stepOrder: i + 1,
				recipeId
			}))
		);
		await refreshRecipe(recipeId);
	}
);
