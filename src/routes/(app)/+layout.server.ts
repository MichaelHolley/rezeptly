import { aiEnabled, imageGenerationEnabled } from '#lib/server/services/ai.service.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	return {
		roles: locals.roles,
		features: {
			imageImport: aiEnabled(),
			imageGeneration: imageGenerationEnabled(),
			tagSuggestions: aiEnabled(),
			recipeAssistant: aiEnabled()
		}
	};
};
