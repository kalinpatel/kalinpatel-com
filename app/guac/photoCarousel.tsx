"use client";

import { useEffect, useRef, useState } from "react";

type PhotoCarouselProps = {
  images: string[];
};

export default function PhotoCarousel({ images }: PhotoCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(carousel);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(preference.matches);

    updatePreference();
    preference.addEventListener("change", updatePreference);

    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!isInView || isHovered || isFocused || prefersReducedMotion) return;

    const carousel = carouselRef.current;
    const firstSet = firstSetRef.current;
    if (!carousel || !firstSet) return;

    let frameId = 0;
    let previousTime: number | undefined;

    const scroll = (time: number) => {
      if (previousTime !== undefined) {
        const elapsed = Math.min(time - previousTime, 50);
        const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
        const loopWidth = firstSet.offsetWidth + gap;

        if (loopWidth > 0) {
          carousel.scrollLeft += (elapsed * 14) / 1000;
          if (carousel.scrollLeft >= loopWidth) carousel.scrollLeft -= loopWidth;
        }
      }

      previousTime = time;
      frameId = window.requestAnimationFrame(scroll);
    };

    frameId = window.requestAnimationFrame(scroll);
    return () => window.cancelAnimationFrame(frameId);
  }, [isFocused, isHovered, isInView, prefersReducedMotion]);

  const renderImages = (isDuplicate: boolean) =>
    images.map((image, index) => (
      <img
        key={`${image}-${index}`}
        src={`/site-images/carousel/${image}`}
        alt={isDuplicate ? "" : `Kesem community photo ${index + 1}`}
        aria-hidden={isDuplicate || undefined}
        className="h-52 w-[min(80vw,20rem)] flex-none rounded-xl object-cover shadow-md sm:h-60"
        loading="lazy"
      />
    ));

  return (
    <div
      ref={carouselRef}
      aria-label="Kesem photo carousel"
      className="flex gap-4 overflow-x-auto pb-4"
      role="region"
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    >
      <div ref={firstSetRef} className="flex shrink-0 gap-4">
        {renderImages(false)}
      </div>
      <div aria-hidden="true" className="flex shrink-0 gap-4">
        {renderImages(true)}
      </div>
    </div>
  );
}
