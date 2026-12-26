const TAG_CATEGORY_LABELS = {
	type: 'Type',
	cuisine: 'Cuisine',
	nutrition: 'Nutrition',
	diet: 'Diet'
};

export type TagCategory = keyof typeof TAG_CATEGORY_LABELS;

export const TAG_CATEGORIES = Object.keys(TAG_CATEGORY_LABELS) as [TagCategory, ...TagCategory[]];

export const TAG_CATEGORY_CONFIG = TAG_CATEGORIES.map((key) => ({
	key,
	label: TAG_CATEGORY_LABELS[key]
}));

export const TAG_CATEGORY_SELECT_OPTIONS = TAG_CATEGORY_CONFIG.map(({ key, label }) => ({
	value: key,
	label
}));

export const getTagCategoryLabel = (category: TagCategory): string => TAG_CATEGORY_LABELS[category];
