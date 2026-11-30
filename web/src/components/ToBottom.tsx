"use client";

import { useEffect, useState } from "react";

/**
 * A small arrow in the corner that jumps to the bottom of the page (the contact form).
 * Hidden at the very top (it would sit on the hero's buttons on a phone) and once the contact form is in view.
 */
export function ToBottom({ label }: { label: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => {
      const nearBottom = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - window.innerHeight;
      setShow(window.scrollY > 240 && !nearBottom);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <a
      href="#contact"
      aria-label={label}
      title={label}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`fixed bottom-5 right-5 z-40 grid h-11 w-11 place-items-center rounded-full bg-ink/80 text-paper shadow-lg backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-ink dark:bg-paper/20 dark:hover:bg-paper/30 ${show ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 5v14M6 13l6 6 6-6" />
      </svg>
    </a>
  );
}
