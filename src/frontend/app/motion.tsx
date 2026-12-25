"use client";
import { useEffect } from "react";
const clamp = (x: number) => Math.max(0, Math.min(x));
function animatePage() {
  const list = (s: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(s));
  const controller = new AbortController();
  const { signal } = controller;
  const tracks = list(".track");
  const gallery = document.querySelector<HTMLElement>(".gallery")!;
  const bio = document.querySelector<HTMLElement>(".bio")!;
  const letters = list(".bio span");
  const stack = document.querySelector<HTMLElement>(".stack")!;
  const cards = list(".card");
  let lastProgress = -1;
  let raf = 0,
    anchorFrame = 0;
  const videos = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (!entry.isIntersecting) {
          video.pause();
          continue;
        }
        if (!video.src) video.src = video.dataset.src!;
        video.muted = true;
        void video.play().catch(() => {
          /* A blocked video keeps its Figma poster. */
        });
      }
    },
    { rootMargin: "80px" },
  );
  document.querySelectorAll("video").forEach((v) => videos.observe(v));
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          const x = el.matches("img")
            ? el.matches(".moon,.smile")
              ? -80
              : 80
            : 0;
          el.animate(
            [
              {
                opacity: 0,
                transform: "translate(" + x + "px, " + (x ? 0 : 30) + "px)",
              },
              { opacity: 1, transform: "none" },
            ],
            { duration: x ? 900 : 700, easing: "cubic-bezier(.25,.1,.25,1)" },
          );
          reveal.unobserve(el);
        }
    },
    { rootMargin: "0px 0px 50px" },
  );
  list("#about img, h2, #skills li, #about .contact-btn").forEach((el) =>
    reveal.observe(el),
  );

  function draw() {
    raf = 0;
    const vh = window.innerHeight;
    const rect = gallery.getBoundingClientRect();
    const text = bio.getBoundingClientRect();
    // Finish revealing the paragraph when the About anchor has been reached.
    const progress = clamp(
      (vh * 0.8 - text.top) / Math.max(1, vh * 0.8 - bio.offsetTop - 2),
    );
    const top = stack.getBoundingClientRect().top;
    if (rect.top < vh + 100 && rect.bottom > -100) {
      tracks.forEach((track, i) => {
        const width = (track.offsetWidth + 12) / 3;
        const offset = (vh - rect.top) * 0.3 * (i ? -1 : 1);
        const start = innerWidth <= 768 ? (i ? -235 : -34) : i ? -210 : -44;
        track.style.transform =
          "translate3d(" + ((offset % width) + start - width) + "px,0,0)";
      });
    }
    if (progress !== lastProgress)
      letters.forEach((el, i) => {
        el.style.opacity = String(
          0.2 + 0.8 * clamp((progress * (letters.length + 10) - i) / 10),
        );
      });
    lastProgress = progress;
    const gap = innerWidth <= 768 ? 36 : 64;
    cards.forEach((card, i) => {
      const height = card.offsetHeight;
      const pin =
        Math.min(
          innerWidth <= 768 ? 96 : 128,
          Math.max(8, (vh - height - 56) / 2),
        ) +
        i * 28;
      const sticky = height + pin <= vh;
      card.style.position = sticky ? "sticky" : "relative";
      card.style.top = sticky ? pin + "px" : "0";
      const passed = clamp(
        (pin - top - i * (height + gap)) /
          ((height + gap) * Math.max(1, cards.length - 1 - i)),
      );
      card.style.transform = sticky
        ? "scale(" + (1 - passed * (cards.length - 1 - i) * 0.03) + ")"
        : "none";
    });
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  const size = new ResizeObserver(schedule);
  size.observe(document.body);
  addEventListener("scroll", schedule, { passive: true, signal });
  addEventListener("resize", schedule, { signal });
  schedule();
  const cancelScroll = () => cancelAnimationFrame(anchorFrame);
  for (const event of ["wheel", "touchstart", "keydown", "pointerdown"])
    window.addEventListener(event, cancelScroll, { passive: true, signal });
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
    a.addEventListener(
      "click",
      (e) => {
        if (
          e.defaultPrevented ||
          e.ctrlKey ||
          e.metaKey ||
          e.shiftKey ||
          e.altKey
        )
          return;
        const dest = document.getElementById(a.hash.slice(1));
        if (!dest) return;
        e.preventDefault();
        cancelScroll();
        history.pushState(null, "", a.hash);
        const from = window.scrollY,
          distance = dest.getBoundingClientRect().top,
          start = performance.now();
        const scrollFrame = (t: number) => {
          const f = clamp((t - start) / 450);
          window.scrollTo(0, from + distance * (1 - (1 - f) ** 3));
          if (f < 1) anchorFrame = requestAnimationFrame(scrollFrame);
          else {
            dest.tabIndex = -1;
            dest.focus({ preventScroll: true });
          }
        };
        anchorFrame = requestAnimationFrame(scrollFrame);
      },
      { signal },
    ),
  );
  return () => {
    controller.abort();
    cancelAnimationFrame(raf);
    cancelScroll();
    size.disconnect();
    videos.disconnect();
    reveal.disconnect();
    document.querySelectorAll("video").forEach((v) => {
      v.pause();
      v.removeAttribute("src");
      v.load();
    });
    for (const el of [...tracks, ...letters, ...cards])
      el.removeAttribute("style");
  };
}
export default function Motion() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    function update() {
      stop?.();
      stop = reduced.matches ? undefined : animatePage();
    }
    update();
    reduced.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      stop?.();
    };
  }, []);
  return null;
}
