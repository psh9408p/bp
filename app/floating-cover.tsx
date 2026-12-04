"use client";

import Image from "next/image";
import { type FocusEvent, type PointerEvent, useEffect, useRef, useState } from "react";

const maxCoverWidth = 288;

type CoverPlacement = { width: number; left: number; top: number };

function canPreview(element: HTMLElement) {
  return getComputedStyle(element).getPropertyValue("--floating-cover-display").trim() === "block";
}

function measureCover(element: HTMLElement): CoverPlacement | null {
  const heading = element.querySelector("[data-cover-title]");
  if (!heading) return null;

  const { clientWidth, clientHeight } = document.documentElement;
  const bounds = element.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= clientHeight) return null;

  const range = document.createRange();
  range.selectNodeContents(heading);
  const title = range.getBoundingClientRect();
  const textBoxes = [...document.querySelectorAll("[data-cover-text]")].flatMap((text) => {
    range.selectNodeContents(text);
    return [...range.getClientRects()].filter((box) => box.width && box.height);
  });

  for (const width of [clientWidth >= 1120 ? 216 : 188, 168]) {
    const height = width * 10 / 16;
    const beside = title.right + 24;
    const middle = title.top + (title.height - height) / 2;
    const above = title.top - height - 14;
    const below = bounds.bottom + 8;
    const positions = element.matches(".project-item")
      ? [[beside, above], [title.left, above], [title.left - width + 92, above], [beside, middle], [beside, below], [title.left, below]]
      : [
          [beside, middle],
          [beside, above],
          [beside, below],
          [title.left - width - 24, middle],
          [title.left, below],
          [title.left, above],
        ];

    for (const [x, y] of positions) {
      const left = Math.max(18, Math.min(x, clientWidth - width - 18));
      const top = Math.max(14, Math.min(y, clientHeight - height - 14));
      const overlaps = textBoxes.some((box) =>
        box.left < left + width + 8 && box.right > left - 8
        && box.top < top + height + 8 && box.bottom > top - 8
      );
      if (!overlaps) return { width, left, top };
    }
  }
  return null;
}

export function useFloatingCover<T extends HTMLElement>(src: string | undefined) {
  const ref = useRef<T>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "failed">("idle");
  const [placement, setPlacement] = useState<CoverPlacement | null>(null);
  const [previewInput, setPreviewInput] = useState<"mouse" | "keyboard" | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !previewInput) return;

    function updatePlacement() {
      if (!element) return;
      const nextPlacement = canPreview(element) ? measureCover(element) : null;
      setPlacement(nextPlacement);
      if (nextPlacement) {
        setStatus((current) => current === "idle" ? "loading" : current);
      }
    }
    const observer = new ResizeObserver(updatePlacement);
    observer.observe(element);
    window.addEventListener("resize", updatePlacement);
    window.addEventListener("scroll", updatePlacement, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePlacement);
      window.removeEventListener("scroll", updatePlacement);
    };
  }, [previewInput]);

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
      if (event.target.matches(":focus-visible") && canPreview(event.currentTarget)) {
        setPreviewInput((input) => input ?? "keyboard");
      }
    } : undefined,
    onBlur: src ? () => setPreviewInput((input) => input === "keyboard" ? null : input) : undefined,
  };

  const cover = src && placement && (status === "loading" || status === "ready") ? (
    <span
      className="floating-cover"
      style={placement}
      data-ready={status === "ready" || undefined}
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
