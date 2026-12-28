"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Play } from "lucide-react";
import { Alert, Button, Label, Select } from "@/components/ui/primitives";
import { FileDropzone } from "@/components/tools/file-dropzone";
import { AudioPlayer } from "@/components/tools/audio-player";
import type { AudioReply, Effect } from "@/lib/audio/audio.worker";
import { decodeAudio } from "@/lib/audio/decode";
import { DENOISE_RATE } from "@/lib/audio/denoise";
import { consumePendingFiles } from "@/lib/file-handoff";
import { formatBytes } from "@/lib/utils";

const ACCEPT = { "audio/*": [".mp3", ".wav", ".m4a", ".aac", ".ogg", ".opus", ".flac", ".webm"] };

type Option = { id: string; label: string; choices: [value: string, label: string][]; initial: string };

type AudioToolProps = {
  action: string;
  suffix: string;
  sampleRate: number;
  options: Option[];
  effect: (values: Record<string, string>) => Effect;
  note: string;
};

const FORMAT: Option = {
  id: "format",
  label: "Save as",
  choices: [["mp3", "MP3"], ["wav", "WAV (larger, no quality loss)"]],
  initial: "mp3",
};

const QUALITY: Option = {
  id: "kbps",
  label: "MP3 quality",
  choices: [["128", "128 kbps (small)"], ["192", "192 kbps"], ["320", "320 kbps (best)"]],
  initial: "192",
};

function runJob(job: Parameters<Worker["postMessage"]>[0], worker: Worker, onProgress: (text: string) => void) {
  return new Promise<Blob>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<AudioReply>) => {
      if ("blob" in data) resolve(data.blob);
      else if ("error" in data) reject(new Error(data.error));
      else onProgress(data.progress);
    };
    worker.onerror = () => reject(new Error("The audio processor could not start. Reload the page and try again."));
    worker.postMessage(job);
  });
}

function AudioTool({ action, suffix, sampleRate, options, effect, note }: AudioToolProps) {
  const allOptions = [...options, FORMAT, QUALITY];
  const [file, setFile] = useState<File | null>(null);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(allOptions.map((option) => [option.id, option.initial])),
  );
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [original, setOriginal] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; name: string; size: number } | null>(null);
  const worker = useRef<Worker | null>(null);
  const busy = status !== "";

  useEffect(() => {
    const [handed] = consumePendingFiles();
    if (handed) setFile(handed);
    return () => worker.current?.terminate();
  }, []);

  useEffect(() => {
    if (!file) return setOriginal(null);
    const url = URL.createObjectURL(file);
    setOriginal(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!result) return;
    return () => URL.revokeObjectURL(result.url);
  }, [result]);

  const reset = () => {
    setResult(null);
    setError(null);
  };

  const run = async () => {
    reset();
    if (!file) return setError("Please add an audio file.");
    setStatus("Reading the file");
    try {
      const channels = await decodeAudio(file, sampleRate, values.channels === "mono");
      worker.current = new Worker(new URL("../../lib/audio/audio.worker.ts", import.meta.url));
      const format = values.format as "mp3" | "wav";
      const blob = await runJob(
        { channels, sampleRate, effect: effect(values), format, kbps: Number(values.kbps) },
        worker.current,
        setStatus,
      );
      const name = `${file.name.replace(/\.[^.]+$/, "")}${suffix}.${format}`;
      setResult({ url: URL.createObjectURL(blob), name, size: blob.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process this audio");
    } finally {
      worker.current?.terminate();
      worker.current = null;
      setStatus("");
    }
  };

  return (
    <div className="space-y-5">
      <Alert>{note} Runs entirely in your browser, so your audio never leaves this device.</Alert>

      <div className="space-y-2">
        <Label>Audio file</Label>
        <FileDropzone
          files={file ? [file] : []}
          onChange={([next]) => {
            setFile(next ?? null);
            reset();
          }}
          accept={ACCEPT}
        />
        <p className="font-mono-accent text-[10px] tracking-wide text-muted-foreground/70">
          Up to 100 MB and 30 minutes
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {allOptions
          .filter((option) => option.id !== "kbps" || values.format === "mp3")
          .map((option) => (
            <div key={option.id} className="space-y-2">
              <Label htmlFor={option.id}>{option.label}</Label>
              <Select
                id={option.id}
                value={values[option.id]}
                disabled={busy}
                onChange={(e) => {
                  setValues((previous) => ({ ...previous, [option.id]: e.target.value }));
                  reset();
                }}
              >
                {option.choices.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          ))}
      </div>

      <Button type="button" onClick={run} disabled={busy} className="w-full sm:w-auto">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
        {busy ? "Working…" : action}
      </Button>

      {busy && (
        <p role="status" className="font-mono-accent text-xs uppercase tracking-widest text-muted-foreground">
          {status}
        </p>
      )}
      {error && <Alert variant="destructive">{error}</Alert>}

      {result && original && (
        <div className="space-y-4 rounded-lg border border-success/30 bg-card p-5 animate-fade-in-up">
          <p className="font-mono-accent text-xs font-semibold uppercase tracking-widest text-success">
            Ready · {formatBytes(result.size)}
          </p>
          <AudioPlayer src={original} label="Original" />
          <AudioPlayer src={result.url} label="Result" />
          <a
            href={result.url}
            download={result.name}
            className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition hover:brightness-110"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span className="break-all">Download {result.name}</span>
          </a>
        </div>
      )}
    </div>
  );
}

export function AudioConverterTool() {
  return (
    <AudioTool
      action="Convert"
      suffix=""
      sampleRate={44100}
      note="Changes the format of an audio file."
      effect={() => ({ type: "none" })}
      options={[
        {
          id: "channels",
          label: "Channels",
          choices: [["keep", "Same as original"], ["mono", "Mono (smaller)"]],
          initial: "keep",
        },
      ]}
    />
  );
}

export function NoiseRemoverTool() {
  return (
    <AudioTool
      action="Remove noise"
      suffix="-denoised"
      sampleRate={DENOISE_RATE}
      note="Made for speech: it reduces fan noise, hiss and hum behind a voice. Music will sound wrong."
      effect={(values) => ({ type: "denoise", strength: Number(values.strength) })}
      options={[
        {
          id: "strength",
          label: "Strength",
          choices: [["1", "Full"], ["0.8", "Medium"], ["0.6", "Light (most natural)"]],
          initial: "1",
        },
      ]}
    />
  );
}

export function VoiceCleanerTool() {
  return (
    <AudioTool
      action="Clean up voice"
      suffix="-cleaned"
      sampleRate={48000}
      note="Cuts low rumble, evens out the volume and makes a quiet recording louder."
      effect={() => ({ type: "voice" })}
      options={[]}
    />
  );
}
