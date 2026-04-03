"use client";

import { useEffect, useRef } from "react";

export function useAutosave<T>({
  value,
  onSave,
  intervalMs = 30_000,
  enabled = true,
}: {
  value: T;
  onSave: (value: T) => void | Promise<void>;
  intervalMs?: number;
  enabled?: boolean;
}) {
  const latest = useRef(value);

  useEffect(() => {
    latest.current = value;
  }, [value]);

  useEffect(() => {
    if (!enabled) return;

    const timer = setInterval(() => {
      void onSave(latest.current);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [enabled, intervalMs, onSave]);
}
