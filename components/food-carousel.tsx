"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

type FoodCarouselItem = {
  file: string;
  title: string;
  description?: string;
};

type FoodCarouselProps = {
  items: FoodCarouselItem[];
};

export function FoodCarousel({ items }: FoodCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeItems = useMemo(() => items.filter((item) => item.file && item.title), [items]);

  function scrollToIndex(index: number) {
    const scroller = scrollerRef.current;
    if (!scroller || !safeItems.length) return;

    const nextIndex = (index + safeItems.length) % safeItems.length;
    const card = scroller.querySelector<HTMLElement>(`[data-carousel-index="${nextIndex}"]`);
    if (!card) return;

    scroller.scrollTo({
      left: card.offsetLeft - scroller.offsetLeft,
      behavior: "smooth",
    });
    setActiveIndex(nextIndex);
  }

  function scrollByDirection(direction: -1 | 1) {
    setPaused(true);
    scrollToIndex(activeIndex + direction);
  }

  useEffect(() => {
    if (paused || safeItems.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      scrollToIndex(activeIndex + 1);
    }, 3200);

    return () => window.clearInterval(timer);
  }, [activeIndex, paused, safeItems.length]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;

    let frame = 0;
    function updateActiveIndex() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (!scroller) return;
        const cards = Array.from(scroller.querySelectorAll<HTMLElement>("[data-carousel-index]"));
        const midpoint = scroller.scrollLeft + scroller.clientWidth / 2;
        const closest = cards.reduce(
          (best, card) => {
            const cardMidpoint = card.offsetLeft + card.offsetWidth / 2;
            const distance = Math.abs(cardMidpoint - midpoint);
            return distance < best.distance ? { index: Number(card.dataset.carouselIndex), distance } : best;
          },
          { index: 0, distance: Number.POSITIVE_INFINITY },
        );
        setActiveIndex(closest.index);
      });
    }

    scroller.addEventListener("scroll", updateActiveIndex, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", updateActiveIndex);
    };
  }, []);

  if (!safeItems.length) return null;

  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-surface-muted">
          {activeIndex + 1} / {safeItems.length}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary shadow-sm"
            aria-label="Previous food picture"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((current) => !current)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary shadow-sm"
            aria-label={paused ? "Play food carousel" : "Pause food carousel"}
          >
            {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary shadow-sm"
            aria-label="Next food picture"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-5 overflow-x-auto pb-4 [scroll-snap-type:x_mandatory]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {safeItems.map((item, index) => (
          <article
            key={item.file}
            data-carousel-index={index}
            className="w-[88vw] shrink-0 overflow-hidden rounded-[1.5rem] bg-white shadow-sm [scroll-snap-align:start] sm:w-[34rem] lg:w-[39rem]"
          >
            <div className="flex h-[23rem] items-center justify-center bg-[#fff8f4] p-3 sm:h-[30rem] lg:h-[34rem]">
              <img
                src={`/menu/gallery/${item.file}`}
                alt={item.title}
                loading={index < 3 ? "eager" : "lazy"}
                decoding="async"
                className="max-h-full w-full object-contain"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-secondary">Menu picture</p>
              <h3 className="mt-2 text-xl font-black leading-7 text-primary sm:text-2xl">{item.title}</h3>
              {item.description ? (
                <p className="mt-3 max-w-xl text-sm leading-6 text-surface-muted sm:text-base sm:leading-7">
                  {item.description}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
