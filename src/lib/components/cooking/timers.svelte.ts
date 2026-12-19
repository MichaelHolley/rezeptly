export type CookingTimer = {
	key: string;
	label: string;
	stepIndex: number;
	endsAt: number;
	finished: boolean;
};

const TICK_MS = 250;

export class CookingTimers {
	list = $state<CookingTimer[]>([]);
	now = $state(Date.now());

	#interval: ReturnType<typeof setInterval> | undefined;
	#onFinish: (timer: CookingTimer) => void;
	#onChange: (timers: CookingTimer[]) => void;

	constructor(
		onFinish: (timer: CookingTimer) => void = () => {},
		onChange: (timers: CookingTimer[]) => void = () => {}
	) {
		this.#onFinish = onFinish;
		this.#onChange = onChange;
	}

	get(key: string): CookingTimer | undefined {
		return this.list.find((timer) => timer.key === key);
	}

	remaining(timer: CookingTimer): number {
		return Math.max(0, Math.ceil((timer.endsAt - this.now) / 1000));
	}

	start(timer: Omit<CookingTimer, 'endsAt' | 'finished'> & { seconds: number }) {
		if (this.get(timer.key)) return;

		this.now = Date.now();
		const { seconds, ...rest } = timer;
		this.list.push({ ...rest, endsAt: this.now + seconds * 1000, finished: false });

		this.#interval ??= setInterval(() => this.#tick(), TICK_MS);
		this.#onChange(this.list);
	}

	restore(timers: CookingTimer[]) {
		this.now = Date.now();
		this.list = timers;

		if (timers.length > 0) this.#interval ??= setInterval(() => this.#tick(), TICK_MS);
		this.#onChange(this.list);
	}

	dismiss(key: string) {
		this.list = this.list.filter((timer) => timer.key !== key);
		if (this.list.length === 0) this.destroy();

		this.#onChange(this.list);
	}

	clear() {
		this.list = [];
		this.destroy();
		this.#onChange(this.list);
	}

	destroy() {
		clearInterval(this.#interval);
		this.#interval = undefined;
	}

	#tick() {
		this.now = Date.now();

		for (const timer of this.list) {
			if (timer.finished || timer.endsAt > this.now) continue;

			timer.finished = true;
			this.#onFinish(timer);
			this.#onChange(this.list);
		}
	}
}
