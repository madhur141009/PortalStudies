import obsidianTorusImg from '@/assets/obsidian-torus-sculpture.jpg';
import amberPrismImg from '@/assets/amber-prism-artifact.jpg';

export interface PortalPreset {
  id: string;
  word: string;
  portalLetterIndex: number; // Exact index of the 'O' glyph the camera flies through
  label: string;
  subtitle: string;
  innerWorldTitle: string;
  innerWorldCaption: string;
  videoUrl: string;
  posterGradient: [string, string, string];
  coordinates: string;
}

export const PORTAL_PRESETS: PortalPreset[] = [
  {
    id: 'beyond',
    word: 'BEYOND',
    portalLetterIndex: 3, // B-E-Y-[O]-N-D
    label: 'Fragment No. 01 // Spatial Explorations',
    subtitle: 'An exploration of form, dimension and visual rhythm.',
    innerWorldTitle: 'Beyond the boundaries of ordinary perception.',
    innerWorldCaption:
      'Light refracts across translucent geometry as letterforms dissolve into habitable depth.',
    videoUrl: 'https://videos.pexels.com/video-files/30879511/13203421_3840_2160_30fps.mp4',
    posterGradient: ['#FF6B8B', '#FBBF24', '#22181D'],
    coordinates: 'AXIS 04.88 // APERTURE O-03',
  },
  {
    id: 'portal',
    word: 'PORTAL',
    portalLetterIndex: 1, // P-[O]-R-T-A-L
    label: 'Fragment No. 02 // Beyond Dimensions',
    subtitle: 'Somewhere between imagination and structure.',
    innerWorldTitle: 'Architectural thresholds rendered in liquid chrome.',
    innerWorldCaption:
      'Subdivided metallic planes fold inward, transforming typographic masks into spatial chambers.',
    videoUrl: 'https://videos.pexels.com/video-files/20537244/20537244-uhd_3840_2160_30fps.mp4',
    posterGradient: ['#FBBF24', '#FF6B8B', '#2E2027'],
    coordinates: 'AXIS 01.42 // APERTURE O-01',
  },
  {
    id: 'form',
    word: 'FORM',
    portalLetterIndex: 1, // F-[O]-R-M
    label: 'Fragment No. 03 // Form Studies',
    subtitle: 'Objects of curiosity. Fragments of expression.',
    innerWorldTitle: 'Crystalline equilibrium suspended in obsidian stillness.',
    innerWorldCaption:
      'Pure typographic mass gives way to luminous mineral facets and quiet atmospheric drift.',
    videoUrl: 'https://videos.pexels.com/video-files/29836207/12813479_1920_1080_30fps.mp4',
    posterGradient: ['#FF6B8B', '#2E2027', '#FBBF24'],
    coordinates: 'AXIS 09.15 // APERTURE O-01',
  },
  {
    id: 'motion',
    word: 'MOTION',
    portalLetterIndex: 4, // M-O-T-I-[O]-N
    label: 'Fragment No. 04 // Visual Experiments',
    subtitle: 'Fluid pigments suspended inside sculptural contours.',
    innerWorldTitle: 'Kinetic currents emerging from dark matter.',
    innerWorldCaption:
      'Every scroll increment expands the counter-form until surface tension surrenders to motion.',
    videoUrl: 'https://videos.pexels.com/video-files/4027482/4027482-hd_1920_1080_25fps.mp4',
    posterGradient: ['#FBBF24', '#22181D', '#FF6B8B'],
    coordinates: 'AXIS 07.60 // APERTURE O-04',
  },
];

export const MOLTEN_COUNTER_VIDEO =
  'https://videos.pexels.com/video-files/3971164/3971164-hd_1920_1080_25fps.mp4';

export const FINALE_PORTAL_VIDEO =
  'https://videos.pexels.com/video-files/20537244/20537244-uhd_3840_2160_30fps.mp4';

export const LIQUID_LAB_VIDEO =
  'https://videos.pexels.com/video-files/11073551/11073551-hd_1920_1080_24fps.mp4';

export interface KeepsakeItem {
  id: string;
  numeral: string;
  tag: string;
  title: string;
  description: string;
  image: string;
  videoUrl: string;
  materialSpec: string;
  accent: string;
}

export const KEEPSAKE_ITEMS: KeepsakeItem[] = [
  {
    id: 'artifact-01',
    numeral: '01',
    tag: 'Material Stories',
    title: 'Obsidian Torus Relic',
    description:
      'Refractive borosilicate curvature paired with rose-coral caustic dispersion in zero gravity.',
    image: obsidianTorusImg,
    videoUrl: 'https://videos.pexels.com/video-files/30879511/13203421_3840_2160_30fps.mp4',
    materialSpec: 'IOR 1.54 // SPECULAR FOIL',
    accent: '#FF6B8B',
  },
  {
    id: 'artifact-02',
    numeral: '02',
    tag: 'The Object Archive',
    title: 'Amber Prism Monolith',
    description:
      'Suspended warm-amber rings and frosted architectural plates capturing slow volumetric light.',
    image: amberPrismImg,
    videoUrl: 'https://videos.pexels.com/video-files/3971164/3971164-hd_1920_1080_25fps.mp4',
    materialSpec: 'AU-79 // HOLOGRAPHIC MATRIX',
    accent: '#FBBF24',
  },
  {
    id: 'artifact-03',
    numeral: '03',
    tag: 'Digital Keepsakes',
    title: 'Chromatic Subdivision',
    description:
      'Iterative geometric tessellations reflecting ambient plum-espresso shadows and iridescent edges.',
    image: obsidianTorusImg,
    videoUrl: 'https://videos.pexels.com/video-files/20537244/20537244-uhd_3840_2160_30fps.mp4',
    materialSpec: 'MESH 08 // IRIDESCENT LAMINA',
    accent: '#FF6B8B',
  },
];

export interface SceneNavEntry {
  id: string;
  index: string;
  label: string;
  mechanism: string;
}

export const SCENE_NAV: SceneNavEntry[] = [
  {
    id: 'scene-01',
    index: '01',
    label: 'Spatial Explorations',
    mechanism: 'Primary O-Aperture Portal Zoom',
  },
  {
    id: 'scene-02',
    index: '02',
    label: 'Form Studies',
    mechanism: 'Counter-Parallax & Particle Assembly',
  },
  {
    id: 'scene-03',
    index: '03',
    label: 'Digital Keepsakes',
    mechanism: 'Holographic Foil & 3D Flip Archive',
  },
  {
    id: 'scene-04',
    index: '04',
    label: 'Visual Experiments',
    mechanism: 'Liquid Cursor Video-Type Reveal',
  },
  {
    id: 'scene-05',
    index: '05',
    label: 'Final Impressions',
    mechanism: 'Reverse Portal Convergence',
  },
];
