/** Plain sample processing. Channels are Float32Arrays in the range -1 to 1. */

const fromDb = (db: number) => 10 ** (db / 20);

export function toInt16(samples: Float32Array): Int16Array {
  const out = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    out[i] = Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767);
  }
  return out;
}

export function encodeWav(channels: Float32Array[], sampleRate: number): Blob {
  const count = channels.length;
  const data = new Int16Array(channels[0].length * count);
  channels.forEach((samples, channel) => {
    const pcm = toInt16(samples);
    for (let i = 0; i < pcm.length; i++) data[i * count + channel] = pcm[i];
  });

  const header = new DataView(new ArrayBuffer(44));
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) header.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  header.setUint32(4, 36 + data.byteLength, true);
  text(8, "WAVE");
  text(12, "fmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, count, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * count * 2, true);
  header.setUint16(32, count * 2, true);
  header.setUint16(34, 16, true);
  text(36, "data");
  header.setUint32(40, data.byteLength, true);

  return new Blob([header.buffer as ArrayBuffer, data.buffer as ArrayBuffer], { type: "audio/wav" });
}

/** Removes rumble below the cutoff (second order Butterworth). */
export function highPass(samples: Float32Array, sampleRate: number, cutoff: number): Float32Array {
  const w = (2 * Math.PI * cutoff) / sampleRate;
  const alpha = Math.sin(w) / Math.SQRT2;
  const cos = Math.cos(w);
  const a0 = 1 + alpha;
  const b0 = (1 + cos) / 2 / a0;
  const b1 = -(1 + cos) / a0;
  const a1 = (-2 * cos) / a0;
  const a2 = (1 - alpha) / a0;

  const out = new Float32Array(samples.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    out[i] = y;
  }
  return out;
}

/** Turns down the loud parts. All channels share one gain so stereo does not shift. */
export function compress(channels: Float32Array[], sampleRate: number, thresholdDb = -24, ratio = 3) {
  const threshold = fromDb(thresholdDb);
  const attack = Math.exp(-1 / (sampleRate * 0.005));
  const release = Math.exp(-1 / (sampleRate * 0.12));
  let envelope = 0;
  for (let i = 0; i < channels[0].length; i++) {
    let peak = 0;
    for (const samples of channels) peak = Math.max(peak, Math.abs(samples[i]));
    const speed = peak > envelope ? attack : release;
    envelope = speed * envelope + (1 - speed) * peak;
    if (envelope <= threshold) continue;
    const gain = (envelope / threshold) ** (1 / ratio - 1);
    for (const samples of channels) samples[i] *= gain;
  }
}

/** Average level of the parts that are not silence, or 0 if everything is. */
function speechLevel(channels: Float32Array[], sampleRate: number) {
  const block = Math.round(sampleRate * 0.05);
  const gate = fromDb(-50) ** 2;
  let total = 0;
  let blocks = 0;
  for (const samples of channels) {
    for (let start = 0; start < samples.length; start += block) {
      const end = Math.min(start + block, samples.length);
      let power = 0;
      for (let i = start; i < end; i++) power += samples[i] * samples[i];
      power /= end - start;
      if (power > gate) {
        total += power;
        blocks++;
      }
    }
  }
  return blocks ? Math.sqrt(total / blocks) : 0;
}

/** Brings the audio to a target level, rounding off peaks so nothing clips. */
export function normalize(channels: Float32Array[], sampleRate: number, targetDb = -16) {
  const level = speechLevel(channels, sampleRate);
  if (!level) return;
  const gain = Math.min(fromDb(targetDb) / level, fromDb(30));
  const knee = 0.7;
  const room = fromDb(-1) - knee;
  for (const samples of channels) {
    for (let i = 0; i < samples.length; i++) {
      const value = samples[i] * gain;
      const size = Math.abs(value);
      samples[i] = size <= knee ? value : Math.sign(value) * (knee + room * Math.tanh((size - knee) / room));
    }
  }
}
