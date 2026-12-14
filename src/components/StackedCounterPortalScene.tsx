import React, { useEffect, useRef, useState } from 'react';
import { useScroll, useSpring, useMotionValueEvent } from 'motion/react';
import { MOLTEN_COUNTER_VIDEO } from '@/data/scenes';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

interface ParticleNode {
  seedX: number;
  seedY: number;
  targetX: number;
  targetY: number;
  radius: number;
  hueType: 'rose' | 'amber';
}

export const StackedCounterPortalScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { reducedMotion } = useReducedMotionPref();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothP = useSpring(scrollYProgress, {
    stiffness: 105,
    damping: 26,
    mass: 0.24,
  });

  const pRef = useRef(0);
  const [uiProgress, setUiProgress] = useState(0);

  useMotionValueEvent(smoothP, 'change', (v) => {
    pRef.current = v;
    setUiProgress(v);
  });

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (reducedMotion) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [reducedMotion]);

  useEffect(() => {
    const nodes: ParticleNode[] = Array.from({ length: 44 }, (_, i) => {
      const angle = (i / 44) * Math.PI * 2;
      const ring = i % 2 === 0 ? 0.34 : 0.44;
      return {
        seedX: ((Math.sin(i * 19.7) + 1) * 0.5) * 1.2 - 0.1,
        seedY: ((Math.cos(i * 31.3) + 1) * 0.5) * 1.2 - 0.1,
        targetX: 0.5 + Math.cos(angle) * ring,
        targetY: 0.5 + Math.sin(angle) * (ring * 0.68),
        radius: 1.3 + (i % 3) * 0.8,
        hueType: i % 3 === 0 ? 'rose' : 'amber',
      };
    });

    let rafId = 0;
    let cancelled = false;

    const render = () => {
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

      const p = clamp(pRef.current, 0, 1);

      const alignT = smoothstep(0.0, 0.4, p);
      const zoomT = clamp((p - 0.4) / 0.45, 0, 1);
      const plateAlpha = reducedMotion
        ? 1 - smoothstep(0.5, 0.86, p)
        : 1 - smoothstep(0.78, 0.9, p);

      if (plateAlpha > 0.002) {
        ctx.globalAlpha = plateAlpha;

        ctx.fillStyle = '#140F11';
        ctx.fillRect(0, 0, vw, vh);

        const glow = ctx.createRadialGradient(
          vw * 0.5,
          vh * 0.5,
          10,
          vw * 0.5,
          vh * 0.5,
          Math.max(vw, vh) * 0.62
        );
        glow.addColorStop(0, 'rgba(34, 24, 29, 0.72)');
        glow.addColorStop(1, 'rgba(13, 10, 11, 0.98)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, vw, vh);

        // Particle Constellation Regeneration
        const constellationFade =
          smoothstep(0.02, 0.25, p) * (1 - smoothstep(0.55, 0.8, p));
        if (constellationFade > 0.01) {
          const pts = nodes.map((n) => ({
            x: (n.seedX + (n.targetX - n.seedX) * alignT) * vw,
            y: (n.seedY + (n.targetY - n.seedY) * alignT) * vh,
            r: n.radius,
            hueType: n.hueType,
          }));

          ctx.lineWidth = 0.8;
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i];
            const b = pts[(i + 1) % pts.length];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < Math.min(vw, vh) * 0.26) {
              ctx.strokeStyle = `rgba(251, 191, 36, ${constellationFade * 0.24 * alignT})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }

          for (const pt of pts) {
            ctx.fillStyle =
              pt.hueType === 'rose'
                ? `rgba(255, 107, 139, ${constellationFade * 0.75})`
                : `rgba(251, 191, 36, ${constellationFade * 0.82})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 3-Deck Stacked Typography ("OBJECTS OF" / "CURIOSITY" / "AND RHYTHM")
        const centerWord = 'CURIOSITY';
        const topWord = 'OBJECTS OF';
        const botWord = 'AND RHYTHM';

        ctx.font = `400 100px "Archivo Black", "Arial Black", Impact, sans-serif`;
        const refW = ctx.measureText(botWord).width * 1.06;
        const fontSize = clamp(
          Math.min((vw * (vw < 640 ? 0.9 : 0.78)) / (refW / 100), vh * 0.17),
          28,
          170
        );

        ctx.font = `400 ${fontSize}px "Archivo Black", "Arial Black", Impact, sans-serif`;
        ctx.textBaseline = 'alphabetic';

        const oMetrics = ctx.measureText('O');
        const oAscent = oMetrics.actualBoundingBoxAscent || fontSize * 0.74;
        const oDescent = oMetrics.actualBoundingBoxDescent || 0;
        const oHeight = oAscent + oDescent;
        const baselineY = (oAscent - oDescent) * 0.5;

        const preO = ctx.measureText('CURI').width;
        const oWidth = ctx.measureText('O').width;
        const fullCenterW = ctx.measureText(centerWord).width;
        const oOffsetRel = -fullCenterW * 0.5 + preO + oWidth * 0.5;

        const halfDiag = Math.hypot(vw * 0.5, vh * 0.5);
        const maxScale = Math.max(50, (halfDiag / Math.max(10, oWidth * 0.36)) * 1.3);
        const scale = reducedMotion
          ? 1 + zoomT * 0.2
          : Math.pow(maxScale, Math.pow(zoomT, 1.35));

        const lateralSlide = reducedMotion ? 0 : (1 - alignT) * (vw * 0.24);
        const rowGap = fontSize * 1.08 + zoomT * fontSize * 1.4;
        const pivotLock = smoothstep(0.0, 0.35, zoomT);

        const topW = ctx.measureText(topWord).width;
        const botW = ctx.measureText(botWord).width;

        ctx.save();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'destination-out';

        ctx.translate(vw * 0.5, vh * 0.5);
        ctx.scale(scale, scale);
        ctx.translate(-oOffsetRel * pivotLock, 0);

        ctx.fillStyle = '#000000';
        ctx.fillText(topWord, -topW * 0.5 - lateralSlide, baselineY - rowGap);
        ctx.fillText(centerWord, -fullCenterW * 0.5 + lateralSlide * 0.85, baselineY);
        ctx.fillText(botWord, -botW * 0.5 - lateralSlide * 1.1, baselineY + rowGap);

        // Seamless radial bloom dissolution inside CURIOSITY's central 'O'
        const bloom = reducedMotion ? 0 : smoothstep(0.06, 0.42, zoomT);
        if (bloom > 0.002) {
          const rx = oWidth * 0.38;
          const ry = oHeight * 0.42;
          ctx.save();
          ctx.translate(oOffsetRel + lateralSlide * 0.85 * (1 - pivotLock), 0);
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

        // Subtle warm-amber bevel contour around the three kinetic rows
        const bevelAlpha = (1 - smoothstep(0.18, 0.48, zoomT)) * 0.32 * plateAlpha;
        if (bevelAlpha > 0.01) {
          ctx.save();
          ctx.translate(vw * 0.5, vh * 0.5);
          ctx.scale(scale, scale);
          ctx.translate(-oOffsetRel * pivotLock, 0);
          ctx.strokeStyle = `rgba(251, 191, 36, ${bevelAlpha})`;
          ctx.lineWidth = 1.1 / scale;
          ctx.strokeText(topWord, -topW * 0.5 - lateralSlide, baselineY - rowGap);
          ctx.strokeText(centerWord, -fullCenterW * 0.5 + lateralSlide * 0.85, baselineY);
          ctx.strokeText(botWord, -botW * 0.5 - lateralSlide * 1.1, baselineY + rowGap);
          ctx.restore();
        }
      }

      ctx.restore();

      if (!cancelled) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const headerOpacity = clamp(1 - smoothstep(0.36, 0.56, uiProgress), 0, 1);
  const revealCardOpacity = smoothstep(0.74, 0.9, uiProgress);
  const causticBoost = reducedMotion ? 0.2 : 0.36 - smoothstep(0.45, 0.85, uiProgress) * 0.24;

  return (
    <section id="scene-02" ref={sectionRef} className="relative h-[270vh] w-full bg-[#140F11]">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Background Molten Gold Video + Caustic Screen Layer */}
        <div className="absolute inset-0 z-0 bg-[#140F11]">
          <ShaderGradientCanvas variant="molten-gold" intensity={1.15} className="absolute inset-0" />
          <video
            ref={videoRef}
            src={MOLTEN_COUNTER_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover opacity-90"
          />
          <div
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{ opacity: causticBoost }}
          >
            <ShaderGradientCanvas variant="molten-gold" intensity={1.05} />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0A0B]/70 via-transparent to-[#0D0A0B]/55" />
        </div>

        {/* Retina Stencil + Particle Regeneration Canvas */}
        <canvas
          ref={canvasRef}
          aria-label="Stacked kinetic typography OBJECTS OF CURIOSITY AND RHYTHM with molten gold video inside the letters"
          className="pointer-events-none absolute inset-0 z-[5] block h-full w-full"
        />

        {/* Editorial Top Label */}
        <div
          style={{ opacity: headerOpacity }}
          className="pointer-events-none absolute inset-x-0 top-20 z-10 mx-auto flex max-w-7xl items-center justify-between px-5 sm:top-24 sm:px-10"
        >
          <div>
            <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FBBF24] uppercase">
              Scene 02 // Form Studies &amp; Particle Regeneration
            </span>
            <p className="mt-1 text-xs text-[#A997A0] sm:text-sm">
              Opposing horizontal strata converge until the central counter-form unlocks.
            </p>
          </div>
          <div className="font-mono-tech hidden text-right text-[10px] tracking-[0.18em] text-[#FF6B8B] uppercase sm:block">
            LATERAL LOCK: {Math.round(smoothstep(0, 0.4, uiProgress) * 100)}%
          </div>
        </div>

        {/* Emergent Inner Molten Chamber Caption */}
        <div
          style={{
            opacity: revealCardOpacity,
            transform: `translate3d(0, ${(1 - revealCardOpacity) * 28}px, 0)`,
          }}
          className="pointer-events-none absolute inset-x-0 bottom-14 z-10 mx-auto max-w-7xl px-5 sm:px-10"
        >
          <div className="max-w-xl rounded-2xl border border-[#FBBF24]/25 bg-[#0D0A0B]/65 p-6 backdrop-blur-xl sm:p-8">
            <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#FBBF24] uppercase">
              Material Stories // Molten Equilibrium
            </span>
            <h3 className="font-editorial mt-2 text-3xl italic text-white sm:text-4xl">
              &ldquo;Objects of curiosity. Fragments of expression.&rdquo;
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F7F1F3]/80">
              Particles organize along unseen harmonic vectors before surrendering the frame to pure
              suspended pigment.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
