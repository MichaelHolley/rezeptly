import { TARGET_IMAGE_WIDTH, BLOB_READ_WRITE_TOKEN, BLOG_STORAGE_DIR } from '$app/env/private';
import { PUBLIC_UPLOAD_ALLOWED_TYPES, PUBLIC_UPLOAD_MAX_BYTES } from '$app/env/public';
import { error } from '@sveltejs/kit';
import { del, put } from '@vercel/blob';
import sharp from 'sharp';

const UNREFERENCED_DELETE_TIMEOUT_MS = 5_000;

export const validateImageFile = (file: File): void => {
	const allowedTypes = PUBLIC_UPLOAD_ALLOWED_TYPES.split(',');

	if (!allowedTypes.includes(file.type)) {
		error(400, `Invalid file type. Allowed types are: ${allowedTypes.join(', ')}`, {
			code: 'VALIDATION_ERROR'
		});
	}

	if (file.size > PUBLIC_UPLOAD_MAX_BYTES) {
		error(
			400,
			`File is too large. Maximum allowed size is ${(PUBLIC_UPLOAD_MAX_BYTES / (1024 * 1024)).toFixed(1)} MB.`,
			{ code: 'VALIDATION_ERROR' }
		);
	}
};

/**
 * Transforms an image to WebP format and resizes it to the target width while maintaining aspect ratio.
 * Uses Sharp for high-quality image processing.
 *
 * @param file - The image file to transform
 * @returns A Buffer containing the transformed WebP image
 */
const transformImage = async (file: File): Promise<Buffer> => {
	const arrayBuffer = await file.arrayBuffer();
	const buffer = Buffer.from(arrayBuffer);

	return sharp(buffer)
		.resize(TARGET_IMAGE_WIDTH, null, {
			fit: 'inside',
			withoutEnlargement: true
		})
		.webp({ quality: 80 })
		.toBuffer();
};

export const uploadImage = async (file: File): Promise<string> => {
	validateImageFile(file);

	const transformedBuffer = await transformImage(file);
	const fileName = file.name.replace(/\.[^/.]+$/, '.webp');

	const blob = await put(`${BLOG_STORAGE_DIR}/${fileName}`, transformedBuffer, {
		access: 'public',
		token: BLOB_READ_WRITE_TOKEN,
		contentType: 'image/webp',
		addRandomSuffix: true
	});

	return blob.url;
};

export const deleteImage = async (url: string, abortSignal?: AbortSignal): Promise<void> => {
	if (!url) return;

	await del(url, { token: BLOB_READ_WRITE_TOKEN, abortSignal });
};

/**
 * For files no recipe points at anymore: the cleanup cron retries a failed delete, so it is only logged.
 * The deadline is needed because `del` retries for minutes and ignores its abort signal while waiting between attempts.
 */
export const deleteUnreferencedImage = async (url: string): Promise<void> => {
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;

	const deadline = new Promise<never>((_, reject) => {
		timer = setTimeout(() => {
			reject(new Error('Timed out'));
			controller.abort();
		}, UNREFERENCED_DELETE_TIMEOUT_MS);
	});

	try {
		await Promise.race([deleteImage(url, controller.signal), deadline]);
	} catch (error) {
		console.error('Deleting an unreferenced image failed', error);
	} finally {
		clearTimeout(timer);
	}
};
