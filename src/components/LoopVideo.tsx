"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectVideo } from "@/data/projects";

/**
 * A silent clip that plays while it's on screen, with a pause button. It waits
 * for a press instead if the visitor prefers reduced motion.
 */
export default function LoopVideo({ video, className = "" }: { video: ProjectVideo; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) element.pause();
        else if (!stopped.current) element.play().catch(() => {});
      },
      { threshold: 0.35 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const element = ref.current;
    if (!element) return;
    stopped.current = !element.paused;
    if (element.paused) element.play().catch(() => {});
    else element.pause();
  }

  return (
    <div className={`relative ${className}`}>
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        width={video.width}
        height={video.height}
        aria-label={video.label}
        muted
        loop
        playsInline
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block h-auto w-full"
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause clip" : "Play clip"}
        className="absolute bottom-3 right-3 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/70 text-white hover:bg-black"
      >
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          {playing ? <path d="M3 2h3v10H3zM8 2h3v10H8z" /> : <path d="M3.5 1.5l8 5.5-8 5.5z" />}
        </svg>
      </button>
    </div>
  );
}
