import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { LIQUID_LAB_VIDEO } from '@/data/scenes';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

interface TrailBlob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export const LiquidCursorPortalLab: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const veilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; lastMove: number }>({
    x: 0.5,
    y: 0.5,
    active: false,
    lastMove: 0,
  });

  const [revealMode, setRevealMode] = useState<'type-mask' | 'open-field'>('type-mask');
  const { reducedMotion } = useReducedMotionPref();

  useEffect(() => {
    const canvas = veilCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const blobs: TrailBlob[] = Array.from({ length: 14 }, (_, i) => ({
      x: 0.5,
      y: 0.5,
      vx: 0,
      vy: 0,
      radius: 115 - i * 6.2,
    }));

    let rafId = 0;
    let isVisible = true;
    const startTime = performance.now();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    const render = (now: number) => {
      if (isVisible) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = Math.max(1, canvas.clientWidth);
          const h = Math.max(1, canvas.clientHeight);
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

          if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
          }

          ctx.save();
          ctx.scale(dpr, dpr);

          // Autonomous Lissajous drift when user hasn't moved mouse recently (great for mobile & Reel capture)
          const elapsed = (now - startTime) * 0.001;
          const timeSincePointer = now - pointerRef.current.lastMove;
          let targetX = pointerRef.current.x * w;
          let targetY = pointerRef.current.y * h;

          if (!pointerRef.current.active || timeSincePointer > 1800) {
            targetX = w * (0.5 + Math.sin(elapsed * 1.05) * 0.3);
            targetY = h * (0.5 + Math.sin(elapsed * 1.7 + 0.8) * 0.22);
          }

          // Update spring-coupled liquid blobs
          blobs.forEach((b, idx) => {
            const leaderX = idx === 0 ? targetX : blobs[idx - 1].x;
            const leaderY = idx === 0 ? targetY : blobs[idx - 1].y;
            const spring = idx === 0 ? 0.22 : 0.28;
            b.vx = (b.vx + (leaderX - b.x) * spring) * 0.62;
            b.vy = (b.vy + (leaderY - b.y) * spring) * 0.62;
            b.x += reducedMotion ? leaderX - b.x : b.vx;
            b.y += reducedMotion ? leaderY - b.y : b.vy;
          });

          // 1. Fill dark architectural veil (#140F11) with ghost outlined hint of the hidden typography
          ctx.fillStyle = '#140F11';
          ctx.fillRect(0, 0, w, h);

          const fontSize = Math.min(w * 0.125, h * 0.22, 138);
          ctx.font = `400 ${fontSize}px "Archivo Black", "Arial Black", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeStyle = 'rgba(247, 241, 243, 0.11)';
          ctx.lineWidth = 1;
          ctx.strokeText('BEYOND', w * 0.5, h * 0.42);
          ctx.strokeText('PERCEPTION', w * 0.5, h * 0.60);

          // 2. Punch viscous liquid ink reveal trail (destination-out)
          ctx.globalCompositeOperation = 'destination-out';
          const scaleFactor = w < 640 ? 0.68 : 1.0;

          blobs.forEach((b, i) => {
            const r = Math.max(24, b.radius * scaleFactor);
            const g = ctx.createRadialGradient(b.x, b.y, r * 0.22, b.x, b.y, r);
            g.addColorStop(0, 'rgba(0,0,0,1)');
            g.addColorStop(0.62, 'rgba(0,0,0,0.88)');
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
            ctx.fill();

            // Secondary organic lobe
            if (i % 3 === 0 && !reducedMotion) {
              const ox = b.x + Math.cos(elapsed * 2.4 + i) * 24;
              const oy = b.y + Math.sin(elapsed * 2.1 + i) * 24;
              const r2 = r * 0.65;
              const g2 = ctx.createRadialGradient(ox, oy, r2 * 0.15, ox, oy, r2);
              g2.addColorStop(0, 'rgba(0,0,0,0.9)');
              g2.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = g2;
              ctx.beginPath();
              ctx.arc(ox, oy, r2, 0, Math.PI * 2);
              ctx.fill();
            }
          });

          // 3. Chromatic Rose-Amber Iridescent Rim around lead liquid droplet
          ctx.globalCompositeOperation = 'source-over';
          const lead = blobs[0];
          const rimR = lead.radius * scaleFactor * 0.92;
          const rimGrad = ctx.createRadialGradient(
            lead.x,
            lead.y,
            rimR * 0.65,
            lead.x,
            lead.y,
            rimR * 1.12
          );
          rimGrad.addColorStop(0, 'rgba(255, 107, 139, 0)');
          rimGrad.addColorStop(0.75, 'rgba(255, 107, 139, 0.28)');
          rimGrad.addColorStop(0.9, 'rgba(251, 191, 36, 0.22)');
          rimGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = rimGrad;
          ctx.beginPath();
          ctx.arc(lead.x, lead.y, rimR * 1.12, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onResizeOrStaticMove = () => {
      if (reducedMotion) {
        render(performance.now());
      }
    };

    window.addEventListener('resize', onResizeOrStaticMove, { passive: true });
    container.addEventListener('pointermove', onResizeOrStaticMove, { passive: true });

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResizeOrStaticMove);
      container.removeEventListener('pointermove', onResizeOrStaticMove);
    };
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
      active: true,
      lastMove: performance.now(),
    };
  };

  return (
    <section
      id="scene-04"
      className="relative w-full overflow-hidden bg-[#0D0A0B] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-10">
        {/* Header Bar */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B8B]" />
              <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FF6B8B] uppercase">
                Scene 04 // Experimental Motion Lab — Liquid Cursor Reveal
              </span>
            </div>
            <h2 className="font-editorial mt-2 text-3xl text-white sm:text-5xl">
              Sweep across the obsidian veil to dissolve into{' '}
              <span className="italic text-[#FBBF24]">living letterforms</span>.
            </h2>
          </div>

          {/* Interactive Stencil vs Open Liquid Field Toggle */}
          <div className="flex items-center gap-1.5 self-start rounded-full border border-white/10 bg-[#140F11] p-1 sm:self-auto">
            <button
              type="button"
              onClick={() => setRevealMode('type-mask')}
              className={`font-mono-tech cursor-pointer rounded-full px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase transition-all ${
                revealMode === 'type-mask'
                  ? 'bg-[#FF6B8B] font-medium text-[#0D0A0B]'
                  : 'text-[#A997A0] hover:text-white'
              }`}
            >
              Video-In-Type Stencil
            </button>
            <button
              type="button"
              onClick={() => setRevealMode('open-field')}
              className={`font-mono-tech cursor-pointer rounded-full px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase transition-all ${
                revealMode === 'open-field'
                  ? 'bg-[#FBBF24] font-medium text-[#0D0A0B]'
                  : 'text-[#A997A0] hover:text-white'
              }`}
            >
              Pure Fluid Chamber
            </button>
          </div>
        </div>

        {/* Interactive Liquid Cursor Reveal Stage */}
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          className="relative h-[440px] w-full cursor-crosshair overflow-hidden rounded-3xl border border-white/15 bg-[#140F11] shadow-[0_35px_90px_rgba(0,0,0,0.75)] sm:h-[540px]"
        >
          {/* Underlying Hidden Layer: ShaderGradient + Looping Liquid Ink Video */}
          <div className="absolute inset-0 z-0">
            <ShaderGradientCanvas variant="rose-amber" intensity={1.25} className="absolute inset-0" />
            <video
              src={LIQUID_LAB_VIDEO}
              autoPlay={!reducedMotion}
              loop
              muted
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full object-cover opacity-95"
            />
          </div>

          {/* Optional SVG Typography Stencil so revealed area shows video strictly INSIDE giant letters */}
          {revealMode === 'type-mask' && (
            <svg
              viewBox="0 0 1200 540"
              preserveAspectRatio="xMidYMid slice"
              className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
            >
              <defs>
                <mask id="liquid-lab-type-stencil">
                  <rect width="1200" height="540" fill="white" />
                  <text
                    x="600"
                    y="235"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="black"
                    fontFamily="Archivo Black, Arial Black, sans-serif"
                    fontSize="148"
                  >
                    BEYOND
                  </text>
                  <text
                    x="600"
                    y="340"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="black"
                    fontFamily="Archivo Black, Arial Black, sans-serif"
                    fontSize="142"
                  >
                    PERCEPTION
                  </text>
                </mask>
              </defs>
              <rect
                width="1200"
                height="540"
                fill="#0D0A0B"
                mask="url(#liquid-lab-type-stencil)"
              />
            </svg>
          )}

          {/* Top Interactive Liquid Cursor Metaball Veil (z-[5]) */}
          <canvas
            ref={veilCanvasRef}
            aria-label="Interactive liquid cursor veil revealing hidden video-masked typography"
            className="pointer-events-none absolute inset-0 z-[5] block h-full w-full"
          />

          {/* Subtle Corner Lab Telemetry */}
          <div className="pointer-events-none absolute right-5 bottom-4 left-5 z-10 flex items-center justify-between">
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#F7F1F3]/65 uppercase">
              Move Pointer to Dissolve Surface
            </span>
            <span className="font-mono-tech hidden text-[10px] tracking-[0.2em] text-[#FBBF24]/80 uppercase sm:inline">
              VISCOSITY 0.62 // METABALL STENCIL
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
