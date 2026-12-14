import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useMotionValueEvent } from 'motion/react';
import { ArrowDown, Play, Sparkles } from 'lucide-react';
import { PortalPreset } from '@/data/scenes';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { ThreeSculptureStage } from '@/components/ThreeSculptureStage';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';
import { useSmoothScroll } from '@/components/SmoothScrollProvider';

interface VideoTypographyPortalProps {
  id: string;
  mode?: 'forward' | 'reverse';
  presets: PortalPreset[];
  defaultPresetIndex?: number;
  allowPresetSwitch?: boolean;
  closingEditorial?: {
    eyebrow: string;
    headline: string;
    subcopy: string;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export const VideoTypographyPortal: React.FC<VideoTypographyPortalProps> = ({
  id,
  mode = 'forward',
  presets,
  defaultPresetIndex = 0,
  allowPresetSwitch = false,
  closingEditorial,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [activeIdx, setActiveIdx] = useState(defaultPresetIndex);
  const activePreset = presets[activeIdx] || presets[0];

  const { reducedMotion } = useReducedMotionPref();
  const { scrollToSection } = useSmoothScroll();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.22,
  });

  const [rawP, setRawP] = useState(0);
  const progressRef = useRef(0);

  const getEffectivePortalZ = (scrollVal: number) => {
    return mode === 'forward' ? clamp(scrollVal, 0, 1) : clamp(1 - scrollVal, 0, 1);
  };

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    progressRef.current = latest;
    setRawP(latest);
  });

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (reducedMotion) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [activePreset.videoUrl, reducedMotion]);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    const drawPortalMask = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const vw = Math.max(1, canvas.clientWidth);
      const vh = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.floor(vw * dpr) || canvas.height !== Math.floor(vh * dpr)) {
        canvas.width = Math.floor(vw * dpr);
        canvas.height = Math.floor(vh * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, vw, vh);

      const scrollVal = progressRef.current;
      const z = getEffectivePortalZ(scrollVal);

      // 0..0.05: monumental hold | 0.05..0.78: zoom through 'O' | 0.78..1.0: full-screen video world
      const zoomZone = clamp((z - 0.05) / 0.73, 0, 1);
      const plateAlpha = reducedMotion
        ? 1 - smoothstep(0.18, 0.72, z)
        : 1 - smoothstep(0.76, 0.87, z);

      if (plateAlpha > 0.002) {
        ctx.globalAlpha = plateAlpha;

        // 1. Deep Obsidian & Plum Atmospheric Plate (60-30-10 color architecture)
        ctx.fillStyle = '#0D0A0B';
        ctx.fillRect(0, 0, vw, vh);

        const ambGrad = ctx.createRadialGradient(
          vw * 0.5,
          vh * 0.5,
          Math.min(vw, vh) * 0.05,
          vw * 0.5,
          vh * 0.5,
          Math.max(vw, vh) * 0.68
        );
        ambGrad.addColorStop(0, 'rgba(46, 32, 39, 0.52)');
        ambGrad.addColorStop(0.55, 'rgba(20, 15, 17, 0.88)');
        ambGrad.addColorStop(1, 'rgba(13, 10, 11, 1)');
        ctx.fillStyle = ambGrad;
        ctx.fillRect(0, 0, vw, vh);

        // Subtle architectural registration crosshairs
        const gridFade = (1 - smoothstep(0.0, 0.42, zoomZone)) * 0.065;
        if (gridFade > 0.003) {
          ctx.strokeStyle = `rgba(247, 241, 243, ${gridFade})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(vw * 0.08, vh * 0.5);
          ctx.lineTo(vw * 0.92, vh * 0.5);
          ctx.moveTo(vw * 0.5, vh * 0.15);
          ctx.lineTo(vw * 0.5, vh * 0.85);
          ctx.stroke();
        }

        // 2. Dynamic glyph measurement so word fits 84%-90% vw cleanly on every device (320px -> 2560px)
        const word = activePreset.word.toUpperCase();
        const targetIdx = clamp(activePreset.portalLetterIndex, 0, word.length - 1);

        ctx.font = `400 100px "Archivo Black", "Arial Black", Impact, sans-serif`;
        const unitTracking = 3.2;
        let unitTotalW = 0;
        for (let i = 0; i < word.length; i++) {
          unitTotalW += ctx.measureText(word[i]).width;
        }
        unitTotalW += unitTracking * Math.max(0, word.length - 1);

        const widthFraction = vw < 640 ? 0.9 : 0.84;
        const baseFontSize = clamp(
          Math.min((vw * widthFraction) / (unitTotalW / 100), vh * 0.31),
          38,
          340
        );

        ctx.font = `400 ${baseFontSize}px "Archivo Black", "Arial Black", Impact, sans-serif`;
        ctx.textBaseline = 'alphabetic';

        const tracking = baseFontSize * 0.032;
        const glyphWidths: number[] = [];
        let totalW = 0;
        for (let i = 0; i < word.length; i++) {
          const w = ctx.measureText(word[i]).width;
          glyphWidths.push(w);
          totalW += w;
        }
        totalW += tracking * Math.max(0, word.length - 1);

        const oMetrics = ctx.measureText('O');
        const oAscent = oMetrics.actualBoundingBoxAscent || baseFontSize * 0.74;
        const oDescent = oMetrics.actualBoundingBoxDescent || 0;
        const oHeight = oAscent + oDescent;
        const baselineY = (oAscent - oDescent) * 0.5;

        const wordStartX = -totalW * 0.5;
        let prefixW = 0;
        for (let j = 0; j < targetIdx; j++) {
          prefixW += glyphWidths[j] + tracking;
        }
        const oWidth = glyphWidths[targetIdx] || baseFontSize * 0.8;
        const oCenterXRel = wordStartX + prefixW + oWidth * 0.5;

        // Optical exponential camera zoom scaled to clear the full viewport diagonal
        const halfDiag = Math.hypot(vw * 0.5, vh * 0.5);
        const maxScale = Math.max(54, (halfDiag / Math.max(10, oWidth * 0.37)) * 1.28);

        const scale = reducedMotion
          ? 1 + zoomZone * 0.22
          : Math.pow(maxScale, Math.pow(zoomZone, 1.32));

        const panT = smoothstep(0.0, 0.36, zoomZone);

        // 3. Punch out Video-Inside-Typography Stencil (destination-out)
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'destination-out';

        ctx.translate(vw * 0.5, vh * 0.5);
        ctx.scale(scale, scale);
        ctx.translate(-oCenterXRel * panT, 0);

        let cursorX = wordStartX;
        for (let i = 0; i < word.length; i++) {
          ctx.fillStyle = '#000000';
          ctx.fillText(word[i], cursorX, baselineY);
          cursorX += glyphWidths[i] + tracking;
        }

        // 4. Seamless radial aperture dissolution inside the 'O' counter (zero double-ring artifact!)
        const bloom = reducedMotion ? 0 : smoothstep(0.08, 0.42, zoomZone);
        if (bloom > 0.002) {
          const rx = oWidth * 0.37;
          const ry = oHeight * 0.41;
          ctx.save();
          ctx.translate(oCenterXRel, 0);
          ctx.scale(rx, ry);
          const rad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          rad.addColorStop(0, `rgba(0, 0, 0, ${Math.min(1, bloom * 1.35)})`);
          rad.addColorStop(0.65, `rgba(0, 0, 0, ${bloom})`);
          rad.addColorStop(1, `rgba(0, 0, 0, ${bloom * 0.95})`);
          ctx.fillStyle = rad;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // 5. Crisp Glass-Bevel Contour Hairline around letters + Luminous Portal Rim
        const bevelFade = (1 - smoothstep(0.45, 0.72, zoomZone)) * plateAlpha;
        if (bevelFade > 0.01) {
          ctx.save();
          ctx.translate(vw * 0.5, vh * 0.5);
          ctx.scale(scale, scale);
          ctx.translate(-oCenterXRel * panT, 0);

          const bevelGrad = ctx.createLinearGradient(wordStartX, -oHeight * 0.5, -wordStartX, oHeight * 0.5);
          bevelGrad.addColorStop(0, `rgba(255, 107, 139, ${0.42 * bevelFade})`);
          bevelGrad.addColorStop(0.5, `rgba(247, 241, 243, ${0.28 * bevelFade})`);
          bevelGrad.addColorStop(1, `rgba(251, 191, 36, ${0.42 * bevelFade})`);

          ctx.strokeStyle = bevelGrad;
          ctx.lineWidth = 1.25 / scale;

          // Fade inner counter stroke of 'O' as bloom opens so the center stays 100% clear
          let strokeCursorX = wordStartX;
          for (let i = 0; i < word.length; i++) {
            if (i === targetIdx && bloom > 0.15) {
              ctx.save();
              ctx.globalAlpha = Math.max(0, 1 - bloom * 1.5);
              ctx.strokeText(word[i], strokeCursorX, baselineY);
              ctx.restore();
            } else {
              ctx.strokeText(word[i], strokeCursorX, baselineY);
            }
            strokeCursorX += glyphWidths[i] + tracking;
          }
          ctx.restore();
        }
      }

      ctx.restore();

      if (!cancelled) {
        rafId = requestAnimationFrame(drawPortalMask);
      }
    };

    rafId = requestAnimationFrame(drawPortalMask);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [activePreset, mode, reducedMotion]);

  const z = getEffectivePortalZ(rawP);
  const outerHudOpacity = clamp(1 - smoothstep(0.04, 0.24, z), 0, 1);
  const innerWorldOpacity = smoothstep(0.7, 0.88, z);
  // Subtle caustic screen boost inside letters when unzoomed, tapering gently as full-screen video opens
  const causticOverlayOpacity = reducedMotion ? 0.22 : 0.42 - smoothstep(0.2, 0.78, z) * 0.3;

  const opticalScaleDisplay = reducedMotion
    ? (1 + clamp((z - 0.05) / 0.73, 0, 1) * 0.22).toFixed(2)
    : Math.pow(54, Math.pow(clamp((z - 0.05) / 0.73, 0, 1), 1.32)).toFixed(1);

  const handleAutoDive = () => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const absoluteTop = window.scrollY + rect.top;
    const targetY = absoluteTop + sectionRef.current.offsetHeight * 0.72;
    scrollToSection(targetY);
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative w-full bg-[#0D0A0B] ${
        mode === 'forward' ? 'h-[330vh]' : 'h-[260vh]'
      }`}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* LAYER 0: Living Video + Screen-Blended Caustic Shader so EVERY letter shimmers */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#140F11]">
          <ShaderGradientCanvas
            intensity={1.2}
            variant={activeIdx % 2 === 0 ? 'rose-amber' : 'molten-gold'}
            className="absolute inset-0"
          />
          <video
            ref={videoRef}
            key={activePreset.videoUrl}
            src={activePreset.videoUrl}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover opacity-90 transition-opacity duration-700"
            style={{
              transform: `scale(${1.08 - z * 0.08})`,
            }}
          />
          {/* Luminous screen-blended caustic pass ensures outer letters (B, D) glow richly even over dark video frames */}
          <div
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{ opacity: causticOverlayOpacity }}
          >
            <ShaderGradientCanvas
              intensity={1.1}
              variant={activeIdx % 2 === 0 ? 'rose-amber' : 'molten-gold'}
            />
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(13,10,11,0.06) 0%, rgba(13,10,11,0.54) 100%)',
            }}
          />
        </div>

        {/* LAYER 1: Three.js Peripheral Sculptural Depth (z-[1], strictly pointer-events-none, behind text) */}
        <ThreeSculptureStage
          progress={z}
          mode={mode === 'reverse' ? 'finale-monolith' : 'peripheral-rings'}
        />

        {/* LAYER 2: Retina Vector Typography Knock-out Portal Plate (z-[5]) */}
        <canvas
          ref={canvasRef}
          aria-label={`Monumental ${activePreset.word} typography with looping video playing inside the letters`}
          className="pointer-events-none absolute inset-0 z-[5] block h-full w-full"
        />

        {/* LAYER 3: Outer Typography Stage Editorial Framing (z-10) */}
        <div
          style={{
            opacity: outerHudOpacity,
            transform: `translate3d(0, ${mode === 'forward' ? -z * 48 : z * 32}px, 0)`,
            pointerEvents: outerHudOpacity > 0.35 ? 'auto' : 'none',
          }}
          className="absolute inset-0 z-10 flex flex-col justify-between px-5 pt-20 pb-7 sm:px-10 sm:pt-24 sm:pb-10"
        >
          <div className="mx-auto flex w-full max-w-7xl items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF6B8B] shadow-[0_0_10px_#FF6B8B]" />
                <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FBBF24] uppercase">
                  {closingEditorial ? closingEditorial.eyebrow : activePreset.label}
                </span>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-[#A997A0] sm:text-sm">
                {closingEditorial ? closingEditorial.subcopy : activePreset.subtitle}
              </p>
            </div>

            <div className="hidden text-right sm:block">
              <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#A997A0] uppercase">
                {activePreset.coordinates}
              </div>
              <div className="font-mono-tech mt-1 text-[11px] text-[#F7F1F3]/80">
                PORTAL GLYPH:{' '}
                <span className="text-[#FF6B8B]">
                  &ldquo;{activePreset.word[activePreset.portalLetterIndex]}&rdquo;
                </span>{' '}
                [{activePreset.portalLetterIndex + 1}/{activePreset.word.length}]
              </div>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            {allowPresetSwitch ? (
              <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/10 bg-[#140F11]/85 p-1.5 backdrop-blur-md sm:gap-2">
                <span className="font-mono-tech hidden px-2.5 text-[10px] tracking-[0.18em] text-[#A997A0] uppercase sm:inline">
                  Portal Word
                </span>
                {presets.map((preset, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`font-mono-tech cursor-pointer rounded-full px-3 py-1 text-[11px] tracking-[0.14em] uppercase transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24] font-medium text-[#0D0A0B] shadow-[0_0_20px_rgba(255,107,139,0.35)]'
                          : 'text-[#F7F1F3]/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {preset.word}
                    </button>
                  );
                })}
              </div>
            ) : closingEditorial ? (
              <div className="max-w-xl">
                <h2 className="font-editorial text-2xl italic text-[#F7F1F3] sm:text-4xl">
                  {closingEditorial.headline}
                </h2>
              </div>
            ) : (
              <div />
            )}

            {mode === 'forward' ? (
              <div className="flex items-center gap-3 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={handleAutoDive}
                  className="group flex cursor-pointer items-center gap-2.5 rounded-full border border-[#FF6B8B]/40 bg-[#22181D]/85 px-4 py-2 text-xs font-medium text-[#F7F1F3] backdrop-blur-md transition-all hover:border-[#FBBF24] hover:bg-[#2E2027]"
                >
                  <Play className="h-3.5 w-3.5 fill-[#FF6B8B] text-[#FF6B8B] transition-transform group-hover:scale-110" />
                  <span>Dive Through &ldquo;O&rdquo;</span>
                </button>
                <div className="hidden items-center gap-2 text-xs text-[#A997A0] md:flex">
                  <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase">
                    Scroll to Expand Mask
                  </span>
                  <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#FBBF24]" />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => scrollToSection(0)}
                className="font-mono-tech cursor-pointer rounded-full border border-white/15 bg-[#22181D]/85 px-4 py-2 text-[11px] tracking-[0.18em] text-[#F7F1F3] uppercase backdrop-blur-md transition-colors hover:border-[#FF6B8B] hover:text-[#FBBF24]"
              >
                Return to Origin ↑
              </button>
            )}
          </div>
        </div>

        {/* LAYER 4: Inner Full-Screen Video World Content (emerges AFTER passing through the 'O', z-10) */}
        <motion.div
          style={{
            opacity: innerWorldOpacity,
            transform: `scale(${0.94 + innerWorldOpacity * 0.06})`,
            pointerEvents: innerWorldOpacity > 0.5 ? 'auto' : 'none',
          }}
          className="absolute inset-0 z-10 flex flex-col justify-end px-5 pb-12 sm:px-10 sm:pb-16"
        >
          <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl rounded-2xl border border-white/15 bg-[#0D0A0B]/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#FF6B8B] uppercase">
                  {mode === 'forward'
                    ? 'Inside the Aperture // Full-Screen Scene'
                    : 'Spatial Threshold // Pre-Convergence'}
                </span>
              </div>
              <h2 className="font-editorial text-3xl leading-[1.08] text-white sm:text-5xl">
                {activePreset.innerWorldTitle}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F7F1F3]/80 sm:text-base">
                {activePreset.innerWorldCaption}
              </p>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#0D0A0B]/65 px-4 py-3 backdrop-blur-md">
              <div className="font-mono-tech text-[10px] tracking-[0.2em] text-[#A997A0] uppercase">
                Portal Telemetry
              </div>
              <div className="font-mono-tech mt-1 flex items-center gap-4 text-xs text-white">
                <span>
                  SCALE <strong className="text-[#FBBF24]">{opticalScaleDisplay}x</strong>
                </span>
                <span className="text-white/25">|</span>
                <span>
                  MASK <strong className="text-[#FF6B8B]">OPEN</strong>
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Subtle Right-Edge Vertical Optical Zoom Meter */}
        <div className="pointer-events-none absolute top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col items-center gap-2 sm:flex">
          <span className="font-mono-tech text-[9px] tracking-[0.2em] text-[#A997A0] uppercase [writing-mode:vertical-rl]">
            {mode === 'forward' ? 'Zoom' : 'Converge'}
          </span>
          <div className="relative h-24 w-[2px] overflow-hidden rounded-full bg-white/15">
            <div
              className="w-full rounded-full bg-gradient-to-b from-[#FF6B8B] to-[#FBBF24]"
              style={{ height: `${Math.round(z * 100)}%` }}
            />
          </div>
          <span className="font-mono-tech text-[10px] text-[#FBBF24]">
            {Math.round(z * 100)}%
          </span>
        </div>
      </div>
    </section>
  );
};
