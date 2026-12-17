import type { TagCategory, TagInput } from '../../types';

export function buildTagInputs(input: Partial<Record<TagCategory, string[]>>): TagInput[] {
	return (Object.entries(input) as [TagCategory, string[]][]).flatMap(([category, names]) =>
		(names ?? []).map((name) => ({ name, category }))
	);
}
