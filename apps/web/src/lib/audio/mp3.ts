import { Mp3Encoder } from "@breezystack/lamejs";
import { toInt16 } from "./dsp";

const BLOCK = 1152;

export function encodeMp3(
  channels: Float32Array[],
  sampleRate: number,
  kbps: number,
  onProgress: (done: number) => void,
): Blob {
  const encoder = new Mp3Encoder(channels.length, sampleRate, kbps);
  const [left, right] = channels.map(toInt16);
  const parts: ArrayBuffer[] = [];
  const keep = (part: Uint8Array) => {
    if (part.length) parts.push(new Uint8Array(part).buffer);
  };

  for (let start = 0; start < left.length; start += BLOCK) {
    keep(encoder.encodeBuffer(left.subarray(start, start + BLOCK), right?.subarray(start, start + BLOCK)));
    if (start % (BLOCK * 400) === 0) onProgress(start / left.length);
  }
  keep(encoder.flush());
  return new Blob(parts, { type: "audio/mpeg" });
}
