let audio: AudioContext | undefined;

/** Must run inside a user gesture, or browsers keep the audio context muted. */
export function unlockChime() {
	audio ??= new AudioContext();
	void audio.resume();
}

export function chime() {
	navigator.vibrate?.([300, 150, 300, 150, 300]);
	if (!audio) return;

	const start = audio.currentTime;

	for (let beep = 0; beep < 3; beep++) {
		const at = start + beep * 0.35;
		const oscillator = audio.createOscillator();
		const gain = audio.createGain();

		oscillator.frequency.value = 880;
		gain.gain.setValueAtTime(0.0001, at);
		gain.gain.exponentialRampToValueAtTime(0.4, at + 0.02);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);

		oscillator.connect(gain).connect(audio.destination);
		oscillator.start(at);
		oscillator.stop(at + 0.3);
	}
}

/** Keeps the screen on while it is visible; returns the cleanup. */
export function keepScreenAwake(): () => void {
	if (!('wakeLock' in navigator)) return () => {};

	let sentinel: WakeLockSentinel | undefined;
	let stopped = false;

	const request = async () => {
		if (stopped || document.visibilityState !== 'visible') return;

		try {
			const lock = await navigator.wakeLock.request('screen');
			if (stopped) await lock.release();
			else sentinel = lock;
		} catch {
			// Denied by the browser, e.g. in battery saver mode
		}
	};

	const onVisibilityChange = () => void request();
	document.addEventListener('visibilitychange', onVisibilityChange);
	void request();

	return () => {
		stopped = true;
		document.removeEventListener('visibilitychange', onVisibilityChange);
		void sentinel?.release();
	};
}
