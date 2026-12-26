import { CRON_SECRET, BLOB_READ_WRITE_TOKEN, BLOG_STORAGE_DIR } from '$app/env/private';
import { deleteImage } from '#lib/server/services/image.service.js';
import { getRecipesMetadata } from '#lib/server/services/recipe.service.js';
import { list } from '@vercel/blob';
import type { RequestHandler } from './$types';

const ORPHAN_GRACE_PERIOD_MS = 24 * 60 * 60 * 1000;

export const GET: RequestHandler = async ({ request }) => {
	const authHeader = request.headers.get('authorization');
	if (authHeader !== `Bearer ${CRON_SECRET}`) {
		console.error('Unauthorized cron request');
		return new Response('Unauthorized', { status: 401 });
	}

	const blobs = [];
	let cursor: string | undefined;
	do {
		const page = await list({
			token: BLOB_READ_WRITE_TOKEN,
			prefix: `${BLOG_STORAGE_DIR.replace(/\/+$/, '')}/`,
			cursor
		});
		blobs.push(...page.blobs);
		cursor = page.hasMore ? page.cursor : undefined;
	} while (cursor);

	// Drafts must be included, otherwise their images count as orphaned and get deleted
	const allRecipes = await getRecipesMetadata(undefined, undefined, { includeDrafts: true });
	const dbImageUrls = new Set(allRecipes.map((recipe) => recipe.imageUrl));

	const orphanCutoff = Date.now() - ORPHAN_GRACE_PERIOD_MS;
	const orphans = blobs.filter(
		(blob) => blob.uploadedAt.getTime() <= orphanCutoff && !dbImageUrls.has(blob.url)
	);

	console.log(`Found ${orphans.length} orphaned images to clean up`);

	for (const { url } of orphans) {
		try {
			await deleteImage(url);
		} catch (error) {
			console.error(`Failed to delete ${url}:`, error);
		}
	}

	return new Response('OK');
};
