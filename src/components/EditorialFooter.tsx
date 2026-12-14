import React from 'react';
import { ArrowUp } from 'lucide-react';
import { SCENE_NAV } from '@/data/scenes';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';

export const EditorialFooter: React.FC = () => {
  const { scrollToSection } = useSmoothScroll();

  return (
    <footer className="relative z-20 border-t border-white/10 bg-[#0D0A0B] px-5 py-12 sm:px-10 sm:py-16">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 md:flex-row md:items-end">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24]" />
            <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#A997A0] uppercase">
              Final Impressions // Spatial Colophon
            </span>
          </div>
          <p className="font-editorial text-2xl italic text-[#F7F1F3] sm:text-3xl">
            &ldquo;An exploration of form, dimension and visual rhythm.&rdquo;
          </p>
          <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#A997A0]/70 uppercase">
            Study 01 — Video-Inside-Typography Portal Zoom (Scroll Mask Expansion)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {SCENE_NAV.map((scene) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => scrollToSection(`#${scene.id}`)}
              className="font-mono-tech cursor-pointer text-[11px] tracking-[0.16em] text-[#A997A0] uppercase transition-colors hover:text-[#FF6B8B]"
            >
              {scene.index}. {scene.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => scrollToSection(0)}
            className="group ml-2 flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-[#140F11] px-4 py-2 text-xs text-white transition-colors hover:border-[#FBBF24]"
          >
            <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
              Replay Journey
            </span>
            <ArrowUp className="h-3.5 w-3.5 text-[#FBBF24] transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
