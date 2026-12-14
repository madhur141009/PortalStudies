import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Rotate3D } from 'lucide-react';
import { KEEPSAKE_ITEMS, KeepsakeItem } from '@/data/scenes';
import { ShaderGradientCanvas } from '@/components/ShaderGradientCanvas';
import { useReducedMotionPref } from '@/hooks/useReducedMotion';

const KeepsakeMonolith: React.FC<{
  item: KeepsakeItem;
  index: number;
  reducedMotion: boolean;
}> = ({ item, index, reducedMotion }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [flipped, setFlipped] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rx = (0.5 - py) * 18;
    const ry = (px - 0.5) * 20;
    const hyp = Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 1.6);

    cardRef.current.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    cardRef.current.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    cardRef.current.style.setProperty('--hyp', `${hyp.toFixed(2)}`);
  };

  const handlePointerLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--mx', '50%');
    cardRef.current.style.setProperty('--my', '50%');
    cardRef.current.style.setProperty('--rx', '0deg');
    cardRef.current.style.setProperty('--ry', '0deg');
    cardRef.current.style.setProperty('--hyp', '0.25');
  };

  // Asymmetric museum elevation offsets
  const offsetClass =
    index === 1 ? 'md:mt-20' : index === 2 ? 'md:mt-8' : 'md:mt-0';

  return (
    <div className={`group relative ${offsetClass}`}>
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => setFlipped((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((prev) => !prev);
          }
        }}
        aria-label={`${item.title} holographic keepsake. Activate to flip 3D object plane.`}
        className="holo-card relative h-[430px] w-full cursor-pointer select-none sm:h-[470px]"
      >
        <div
          className="relative h-full w-full transition-transform duration-700"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          }}
        >
          {/* FRONT FACE: Bespoke 3D Sculpture + Pokémon Holographic Foil CSS */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#22181D] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
            style={{ backfaceVisibility: 'hidden' }}
          >
            {/* Sculpture Artwork */}
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0A0B] via-[#0D0A0B]/35 to-[#0D0A0B]/45" />

            {/* Iridescent Holographic Foil + Specular Glare Layers */}
            <div className="holo-foil-layer pointer-events-none absolute inset-0 rounded-2xl" />
            <div className="holo-glare-layer pointer-events-none absolute inset-0 rounded-2xl" />

            {/* Top Editorial Metadata */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-mono-tech rounded-full border border-white/15 bg-[#0D0A0B]/65 px-3 py-1 text-[10px] tracking-[0.2em] text-[#FBBF24] uppercase backdrop-blur-md">
                {item.tag}
              </span>
              <span className="font-mono-tech flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0D0A0B]/65 px-2.5 py-1 text-[10px] text-[#F7F1F3]/80 backdrop-blur-md">
                <Rotate3D className="h-3 w-3 text-[#FF6B8B]" />
                3D Flip
              </span>
            </div>

            {/* Bottom Description */}
            <div className="relative z-10 space-y-2">
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#FF6B8B] uppercase">
                {item.materialSpec}
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-editorial text-3xl text-white sm:text-4xl">{item.title}</h3>
                <span className="font-portal text-2xl text-white/30">{item.numeral}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#F7F1F3]/80 sm:text-sm">
                {item.description}
              </p>
            </div>
          </div>

          {/* BACK FACE (180° 3D Flip): Miniature Video-Inside-Typography Numeral Specimen */}
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#FF6B8B]/35 bg-[#140F11] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.75)]"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            {/* Live Looping Video clipped through SVG Numeral Stencil */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0D0A0B]">
              <video
                src={item.videoUrl}
                autoPlay={!reducedMotion}
                loop
                muted
                playsInline
                preload="metadata"
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* SVG Knock-out Mask so video plays strictly inside the giant numeral */}
              <svg
                viewBox="0 0 300 220"
                preserveAspectRatio="xMidYMid slice"
                className="relative z-10 h-full w-full"
              >
                <defs>
                  <mask id={`numeral-mask-${item.id}`}>
                    <rect width="300" height="220" fill="white" />
                    <text
                      x="150"
                      y="162"
                      textAnchor="middle"
                      fill="black"
                      fontFamily="Archivo Black, Arial Black, sans-serif"
                      fontSize="152"
                    >
                      {item.numeral}
                    </text>
                  </mask>
                </defs>
                <rect
                  width="300"
                  height="220"
                  fill="#0D0A0B"
                  mask={`url(#numeral-mask-${item.id})`}
                />
              </svg>
            </div>

            <div className="mt-5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#FBBF24] uppercase">
                  Reverse Stencil Specimen
                </span>
                <span className="font-mono-tech text-[10px] text-[#FF6B8B] uppercase">
                  Click to Flip Back
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#A997A0]">
                Live motion light isolated inside sculptural counter-forms — miniature study for
                the primary portal architecture.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const HolographicKeepsakeScene: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { reducedMotion } = useReducedMotionPref();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const bgWordX = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <section
      id="scene-03"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0D0A0B] py-24 sm:py-32"
    >
      {/* Ambient Plum-Mist ShaderGradient */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-45">
        <ShaderGradientCanvas variant="plum-mist" intensity={0.85} />
      </div>

      {/* Monumental Outlined Background Typography */}
      <motion.div
        aria-hidden="true"
        style={{ x: reducedMotion ? 0 : bgWordX }}
        className="font-portal pointer-events-none absolute top-16 left-0 z-[1] whitespace-nowrap text-[18vw] leading-none text-transparent opacity-15 select-none"
      >
        <span style={{ WebkitTextStroke: '1px rgba(255,107,139,0.45)' }}>ARCHIVE</span>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-10">
        {/* Asymmetric Editorial Header */}
        <div className="mb-14 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FBBF24]" />
              <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#FBBF24] uppercase">
                Scene 03 // The Object Archive &amp; Digital Keepsakes
              </span>
            </div>
            <h2 className="font-editorial mt-3 text-4xl leading-[1.06] text-white sm:text-6xl">
              Iridescent keepsakes suspended between{' '}
              <span className="italic text-[#FF6B8B]">surface</span> and{' '}
              <span className="italic text-[#FBBF24]">aperture</span>.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#A997A0]">
            Glide across each monolith to refract holographic foil layers, or click any artifact to
            flip 180° into its live video-masked numeral stencil.
          </p>
        </div>

        {/* 3 Asymmetric Holographic + 3D Flip Monoliths */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-10">
          {KEEPSAKE_ITEMS.map((item, idx) => (
            <KeepsakeMonolith
              key={item.id}
              item={item}
              index={idx}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
