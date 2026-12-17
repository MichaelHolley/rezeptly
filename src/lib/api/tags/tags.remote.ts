import { query } from '$app/server';
import { adminForm, adminQuery } from '#lib/server/auth/permissions.js';
import * as tagService from '#lib/server/services/tag.service.js';
import { getRecipesMetadata } from '../recipes/recipes.remote';
import { createTagSchema } from './create-tag.schema';
import { deleteTagSchema } from './delete-tag.schema';
import { updateTagSchema } from './update-tag.schema';

export const getAvailableTags = query(async () => {
	return await tagService.getAllTags();
});

export const getManagedTags = adminQuery(async () => {
	return await tagService.getAllTagsWithUsage();
});

const refreshTagConsumers = async () => {
	await getManagedTags().refresh();
	await getAvailableTags().refresh();
	await getRecipesMetadata().refresh();
};

export const createTag = adminForm(createTagSchema, async ({ name, category }) => {
	await tagService.createTag({ name, category });
	await refreshTagConsumers();
});

export const updateTag = adminForm(updateTagSchema, async ({ tagId, name, category }) => {
	await tagService.updateTag(tagId, { name, category });
	await refreshTagConsumers();
});

export const deleteTag = adminForm(deleteTagSchema, async ({ tagId, targetTagId }) => {
	await tagService.deleteTag(tagId, targetTagId);
	await refreshTagConsumers();
});
