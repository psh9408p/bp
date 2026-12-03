"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

const entranceSelector = "[data-entrance], .article-body > *";
const controls = "a[href], button, input, select, textarea, [contenteditable]";

function containsFocus(element: Element, target: Element) {
  return element.contains(target) || (target.matches(controls) && target.contains(element));
}

export function PageEntrance() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const main = document.getElementById("main-content");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!main || reducedMotion.matches || !Element.prototype.animate) return;

    const seen = new WeakSet<Element>();
    const animations = new Map<Element, Animation>();

    function reveal(elements: Element[]) {
      if (reducedMotion.matches) return;

      let index = 0;
      const focused = document.activeElement;
      for (const element of elements) {
        if (!element.isConnected || (focused && containsFocus(element, focused))) continue;

        const animation = element.animate(
          [{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }],
          { duration: 450, delay: Math.min(index++, 5) * 55, easing: "cubic-bezier(.2, .65, .3, 1)", fill: "backwards" },
        );
        animations.set(element, animation);
        animation.onfinish = animation.oncancel = () => { animations.delete(element); };
      }
    }

    const intersection = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      visible.forEach((element) => intersection?.unobserve(element));
      reveal(visible);
    }) : null;

    function observeContent() {
      if (!main || reducedMotion.matches) return;

      const visible: Element[] = [];
      for (const element of main.querySelectorAll(entranceSelector)) {
        if (seen.has(element)) continue;
        seen.add(element);

        const bounds = element.getBoundingClientRect();
        if (bounds.top < innerHeight && bounds.bottom > 0) visible.push(element);
        else intersection?.observe(element);
      }
      reveal(visible);
    }

    function revealFocusedContent(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      for (const [element, animation] of animations) {
        if (containsFocus(element, target)) animation.cancel();
      }
    }

    function stopAnimations() {
      for (const animation of animations.values()) animation.cancel();
      animations.clear();
    }

    function handleMotionPreference() {
      if (reducedMotion.matches) stopAnimations();
    }

    observeContent();
    const mutation = new MutationObserver(observeContent);
    mutation.observe(main, { childList: true, subtree: true });
    main.addEventListener("focusin", revealFocusedContent);
    reducedMotion.addEventListener("change", handleMotionPreference);

    return () => {
      intersection?.disconnect();
      mutation.disconnect();
      main.removeEventListener("focusin", revealFocusedContent);
      reducedMotion.removeEventListener("change", handleMotionPreference);
      stopAnimations();
    };
  }, [pathname]);

  return null;
}
