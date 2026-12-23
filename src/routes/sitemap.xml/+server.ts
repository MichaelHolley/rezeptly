import * as recipeService from '#lib/server/services/recipe.service.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const recipes = await recipeService.getRecipesMetadata();

	const urls = ['', ...recipes.map(({ slug }) => slug)]
		.map((path) => `\t<url><loc>${url.origin}/${path}</loc></url>`)
		.join('\n');

	const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

	return new Response(sitemap, { headers: { 'Content-Type': 'application/xml' } });
};
