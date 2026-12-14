import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { EyeOff, Eye, Layers, X } from 'lucide-react';
import { SCENE_NAV } from '@/data/scenes';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

export const Navigation: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeScene, setActiveScene] = useState('01');
  const { scrollToSection } = useSmoothScroll();
  const { reducedMotion, toggleReducedMotion } = useReducedMotionPref();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const updateActive = () => {
      const mid = window.innerHeight * 0.45;
      for (let i = SCENE_NAV.length - 1; i >= 0; i--) {
        const el = document.getElementById(SCENE_NAV[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= mid) {
            setActiveScene(SCENE_NAV[i].index);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const currentSceneObj =
    SCENE_NAV.find((s) => s.index === activeScene) || SCENE_NAV[0];

  return (
    <>
      {/* Continuous Top Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#FF6B8B] via-[#FBBF24] to-[#FF6B8B]"
      />

      <header className="pointer-events-none fixed top-0 right-0 left-0 z-50 px-4 pt-4 sm:px-8 sm:pt-5">
        <nav
          aria-label="Scene navigation"
          className="mx-auto flex max-w-7xl items-center justify-between"
        >
          {/* Minimal Abstract Editorial Title */}
          <button
            type="button"
            onClick={() => scrollToSection(0)}
            className="pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-full border border-white/10 bg-[#0D0A0B]/70 px-3.5 py-1.5 backdrop-blur-md transition-colors hover:border-[#FF6B8B]/50"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-gradient-to-tr from-[#FF6B8B] to-[#FBBF24]" />
            <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#F7F1F3] uppercase">
              Portal Studies
            </span>
          </button>

          {/* Center Current Scene Telemetry Pill */}
          <div className="pointer-events-auto hidden items-center gap-2 rounded-full border border-white/10 bg-[#0D0A0B]/65 px-4 py-1.5 backdrop-blur-md md:flex">
            <span className="font-mono-tech text-[10px] text-[#FF6B8B]">
              [{currentSceneObj.index}/05]
            </span>
            <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#A997A0] uppercase">
              {currentSceneObj.label}
            </span>
          </div>

          {/* Right Controls: Reduced Motion + Scene Index Drawer */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-pressed={reducedMotion}
              title="Toggle Reduced Motion"
              className={`font-mono-tech flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] tracking-[0.14em] uppercase backdrop-blur-md transition-colors ${
                reducedMotion
                  ? 'border-[#FBBF24]/60 bg-[#2E2027]/90 text-[#FBBF24]'
                  : 'border-white/10 bg-[#0D0A0B]/70 text-[#A997A0] hover:border-white/25 hover:text-white'
              }`}
            >
              {reducedMotion ? (
                <EyeOff className="h-3 w-3" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
              <span className="hidden sm:inline">
                {reducedMotion ? 'Motion: Calm' : 'Motion: Full'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Open scene index"
              className="font-mono-tech flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-[#140F11]/85 px-3.5 py-1.5 text-[10px] tracking-[0.18em] text-white uppercase backdrop-blur-md transition-colors hover:border-[#FF6B8B]"
            >
              {menuOpen ? <X className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5 text-[#FBBF24]" />}
              <span>Index</span>
            </button>
          </div>
        </nav>

        {/* Expandable Minimal Scene Index Panel */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="pointer-events-auto mx-auto mt-3 max-w-md rounded-2xl border border-white/15 bg-[#140F11]/95 p-4 shadow-2xl backdrop-blur-2xl sm:mr-0 sm:ml-auto"
            >
              <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#A997A0] uppercase">
                  Continuous Journey Index
                </span>
                <span className="font-mono-tech text-[10px] text-[#FBBF24]">01 — 05</span>
              </div>
              <ul className="space-y-1.5">
                {SCENE_NAV.map((item) => {
                  const active = item.index === activeScene;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          scrollToSection(`#${item.id}`);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'bg-[#22181D] text-white'
                            : 'text-[#A997A0] hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono-tech text-[11px] text-[#FF6B8B]">
                              {item.index}
                            </span>
                            <span className="text-sm font-medium text-[#F7F1F3]">
                              {item.label}
                            </span>
                          </div>
                          <div className="font-mono-tech mt-0.5 pl-6 text-[10px] text-[#A997A0]">
                            {item.mechanism}
                          </div>
                        </div>
                        {active && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
};
