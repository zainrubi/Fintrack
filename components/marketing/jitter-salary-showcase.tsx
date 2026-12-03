'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw, Play } from 'lucide-react';
import { ArrowRightIcon, CheckCircleIcon } from '@/components/ui/icons';
import { MarketingContainer } from './marketing-container';

const EASING = [0.22, 1, 0.36, 1] as const;

/**
 * Product showcase integrating the supplied Jitter animation (`Scene.mp4`, 720x720, 1.23s)
 * immediately after the homepage hero. Preserves the 1:1 square aspect ratio, original
 * colors, and clean white canvas without overlays, cropping, or forced abrupt looping.
 */
export function JitterSalaryShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section || shouldReduceMotion || videoError || hasPlayedOnce) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !hasPlayedOnce) {
          setHasPlayedOnce(true);
          video.currentTime = 0;
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              // Autoplay blocked by browser policy: user can still trigger via Replay/Play button
              setIsPlaying(false);
            });
          }
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [shouldReduceMotion, videoError, hasPlayedOnce]);

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video || videoError) return;
    setHasEnded(false);
    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => setIsPlaying(false));
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="jitter-journey-heading"
      className="border-b border-[#E2E8F0] bg-white py-16 sm:py-24"
    >
      <MarketingContainer>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Copy & CTA — Always renders first on mobile and left on desktop */}
          <motion.div
            initial={shouldReduceMotion ? false : { y: 12 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: EASING }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#047857]/20 bg-[#F0FDF4] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#047857]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#047F73]"
              />
              <span>YOUR FINANCIAL JOURNEY</span>
            </div>

            <h2
              id="jitter-journey-heading"
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#064E3B] leading-[1.15]"
            >
              Plan Your Salary. Give Every Rupee a Purpose.
            </h2>

            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
              Record your monthly salary, plan your budget, track expenses, and build savings with a clear view of your financial progress.
            </p>

            <ul className="space-y-2.5 pt-1 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircleIcon size={17} className="text-[#047857] mt-0.5 shrink-0" />
                <span>Manual salary recording sets a clean baseline for each calendar month.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircleIcon size={17} className="text-[#047857] mt-0.5 shrink-0" />
                <span>Zero-based envelopes and savings goals stay organized in one calm view.</span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                href="/how-it-works"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#047857] px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#064E3B] focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
              >
                <span>Explore How Fintrack Works</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </motion.div>

          {/* Jitter Product Showcase Visual (720x720, 1:1 preserved) */}
          <motion.div
            initial={shouldReduceMotion ? false : { y: 14 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EASING }}
            className="lg:col-span-6"
          >
            <div className="mx-auto w-full max-w-[480px] lg:max-w-[520px]">
              <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm">
                {videoError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#F0FDF4] p-8 text-center space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                      Fintrack Salary Plan
                    </div>
                    <p className="text-lg font-bold text-[#064E3B]">
                      Plan Your Salary. Build Your Savings.
                    </p>
                    <p className="text-xs text-[#64748B] max-w-xs">
                      Video playback is unavailable in this browser. Explore the four-step Fintrack workflow to see how monthly salary planning works.
                    </p>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    src="/media/fintrack-plan-salary-scene.mp4"
                    width={720}
                    height={720}
                    muted
                    playsInline
                    preload="metadata"
                    aria-label="Fintrack salary planning animation showcasing overlapping mobile screens for monthly budgeting and savings goals"
                    onPlay={() => {
                      setIsPlaying(true);
                      setHasEnded(false);
                    }}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => {
                      setIsPlaying(false);
                      setHasEnded(true);
                    }}
                    onError={() => setVideoError(true)}
                    className="block h-full w-full object-contain bg-white"
                  >
                    Your browser does not support embedded HTML5 video.
                  </video>
                )}
              </div>

              {/* Clean external playback bar so nothing overlays or crops the video */}
              {!videoError && (
                <div className="mt-3 flex items-center justify-between px-1 text-xs text-[#64748B]">
                  <span>
                    {shouldReduceMotion
                      ? 'Reduced motion active — static preview'
                      : 'Illustrative Fintrack product showcase'}
                  </span>
                  <button
                    type="button"
                    onClick={handleReplay}
                    disabled={isPlaying}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F0FDF4]/70 px-3 py-1.5 text-xs font-semibold text-[#047857] transition-colors hover:bg-[#F0FDF4] hover:border-[#047857]/30 disabled:opacity-50 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#047857]"
                  >
                    {shouldReduceMotion && !hasEnded ? (
                      <>
                        <Play size={12} />
                        <span>Play preview</span>
                      </>
                    ) : (
                      <>
                        <RotateCcw size={12} />
                        <span>{isPlaying ? 'Playing…' : 'Replay'}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </MarketingContainer>
    </section>
  );
}
