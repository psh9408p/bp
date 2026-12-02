"use client";

import Image from "next/image";
import { type FocusEvent, type PointerEvent, useEffect, useRef, useState } from "react";

const maxCoverWidth = 288;

type CoverPlacement = { width: number; compact?: boolean };

function canPreview(element: HTMLElement) {
  return getComputedStyle(element).getPropertyValue("--floating-cover-display").trim() === "block";
}

export function getRightmostTextEdge(elements: Iterable<Element | null | undefined>) {
  const range = document.createRange();
  let rightmost = 0;
  for (const element of elements) {
    if (!element) continue;
    range.selectNodeContents(element);
    rightmost = Math.max(rightmost, range.getBoundingClientRect().right);
  }
  return rightmost;
}

export function useFloatingCover<T extends HTMLElement>(
  src: string | undefined,
  className: string,
  measurePlacement: (element: T) => CoverPlacement | null,
) {
  const ref = useRef<T>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "failed">("idle");
  const [placement, setPlacement] = useState<CoverPlacement | null>(null);
  const [previewInput, setPreviewInput] = useState<"mouse" | "keyboard" | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !previewInput) return;

    const observer = new ResizeObserver(() => {
      const nextPlacement = canPreview(element) ? measurePlacement(element) : null;
      setPlacement(nextPlacement);
      if (nextPlacement) {
        setStatus((current) => current === "idle" ? "loading" : current);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [previewInput, measurePlacement]);

  function startMousePreview(event: PointerEvent<T>) {
    if (event.pointerType === "mouse" && previewInput !== "mouse" && canPreview(event.currentTarget)) {
      setPreviewInput("mouse");
    }
  }

  function stopMousePreview() {
    setPreviewInput((input) => input === "mouse" ? null : input);
  }

  const triggerProps = {
    ref,
    "data-preview-input": previewInput ?? undefined,
    onPointerEnter: src ? startMousePreview : undefined,
    onPointerMove: src ? startMousePreview : undefined,
    onPointerLeave: src ? stopMousePreview : undefined,
    onPointerCancel: src ? stopMousePreview : undefined,
    onFocus: src ? (event: FocusEvent<T>) => {
      if (event.currentTarget.matches(":focus-visible") && canPreview(event.currentTarget)) {
        setPreviewInput((input) => input ?? "keyboard");
      }
    } : undefined,
    onBlur: src ? () => setPreviewInput((input) => input === "keyboard" ? null : input) : undefined,
  };

  const cover = src && placement && (status === "loading" || status === "ready") ? (
    <span
      className={`floating-cover ${className}`}
      style={{ width: placement.width }}
      data-ready={status === "ready" || undefined}
      data-compact={placement.compact || undefined}
      aria-hidden="true"
    >
      <Image
        src={src}
        alt=""
        width={maxCoverWidth}
        height={180}
        loading="eager"
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("failed")}
      />
    </span>
  ) : null;

  return { triggerProps, cover };
}
