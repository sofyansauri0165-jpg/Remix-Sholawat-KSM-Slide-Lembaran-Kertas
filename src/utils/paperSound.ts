let audioCtx: AudioContext | null = null;

/**
 * Plays a gentle, realistic paper-turn swish using filtered white noise.
 * Safe against browser autoplay restrictions and missing AudioContext.
 */
export function playPaperTurnSound(): void {
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextCtor) return;

    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }

    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const duration = 0.19;
    const sampleRate = audioCtx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      // Shaped noise envelope that swells slightly in the middle like sliding paper
      const t = i / bufferSize;
      const env = Math.sin(Math.PI * t) * (1 - t * 0.35);
      data[i] = (Math.random() * 2 - 1) * env * 0.28;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;

    const bandpass = audioCtx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1400, audioCtx.currentTime);
    bandpass.frequency.exponentialRampToValueAtTime(2600, audioCtx.currentTime + duration);
    bandpass.Q.value = 0.9;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.22, audioCtx.currentTime + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    source.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(audioCtx.destination);

    source.start();
  } catch {
    // Ignore audio errors silently
  }
}
