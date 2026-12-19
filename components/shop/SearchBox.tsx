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
    <label className="block w-full md:max-w-sm">
      <span className="sr-only">Search fragrances</span>
      <input
        type="search"
        value={text}
        maxLength={60}
        onChange={(event) => setText(event.target.value)}
        placeholder="Search name or note, like rose or oud"
        className="w-full rounded-full border border-gold/20 bg-ink px-5 py-3 text-base text-cream placeholder:text-cream/30 focus:border-gold focus:outline-none"
      />
    </label>
  );
}
