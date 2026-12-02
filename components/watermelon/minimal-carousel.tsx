'use client';

import React, { useId, useState } from 'react';
import { LayoutGroup, motion, AnimatePresence } from 'motion/react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CarouselCard {
  id: string;
  title: string;
  value: string;
  summary: string;
  color: string;
  icon: React.ElementType;
}

interface MinimalCarouselProps {
  cards: CarouselCard[];
  onInspectClick?: (card: CarouselCard) => void;
  className?: string;
}

/**
 * Watermelon UI Minimal Carousel (Adapted for Fintrack Core Capabilities)
 * Source: https://ui.watermelon.sh/animated-components/minimal-carousel
 */
export const MinimalCarousel: React.FC<MinimalCarouselProps> = ({
  cards,
  onInspectClick,
  className,
}) => {
  const [activeId, setActiveId] = useState<string | null>(cards[0]?.id ?? null);
  const instanceId = useId();

  const activeCard = cards.find((c) => c.id === activeId);
  const secondaryCards = cards.filter((c) => c.id !== activeId);

  return (
    <LayoutGroup id={`minimal-carousel-${instanceId}`}>
      <div className={cn('w-full select-none', className)}>
        <div className="mx-auto w-full max-w-md">
          <motion.div layout className="flex flex-col gap-3">
            {/* Expanded Focus Card */}
            <AnimatePresence mode="popLayout" initial={false}>
              {activeCard && (
                <motion.div
                  key={activeCard.id}
                  layoutId={activeCard.id}
                  className={cn(
                    'relative flex min-h-44 w-full flex-col justify-between rounded-3xl p-5 text-white shadow-lg',
                    activeCard.color,
                  )}
                  transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                      <activeCard.icon size={22} />
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveId(null)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/25 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <RotateCcw size={12} />
                      <span>Show All</span>
                    </button>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-lg font-bold tracking-tight sm:text-xl">
                        {activeCard.title}
                      </h3>
                      <span className="font-mono text-sm font-bold text-emerald-100">
                        {activeCard.value}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                      {activeCard.summary}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Grid Cards */}
            <motion.div
              layout
              className={cn(
                'grid gap-2.5',
                activeId ? 'grid-cols-3' : 'grid-cols-2',
              )}
            >
              {(activeId ? secondaryCards : cards).map((card) => (
                <motion.button
                  type="button"
                  key={card.id}
                  layoutId={card.id}
                  onClick={() => {
                    setActiveId(card.id);
                    onInspectClick?.(card);
                  }}
                  transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
                  className={cn(
                    'relative flex cursor-pointer flex-col justify-between rounded-2xl p-3.5 text-left text-white shadow-md focus:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-700',
                    card.color,
                    activeId ? 'h-24 sm:h-28' : 'h-28 sm:h-32',
                  )}
                >
                  <div className="flex w-full items-start justify-between">
                    <card.icon size={activeId ? 18 : 22} className="shrink-0" />
                    <span className="rounded-full bg-white/15 p-1">
                      <ChevronRight size={13} />
                    </span>
                  </div>

                  <div className="mt-1 w-full overflow-hidden">
                    <h4
                      className={cn(
                        'truncate font-semibold leading-tight text-white/95',
                        activeId ? 'text-[11px] sm:text-xs' : 'text-sm',
                      )}
                    >
                      {card.title}
                    </h4>
                    <p
                      className={cn(
                        'truncate font-mono font-semibold text-white/75',
                        activeId ? 'text-[10px] sm:text-xs' : 'text-xs',
                      )}
                    >
                      {card.value}
                    </p>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </LayoutGroup>
  );
};
