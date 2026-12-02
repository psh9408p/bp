"use client";

import { useEffect } from "react";

export function InputInteractions() {
  useEffect(() => {
    const root = document.documentElement;
    let press: { target: HTMLElement; pointerId: number } | null = null;

    function rememberPointer(event: PointerEvent) {
      if (!event.pointerType) return;

      const input = event.pointerType === "mouse" ? "mouse" : "direct";
      if (root.dataset.interactionInput !== input) root.dataset.interactionInput = input;
    }

    function rememberKeyboard() {
      root.dataset.interactionInput = "keyboard";
    }

    function clearPress() {
      press?.target.removeAttribute("data-direct-press");
      press = null;
    }

    function beginPress(event: PointerEvent) {
      rememberPointer(event);
      if (!event.isPrimary || (event.pointerType !== "touch" && event.pointerType !== "pen")) return;

      clearPress();
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("a[href], button:not(:disabled)") : null;
      if (!target) return;

      // Some touch browsers wait until release to apply the native :active state.
      target.setAttribute("data-direct-press", "");
      press = { target, pointerId: event.pointerId };
    }

    function endPress(event: PointerEvent) {
      if (press?.pointerId === event.pointerId) clearPress();
    }

    // Hover media queries describe the primary device, even when a hybrid device is tapped.
    document.addEventListener("pointerover", rememberPointer, true);
    document.addEventListener("pointerdown", beginPress, true);
    document.addEventListener("pointermove", rememberPointer, true);
    document.addEventListener("pointerup", endPress, true);
    document.addEventListener("pointercancel", endPress, true);
    document.addEventListener("keydown", rememberKeyboard, true);
    window.addEventListener("blur", clearPress);

    return () => {
      document.removeEventListener("pointerover", rememberPointer, true);
      document.removeEventListener("pointerdown", beginPress, true);
      document.removeEventListener("pointermove", rememberPointer, true);
      document.removeEventListener("pointerup", endPress, true);
      document.removeEventListener("pointercancel", endPress, true);
      document.removeEventListener("keydown", rememberKeyboard, true);
      window.removeEventListener("blur", clearPress);
      clearPress();
      delete root.dataset.interactionInput;
    };
  }, []);

  return null;
}
