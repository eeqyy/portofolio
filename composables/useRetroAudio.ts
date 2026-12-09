import { useState } from "#imports";

let audioCtx: AudioContext | null = null;

function ensureAudioContext(enabled: boolean): AudioContext | null {
  if (!import.meta.client || !enabled) return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Pure Web Audio API retro synthesizer (zero external audio files).
 */
export function useRetroAudio() {
  const sfxEnabled = useState<boolean>("retro-audio-sfx", () => false);

  function toggleSfx() {
    sfxEnabled.value = !sfxEnabled.value;
    if (sfxEnabled.value) {
      playChime();
    }
  }

  function playClick(pitch = 520) {
    const ctx = ensureAudioContext(sfxEnabled.value);
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, now + 0.055);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  function playChime() {
    const ctx = ensureAudioContext(sfxEnabled.value);
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  function playSkyShift(toNight: boolean) {
    const ctx = ensureAudioContext(sfxEnabled.value);
    if (!ctx) return;

    const notes = toNight ? [587.33, 440, 349.23] : [392, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.045, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.19);
    });
  }

  return {
    sfxEnabled,
    toggleSfx,
    playClick,
    playChime,
    playSkyShift,
  };
}
