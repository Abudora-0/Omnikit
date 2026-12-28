import createRnnoise from "@jitsi/rnnoise-wasm/dist/rnnoise-sync.js";

/** RNNoise only works on 48 kHz audio, in frames of 10 ms. */
export const DENOISE_RATE = 48000;
const FRAME = 480;
// The output runs this many frames behind the input.
const DELAY = 2;

export function denoise(samples: Float32Array, strength: number, onProgress: (done: number) => void): Float32Array {
  const rnnoise = createRnnoise();
  const state = rnnoise._rnnoise_create(0);
  const buffer = rnnoise._malloc(FRAME * 4);
  const out = new Float32Array(samples.length);

  const frames = Math.ceil(samples.length / FRAME) + DELAY;
  for (let frame = 0; frame < frames; frame++) {
    // RNNoise expects 16-bit sample values.
    const heap = rnnoise.HEAPF32.subarray(buffer / 4, buffer / 4 + FRAME);
    for (let i = 0; i < FRAME; i++) heap[i] = (samples[frame * FRAME + i] ?? 0) * 32768;
    rnnoise._rnnoise_process_frame(state, buffer, buffer);

    const cleaned = rnnoise.HEAPF32.subarray(buffer / 4, buffer / 4 + FRAME);
    const start = (frame - DELAY) * FRAME;
    for (let i = 0; i < FRAME; i++) {
      const at = start + i;
      if (at < 0 || at >= samples.length) continue;
      out[at] = (cleaned[i] / 32768) * strength + samples[at] * (1 - strength);
    }
    if (frame % 500 === 0) onProgress(frame / frames);
  }

  rnnoise._free(buffer);
  rnnoise._rnnoise_destroy(state);
  return out;
}
