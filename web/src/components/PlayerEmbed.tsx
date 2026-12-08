"use client";

// A playable version of a project inside its card. Until it's clicked, it's only a picture: the frame (and
// the whole app inside it) loads on click, so the portfolio stays fast for visitors who don't play.
import Image from "next/image";
import { useState } from "react";

export function PlayerEmbed({ src, poster, label, title }: { src: string; poster: string; label: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <iframe
        src={src}
        title={title}
        allow="autoplay"
        // Keys go to the game straight away, without a second click inside the frame.
        onLoad={(event) => event.currentTarget.focus()}
        className="mt-5 h-[360px] w-full rounded-2xl border-0 bg-[#1b1408]"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative mt-5 block w-full overflow-hidden rounded-2xl bg-[#1b1408] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <Image src={poster} alt="" width={512} height={256} className="w-full [image-rendering:pixelated]" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="rounded-full bg-ink px-5 py-2 font-bold text-paper shadow-lg transition-transform group-hover:scale-105 motion-reduce:transition-none">
          ▶ {label}
        </span>
      </span>
    </button>
  );
}
