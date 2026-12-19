"use client";

import Image from "next/image";
import { useState } from "react";
import BottleMark from "@/components/BottleMark";

type Props = {
  src: string | null;
  alt: string;
  shape: "bottle" | "jar";
  sizes: string;
  priority?: boolean;
};

/** Product photo that falls back to line artwork when the URL is missing or fails to load. */
export default function ProductImage({ src, alt, shape, sizes, priority = false }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className="flex h-full w-full items-center justify-center">
        <BottleMark shape={shape} className="h-1/2 w-auto text-gold/70" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover transition-transform duration-700 ease-out motion-safe:[@media(hover:hover)]:group-hover:scale-[1.03]"
      onError={() => setFailed(true)}
    />
  );
}
