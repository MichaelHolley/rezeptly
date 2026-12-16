import { adminCommand, adminForm } from '#lib/server/auth/permissions.js';
import * as ingredientService from '#lib/server/services/ingredient.service.js';
import { refreshRecipe } from '../recipes/refresh-recipe';
import { addIngredientSectionSchema } from './add-ingredient-section.schema';
import { addIngredientSchema } from './add-ingredient.schema';
import { editIngredientSchema } from './edit-ingredient.schema';
import { removeIngredientSectionSchema } from './remove-ingredient-section.schema';
import { removeIngredientSchema } from './remove-ingredient.schema';
import { renameIngredientSectionSchema } from './rename-ingredient-section.schema';
import { reorderIngredientHierarchySchema } from './reorder-ingredient-hierarchy.schema';

export const addIngredient = adminForm(
	addIngredientSchema,
	async ({ recipeId, name, sectionId }) => {
		await ingredientService.createIngredient({ name, recipeId, sectionId: sectionId ?? null });
		await refreshRecipe(recipeId);
	}
);

export const editIngredient = adminForm(
	editIngredientSchema,
	async ({ recipeId, ingrId, name }) => {
		await ingredientService.updateIngredient(recipeId, ingrId, name);
		await refreshRecipe(recipeId);
	}
);

export const removeIngredient = adminCommand(
	removeIngredientSchema,
	async ({ recipeId, ingrId }) => {
		await ingredientService.deleteIngredient(recipeId, ingrId);
		await refreshRecipe(recipeId);
	}
);

export const addIngredientSection = adminForm(
	addIngredientSectionSchema,
	async ({ recipeId, name }) => {
		await ingredientService.createIngredientSection(recipeId, name);
		await refreshRecipe(recipeId);
	}
);

export const renameIngredientSection = adminForm(
	renameIngredientSectionSchema,
	async ({ recipeId, sectionId, name }) => {
		await ingredientService.renameIngredientSection(recipeId, sectionId, name);
		await refreshRecipe(recipeId);
	}
);

export const removeIngredientSection = adminCommand(
	removeIngredientSectionSchema,
	async ({ recipeId, sectionId }) => {
		await ingredientService.deleteIngredientSection(recipeId, sectionId);
		await refreshRecipe(recipeId);
	}
);

export const reorderIngredientHierarchy = adminCommand(
	reorderIngredientHierarchySchema,
	async ({ recipeId, ...hierarchy }) => {
		await ingredientService.reorderIngredientHierarchy(recipeId, hierarchy);
		await refreshRecipe(recipeId);
	}
);
