const MAX_BYTES = 100 * 1024 * 1024;
const MAX_MINUTES = 30;

/** Reads any format the browser can play into mono or stereo samples at the given rate. */
export async function decodeAudio(file: File, sampleRate: number, mono: boolean): Promise<Float32Array[]> {
  if (file.size > MAX_BYTES) throw new Error("That file is over 100 MB.");

  let audio: AudioBuffer;
  try {
    audio = await new OfflineAudioContext(1, 1, sampleRate).decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new Error("Your browser could not read this file. Try an MP3, WAV, M4A or OGG file.");
  }
  if (audio.duration > MAX_MINUTES * 60) throw new Error(`Audio longer than ${MAX_MINUTES} minutes is not supported.`);

  const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i).slice());
  if (channels.length === 1 || (channels.length === 2 && !mono)) return channels;

  const mixed = new Float32Array(audio.length);
  for (const samples of channels) {
    for (let i = 0; i < mixed.length; i++) mixed[i] += samples[i] / channels.length;
  }
  return [mixed];
}
