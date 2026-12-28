import { denoise } from "./denoise";
import { compress, encodeWav, highPass, normalize } from "./dsp";
import { encodeMp3 } from "./mp3";

export type Effect = { type: "none" } | { type: "denoise"; strength: number } | { type: "voice" };

export type AudioJob = {
  channels: Float32Array[];
  sampleRate: number;
  effect: Effect;
  format: "mp3" | "wav";
  kbps: number;
};

export type AudioReply = { progress: string } | { blob: Blob } | { error: string };

const reply = (message: AudioReply) => self.postMessage(message);
const percent = (label: string) => (done: number) => reply({ progress: `${label} ${Math.round(done * 100)}%` });

function run({ channels, sampleRate, effect, format, kbps }: AudioJob): Blob {
  let out = channels;
  if (effect.type === "denoise") {
    out = out.map((samples, i) =>
      denoise(samples, effect.strength, percent(out.length > 1 ? `Removing noise, channel ${i + 1}:` : "Removing noise:")),
    );
  }
  if (effect.type === "voice") {
    reply({ progress: "Cleaning up the voice" });
    out = out.map((samples) => highPass(samples, sampleRate, 80));
    compress(out, sampleRate);
    normalize(out, sampleRate);
  }
  if (format === "wav") return encodeWav(out, sampleRate);
  return encodeMp3(out, sampleRate, kbps, percent("Saving MP3:"));
}

self.onmessage = (event: MessageEvent<AudioJob>) => {
  try {
    reply({ blob: run(event.data) });
  } catch (err) {
    reply({ error: err instanceof Error ? err.message : "Could not process this audio" });
  }
};
