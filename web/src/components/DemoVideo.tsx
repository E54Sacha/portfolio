"use client";

// A project's demo clip, in place of a GIF (a video is several times smaller). Nothing downloads until the
// card scrolls into view, it plays only while visible, and visitors who ask for less motion get a still
// picture with a play button instead.
import { useEffect, useRef } from "react";

type Props = { src: string; poster: string; width: number; height: number; alt: string };

export function DemoVideo({ src, poster, width, height, alt }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.controls = true;
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      // With preload="none" the browser only fetches the file when it starts playing.
      src={src}
      poster={poster}
      width={width}
      height={height}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="none"
      className="mx-auto mt-5 block h-auto max-h-[360px] w-auto max-w-full rounded-2xl bg-ink/10"
    />
  );
}
