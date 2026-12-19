export function clampStep(index: number, stepCount: number): number {
	if (Number.isNaN(index)) return 0;

	return Math.min(Math.max(Math.trunc(index), 0), Math.max(stepCount - 1, 0));
}

/** Turns the 1-based `?step=` value into a valid step index; anything unparseable falls back to the first step. */
export function parseStepParam(value: string | null, stepCount: number): number {
	return clampStep(Number(value ?? 1) - 1, stepCount);
}

export function stepLabel(heading: string | null | undefined, index: number): string {
	return heading?.trim() || `Step ${index + 1}`;
}
