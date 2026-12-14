import { ReducedMotionProvider } from '@/hooks/useReducedMotion';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { Navigation } from '@/components/Navigation';
import { VideoTypographyPortal } from '@/components/VideoTypographyPortal';
import { StackedCounterPortalScene } from '@/components/StackedCounterPortalScene';
import { HolographicKeepsakeScene } from '@/components/HolographicKeepsakeScene';
import { LiquidCursorPortalLab } from '@/components/LiquidCursorPortalLab';
import { SceneTransition } from '@/components/SceneTransition';
import { EditorialFooter } from '@/components/EditorialFooter';
import { FINALE_PORTAL_VIDEO, PORTAL_PRESETS, PortalPreset } from '@/data/scenes';

const FINALE_PRESETS: PortalPreset[] = [
  {
    id: 'echoes-finale',
    word: 'ECHOES',
    portalLetterIndex: 3, // E-C-H-[O]-E-S
    label: 'Scene 05 // Final Impressions',
    subtitle: 'Somewhere between imagination and structure.',
    innerWorldTitle: 'Departing the chamber through the counter-form.',
    innerWorldCaption:
      'Continue scrolling as spatial architecture converges back into sculptural letterforms.',
    videoUrl: FINALE_PORTAL_VIDEO,
    posterGradient: ['#FBBF24', '#FF6B8B', '#140F11'],
    coordinates: 'AXIS 00.00 // CONVERGENCE O-03',
  },
];

export function App() {
  return (
    <ReducedMotionProvider>
      <SmoothScrollProvider>
        <div className="relative min-h-screen w-full overflow-x-clip bg-[#0D0A0B] text-[#F7F1F3]">
          {/* Subtle tactile film grain overlay */}
          <div
            aria-hidden="true"
            className="film-grain pointer-events-none fixed inset-0 z-40 opacity-[0.13] mix-blend-overlay"
          />

          {/* Minimal Editorial Navigation & Scroll Progress */}
          <Navigation />

          <main>
            {/* SCENE 01: Primary Video-Inside-Typography Portal Zoom (Forward through 'O') */}
            <VideoTypographyPortal
              id="scene-01"
              mode="forward"
              presets={PORTAL_PRESETS}
              defaultPresetIndex={0}
              allowPresetSwitch
            />

            {/* TRANSITION 01 -> 02: Glow Energy Wave + Particle Ember Burst */}
            <SceneTransition
              variant="energy-spark-wave"
              codeLabel="Boundary 01 → 02 // Luminous Wave & Spark Dissolution"
              caption="Particles reconstitute into opposing typographic strata"
            />

            {/* SCENE 02: Stacked Counter-Parallax Multi-Line Video Typography + Particle Assembly */}
            <StackedCounterPortalScene />

            {/* TRANSITION 02 -> 03: Organic Torn-Paper / Architectural Clip-Path Strata */}
            <SceneTransition
              variant="organic-clip-strata"
              codeLabel="Boundary 02 → 03 // Layered Strata Reconstruction"
              caption="Plum-espresso planes separate into exhibition depth"
            />

            {/* SCENE 03: Digital Keepsakes — Holographic Foil CSS + 3D Object Flip */}
            <HolographicKeepsakeScene />

            {/* TRANSITION 03 -> 04: Horizontal Scroll-Driven Camera Pan + Glass Shutters */}
            <SceneTransition
              variant="horizontal-glass-shutters"
              codeLabel="Boundary 03 → 04 // Lateral Perspective Pan"
              caption="Glass louvers part toward experimental fluid optics"
            />

            {/* SCENE 04: Experimental Motion Lab — Liquid Cursor Video-Typography Reveal */}
            <LiquidCursorPortalLab />

            {/* TRANSITION 04 -> 05: Expanding Radial Iris + 3D Ring Flythrough */}
            <SceneTransition
              variant="radial-iris-flythrough"
              codeLabel="Boundary 04 → 05 // Radial Aperture Flythrough"
              caption="Entering reverse portal convergence"
            />

            {/* SCENE 05: Reverse Video-Inside-Typography Portal Finale (Pull-out through 'O' of ECHOES) */}
            <VideoTypographyPortal
              id="scene-05"
              mode="reverse"
              presets={FINALE_PRESETS}
              closingEditorial={{
                eyebrow: 'Scene 05 // Final Impressions & The Art of Composition',
                headline: 'Somewhere between imagination and structure, motion settles back into form.',
                subcopy:
                  'The full-bleed chamber recedes cleanly through the central aperture of ECHOES.',
              }}
            />
          </main>

          <EditorialFooter />
        </div>
      </SmoothScrollProvider>
    </ReducedMotionProvider>
  );
}

export default App;
