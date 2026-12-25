<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import PlusIcon from '@lucide/svelte/icons/plus';

	const MIN = 1;
	const MAX = 99;

	const {
		value,
		onchange,
		label,
		placeholder
	}: {
		value: number | null;
		onchange: (value: number | null) => void;
		label: string;
		placeholder: string;
	} = $props();

	function clamp(n: number) {
		return Math.min(MAX, Math.max(MIN, n));
	}

	function handleInput(e: Event) {
		const target = e.currentTarget as HTMLInputElement;
		const raw = target.value;
		if (raw === '') {
			onchange(null);
			return;
		}
		const parsed = Number(raw);
		if (!Number.isFinite(parsed)) return;
		onchange(clamp(Math.trunc(parsed)));
	}
</script>

<div class="inline-flex items-center gap-2">
	<span class="text-sm">{label}</span>
	<div class="inline-flex items-center gap-1">
		<Button
			variant="outline"
			size="icon"
			onclick={() => onchange(clamp((value ?? 0) - 1))}
			disabled={value == null || value <= MIN}
			aria-label="Decrease"
		>
			<MinusIcon />
		</Button>
		<Input
			type="text"
			inputmode="numeric"
			pattern="[0-9]*"
			{placeholder}
			value={value ?? ''}
			oninput={handleInput}
			class="w-16 text-center"
		/>
		<Button
			variant="outline"
			size="icon"
			onclick={() => onchange(clamp((value ?? 0) + 1))}
			disabled={value != null && value >= MAX}
			aria-label="Increase"
		>
			<PlusIcon />
		</Button>
	</div>
</div>
