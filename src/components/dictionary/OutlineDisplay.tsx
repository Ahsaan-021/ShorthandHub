"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { Outline } from "@/features/pitman/types";

interface OutlineDisplayProps {
  text: string;
  className?: string;
}

export function OutlineDisplay({ text, className }: OutlineDisplayProps) {
  const [outlines, setOutlines] = useState<Outline[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/pitman", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setOutlines(data?.outlines ?? []))
      .catch(() => {});
    return () => controller.abort();
  }, [text]);

  return (
    <div className={cn("flex min-h-[90px] flex-wrap items-end justify-center gap-2 rounded-lg border bg-card/40 p-3", className)}>
      {outlines.map((o, i) => (
        <div
          key={i}
          role="img"
          aria-label={`Pitman outline for ${o.word}`}
          style={{ width: o.width * 1.4 }}
          className="max-w-full [&>svg]:h-auto [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: o.svg }}
        />
      ))}
    </div>
  );
}
