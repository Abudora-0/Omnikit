"use client";

import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const clock = (seconds: number) => {
  const total = Math.floor(seconds || 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/** Themed replacement for the browser's audio controls. */
export function AudioPlayer({ src, label }: { src: string; label: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (!element.paused) return element.pause();
    // Only one player at a time, so before and after can be compared.
    document.querySelectorAll("audio").forEach((other) => other.pause());
    void element.play();
  };

  return (
    <div className="space-y-1.5">
      <p className="font-mono-accent text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
      <div className="flex items-center gap-3 rounded-md border border-border bg-secondary/30 px-3 py-2.5">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? `Pause ${label}` : `Play ${label}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step="any"
          value={time}
          onChange={(e) => {
            const next = Number(e.target.value);
            setTime(next);
            if (audio.current) audio.current.currentTime = next;
          }}
          aria-label={`Seek ${label}`}
          className="seek min-w-0 flex-1 cursor-pointer"
          style={{ "--played": `${duration ? (time / duration) * 100 : 0}%` } as React.CSSProperties}
        />
        <span className="font-mono-accent shrink-0 text-[10px] tabular-nums text-muted-foreground">
          {clock(time)} / {clock(duration)}
        </span>
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>
    </div>
  );
}
