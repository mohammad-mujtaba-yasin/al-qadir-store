// Safe to restyle. Search input that writes ?q= to the URL (debounced), so a search can be shared or reloaded.

"use client";

import { useEffect, useRef, useState } from "react";

type Props = { value: string; onSearch: (query: string) => void };

export default function SearchBox({ value, onSearch }: Props) {
  const [text, setText] = useState(value);
  const sent = useRef(value);

  // Follow the URL only when it changed from outside (back button, a chip link), never mid-typing.
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    const query = text.trim();
    if (query === sent.current) return;
    const timer = setTimeout(() => {
      sent.current = query;
      onSearch(query);
    }, 250);
    return () => clearTimeout(timer);
  }, [text, onSearch]);

  return (
    <label className="relative block w-full md:max-w-sm">
      <span className="sr-only">Search fragrances</span>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-bone/70" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" />
        <path d="m20 20-4.2-4.2" />
      </svg>
      <input
        type="search"
        value={text}
        maxLength={60}
        onChange={(event) => setText(event.target.value)}
        placeholder="Search name or note, like rose or oud"
        className="input-lux pl-11"
      />
    </label>
  );
}
