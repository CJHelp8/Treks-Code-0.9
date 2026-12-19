import type React from 'react';
import {sanitizeSafeImageUrl} from './storage';

export type FreeBoxBackgroundKind = 'none' | 'dots' | 'grid' | 'preset' | 'image';
export type FreeBoxBgSizeMode = 'cover' | 'contain' | 'stretch' | 'custom';
export type FreeBoxBgSizeUnit = '%' | 'px';
export type FreeBoxBgRepeat = 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';

export interface FreeBoxBackgroundPreset {
  id: string;
  label: string;
  description: string;
  lightBackground: string;
  darkBackground: string;
  swatch: string;
  animated?: boolean;
}

export interface CloudSkySettings {
  background: string;
  baseColor: string;
  accentColor: string;
  density: number;
  speed: number;
  size: number;
}

export const DEFAULT_CLOUD_SKY_SETTINGS: CloudSkySettings = {
  background: '#0075FF',
  baseColor: '#B4D2F0',
  accentColor: '#FFFFFF',
  density: 100,
  speed: 64,
  size: 130,
};

export const DEFAULT_CLOUD_SKY_SUNSET_SETTINGS: CloudSkySettings = {
  background: '#23254F',
  baseColor: '#FF8A4C',
  accentColor: '#5B3F63',
  density: 50,
  speed: 50,
  size: 100,
};

export interface SunsetMeadowSettings {
  skyTop: string;
  skyHorizon: string;
  skyGlow: string;
  grass: number;
  flowers: number;
  wind: number;
  cloudSpeed: number;
  dayCycle: boolean;
}

export const DEFAULT_SUNSET_MEADOW_SETTINGS: SunsetMeadowSettings = {
  skyTop: '#E2A8AE',
  skyHorizon: '#F8A68E',
  skyGlow: '#FFCB8C',
  grass: 5,
  flowers: 3.7,
  wind: 7,
  cloudSpeed: 3,
  dayCycle: false,
};

export interface WireTerrainSettings {
  background: string;
  lineColor: string;
  accent: string;
  density: number;
  speed: number;
  relief: number;
  sunSize: number;
  cameraHeight: number;
  hover: number;
}

export const DEFAULT_WIRE_TERRAIN_SETTINGS: WireTerrainSettings = {
  background: '#000000',
  lineColor: '#B12B00',
  accent: '#FF3C00',
  density: 120,
  speed: 100,
  relief: 100,
  sunSize: 100,
  cameraHeight: 94,
  hover: 200,
};

export interface GlobeSettings {
  background: string;
  oceanColor: string;
  dotColor: string;
  outlineColor: string;
  graticuleColor: string;
  fill: 'dots' | 'solid';
  speed: number;
  density: number;
  dotSize: number;
  scale: number;
  direction: 'left' | 'right';
  showGrid: boolean;
  showOutline: boolean;
}

export const DEFAULT_GLOBE_SETTINGS: GlobeSettings = {
  background: '#04070f',
  oceanColor: '#081122',
  dotColor: '#e2f1ff',
  outlineColor: '#38bdf8',
  graticuleColor: '#334155',
  fill: 'dots',
  speed: 2.5,
  density: 7,
  dotSize: 5,
  scale: 9,
  direction: 'right',
  showGrid: true,
  showOutline: true,
};

export interface FreeBoxBackgroundSettings {
  kind: FreeBoxBackgroundKind;
  presetId: string;
  solidColor: string;
  imageDataUrl: string;
  sizeMode: FreeBoxBgSizeMode;
  sizeUnit: FreeBoxBgSizeUnit;
  customWidth: number | null;
  customHeight: number | null;
  repeat: FreeBoxBgRepeat;
  posX: number;
  posY: number;
  opacity: number;
  blur: number;
  brightness: number;
  patternSize: number;
  cloudSky: CloudSkySettings;
  cloudSkySunset: CloudSkySettings;
  sunsetMeadow: SunsetMeadowSettings;
  wireTerrain: WireTerrainSettings;
  globe: GlobeSettings;
}

export const FREE_BOX_BG_STORAGE_KEY = 'treks_free_box_bg_v1';

/**
 * Extensible preset registry for free-box workspace backgrounds.
 * New curated examples can be appended directly here.
 */
export const FREE_BOX_BACKGROUND_PRESETS: FreeBoxBackgroundPreset[] = [
  {
    id: 'cloud-sky',
    label: 'Céu de nuvens',
    description: 'Céu animado em tempo real com nuvens em movimento',
    lightBackground: 'linear-gradient(180deg, #0075FF 0%, #B4D2F0 100%)',
    darkBackground: 'linear-gradient(180deg, #0075FF 0%, #B4D2F0 100%)',
    swatch:
      'radial-gradient(circle at 28% 65%, #ffffff 0%, #ffffff 24%, transparent 45%), radial-gradient(circle at 72% 58%, #ffffff 0%, #e8f3ff 22%, transparent 44%), linear-gradient(180deg, #0075FF 0%, #60a5fa 60%, #B4D2F0 100%)',
    animated: true,
  },
  {
    id: 'cloud-sky-sunset',
    label: 'Pôr do sol (nuvens)',
    description: 'Nuvens ao entardecer com sol baixo e brilho dourado',
    lightBackground: 'linear-gradient(180deg, #23254F 0%, #FF8A4C 100%)',
    darkBackground: 'linear-gradient(180deg, #23254F 0%, #FF8A4C 100%)',
    swatch:
      'radial-gradient(circle at 62% 82%, #fff7e8 0%, #ffba70 18%, transparent 48%), radial-gradient(ellipse at 30% 60%, #5b3f63 0%, transparent 50%), linear-gradient(180deg, #23254F 0%, #6b3b64 55%, #FF8A4C 100%)',
    animated: true,
  },
  {
    id: 'sunset-meadow',
    label: 'Pradaria 3D',
    description: 'Campo voxel ao pôr do sol com grama e flores em 3D',
    lightBackground: 'linear-gradient(180deg, #E2A8AE 0%, #F8A68E 52%, #34500E 53%, #162404 100%)',
    darkBackground: 'linear-gradient(180deg, #E2A8AE 0%, #F8A68E 52%, #34500E 53%, #162404 100%)',
    swatch:
      'radial-gradient(circle at 26% 42%, #fff7e8 0%, #ffcb8c 22%, transparent 44%), linear-gradient(180deg, #E2A8AE 0%, #F8A68E 52%, #647616 53%, #172604 100%)',
    animated: true,
  },
  {
    id: 'wire-terrain',
    label: 'Terreno aramado',
    description: 'Montanhas em malha retrô com sol listrado',
    lightBackground: 'linear-gradient(180deg, #000000 0%, #1a0600 60%, #4d1300 100%)',
    darkBackground: 'linear-gradient(180deg, #000000 0%, #1a0600 60%, #4d1300 100%)',
    swatch:
      'radial-gradient(circle at 50% 48%, #ffd29d 0%, #ff3c00 22%, transparent 48%), linear-gradient(180deg, #000000 0%, #1a0700 58%, #b12b00 100%)',
    animated: true,
  },
  {
    id: 'globe',
    label: 'Globo 3D',
    description: 'Planeta Terra interativo em 3D com continentes',
    lightBackground: 'radial-gradient(circle at 50% 50%, #0d213f 0%, #04070f 75%)',
    darkBackground: 'radial-gradient(circle at 50% 50%, #0d213f 0%, #04070f 75%)',
    swatch:
      'radial-gradient(circle at 50% 50%, #38bdf8 0%, #0c4a6e 32%, #081122 50%, #04070f 76%)',
    animated: true,
  },
  {
    id: 'aurora',
    label: 'Aurora suave',
    description: 'Brilho difuso em azul, ciano e esmeralda',
    lightBackground:
      'radial-gradient(circle at 15% 20%, rgba(56, 189, 248, 0.28), transparent 46%), radial-gradient(circle at 82% 18%, rgba(16, 185, 129, 0.22), transparent 42%), radial-gradient(circle at 52% 88%, rgba(99, 102, 241, 0.2), transparent 50%), linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #ecfeff 100%)',
    darkBackground:
      'radial-gradient(circle at 15% 20%, rgba(56, 189, 248, 0.26), transparent 46%), radial-gradient(circle at 82% 18%, rgba(16, 185, 129, 0.22), transparent 42%), radial-gradient(circle at 52% 88%, rgba(99, 102, 241, 0.24), transparent 50%), linear-gradient(135deg, #090d16 0%, #0f172a 55%, #071922 100%)',
    swatch:
      'linear-gradient(135deg, #38bdf8 0%, #6366f1 52%, #10b981 100%)',
  },
  {
    id: 'midnight',
    label: 'Noite espacial',
    description: 'Fundo escuro minimalista com luz central',
    lightBackground:
      'radial-gradient(ellipse at 50% 0%, rgba(59, 130, 246, 0.18), transparent 55%), linear-gradient(180deg, #e2e8f0 0%, #f1f5f9 100%)',
    darkBackground:
      'radial-gradient(ellipse at 50% 0%, rgba(59, 130, 246, 0.26), transparent 58%), radial-gradient(circle at 85% 85%, rgba(14, 165, 233, 0.14), transparent 45%), linear-gradient(180deg, #05070d 0%, #0b1120 100%)',
    swatch: 'linear-gradient(180deg, #05070d 0%, #1d4ed8 100%)',
  },
  {
    id: 'sunset',
    label: 'Pôr do sol',
    description: 'Tons quentes de âmbar e coral',
    lightBackground:
      'radial-gradient(circle at 20% 80%, rgba(251, 146, 60, 0.28), transparent 48%), radial-gradient(circle at 80% 20%, rgba(244, 63, 94, 0.22), transparent 45%), linear-gradient(135deg, #fff7ed 0%, #fff1f2 100%)',
    darkBackground:
      'radial-gradient(circle at 20% 80%, rgba(251, 146, 60, 0.26), transparent 48%), radial-gradient(circle at 80% 20%, rgba(244, 63, 94, 0.24), transparent 45%), linear-gradient(135deg, #1c1010 0%, #27121e 55%, #171222 100%)',
    swatch: 'linear-gradient(135deg, #fb923c 0%, #f43f5e 100%)',
  },
  {
    id: 'ocean',
    label: 'Oceano',
    description: 'Azul sereno e verde-água',
    lightBackground:
      'radial-gradient(circle at 10% 10%, rgba(14, 165, 233, 0.24), transparent 48%), radial-gradient(circle at 90% 85%, rgba(20, 184, 166, 0.24), transparent 48%), linear-gradient(160deg, #f0f9ff 0%, #f0fdfa 100%)',
    darkBackground:
      'radial-gradient(circle at 10% 10%, rgba(14, 165, 233, 0.25), transparent 48%), radial-gradient(circle at 90% 85%, rgba(20, 184, 166, 0.22), transparent 48%), linear-gradient(160deg, #06131f 0%, #071e24 100%)',
    swatch: 'linear-gradient(160deg, #0ea5e9 0%, #14b8a6 100%)',
  },
  {
    id: 'lavender',
    label: 'Névoa violeta',
    description: 'Lavanda leve e elegante',
    lightBackground:
      'radial-gradient(circle at 25% 25%, rgba(168, 85, 247, 0.2), transparent 45%), radial-gradient(circle at 75% 75%, rgba(99, 102, 241, 0.18), transparent 45%), linear-gradient(135deg, #faf5ff 0%, #eef2ff 100%)',
    darkBackground:
      'radial-gradient(circle at 25% 25%, rgba(168, 85, 247, 0.26), transparent 45%), radial-gradient(circle at 75% 75%, rgba(99, 102, 241, 0.24), transparent 45%), linear-gradient(135deg, #130b20 0%, #0e1026 100%)',
    swatch: 'linear-gradient(135deg, #a855f7 0%, #6366f1 100%)',
  },
  {
    id: 'carbon',
    label: 'Carbono',
    description: 'Textura diagonal discreta',
    lightBackground:
      'repeating-linear-gradient(45deg, rgba(15, 23, 42, 0.04) 0px, rgba(15, 23, 42, 0.04) 2px, transparent 2px, transparent 10px), linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)',
    darkBackground:
      'repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.035) 0px, rgba(255, 255, 255, 0.035) 2px, transparent 2px, transparent 10px), linear-gradient(180deg, #0b0d10 0%, #14171c 100%)',
    swatch:
      'repeating-linear-gradient(45deg, #27272a 0px, #27272a 3px, #18181b 3px, #18181b 7px)',
  },
];

export const DEFAULT_FREE_BOX_BACKGROUND: FreeBoxBackgroundSettings = {
  kind: 'dots',
  presetId: 'aurora',
  solidColor: '',
  imageDataUrl: '',
  sizeMode: 'cover',
  sizeUnit: '%',
  customWidth: 100,
  customHeight: null,
  repeat: 'no-repeat',
  posX: 50,
  posY: 50,
  opacity: 100,
  blur: 0,
  brightness: 100,
  patternSize: 20,
  cloudSky: {...DEFAULT_CLOUD_SKY_SETTINGS},
  cloudSkySunset: {...DEFAULT_CLOUD_SKY_SUNSET_SETTINGS},
  sunsetMeadow: {...DEFAULT_SUNSET_MEADOW_SETTINGS},
  wireTerrain: {...DEFAULT_WIRE_TERRAIN_SETTINGS},
  globe: {...DEFAULT_GLOBE_SETTINGS},
};

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function sanitizeImageSource(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return sanitizeSafeImageUrl(trimmed);
}

export function sanitizeFreeBoxBackground(raw: unknown): FreeBoxBackgroundSettings {
  if (!raw || typeof raw !== 'object') return {...DEFAULT_FREE_BOX_BACKGROUND};
  const r = raw as Record<string, unknown>;
  const validKinds: FreeBoxBackgroundKind[] = ['none', 'dots', 'grid', 'preset', 'image'];
  const validSizes: FreeBoxBgSizeMode[] = ['cover', 'contain', 'stretch', 'custom'];
  const validUnits: FreeBoxBgSizeUnit[] = ['%', 'px'];
  const validRepeats: FreeBoxBgRepeat[] = ['no-repeat', 'repeat', 'repeat-x', 'repeat-y'];

  const kind = validKinds.includes(r.kind as FreeBoxBackgroundKind)
    ? (r.kind as FreeBoxBackgroundKind)
    : DEFAULT_FREE_BOX_BACKGROUND.kind;
  const presetId =
    typeof r.presetId === 'string' &&
    FREE_BOX_BACKGROUND_PRESETS.some((p) => p.id === r.presetId)
      ? r.presetId
      : DEFAULT_FREE_BOX_BACKGROUND.presetId;
  const solidColor =
    typeof r.solidColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(r.solidColor.trim())
      ? r.solidColor.trim()
      : '';
  const sizeMode = validSizes.includes(r.sizeMode as FreeBoxBgSizeMode)
    ? (r.sizeMode as FreeBoxBgSizeMode)
    : 'cover';
  const sizeUnit = validUnits.includes(r.sizeUnit as FreeBoxBgSizeUnit)
    ? (r.sizeUnit as FreeBoxBgSizeUnit)
    : '%';
  const repeat = validRepeats.includes(r.repeat as FreeBoxBgRepeat)
    ? (r.repeat as FreeBoxBgRepeat)
    : 'no-repeat';

  const maxCustom = sizeUnit === 'px' ? 3840 : 400;
  const customWidth =
    r.customWidth === null
      ? null
      : Math.round(clampNum(r.customWidth, 10, maxCustom, 100));
  const customHeight =
    r.customHeight === null
      ? null
      : Math.round(clampNum(r.customHeight, 10, maxCustom, 100));

  const rawCloud =
    r.cloudSky && typeof r.cloudSky === 'object'
      ? (r.cloudSky as Record<string, unknown>)
      : {};
  const hexOr = (val: unknown, fb: string) =>
    typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())
      ? val.trim()
      : fb;

  const rawSunset =
    r.cloudSkySunset && typeof r.cloudSkySunset === 'object'
      ? (r.cloudSkySunset as Record<string, unknown>)
      : {};
  const rawMeadow =
    r.sunsetMeadow && typeof r.sunsetMeadow === 'object'
      ? (r.sunsetMeadow as Record<string, unknown>)
      : {};
  const rawTerrain =
    r.wireTerrain && typeof r.wireTerrain === 'object'
      ? (r.wireTerrain as Record<string, unknown>)
      : {};
  const rawGlobe =
    r.globe && typeof r.globe === 'object'
      ? (r.globe as Record<string, unknown>)
      : {};

  return {
    kind,
    presetId,
    solidColor,
    imageDataUrl: sanitizeImageSource(r.imageDataUrl),
    sizeMode,
    sizeUnit,
    customWidth,
    customHeight,
    repeat,
    posX: Math.round(clampNum(r.posX, 0, 100, 50)),
    posY: Math.round(clampNum(r.posY, 0, 100, 50)),
    opacity: Math.round(clampNum(r.opacity, 0, 100, 100)),
    blur: Math.round(clampNum(r.blur, 0, 24, 0)),
    brightness: Math.round(clampNum(r.brightness, 30, 150, 100)),
    patternSize: Math.round(clampNum(r.patternSize, 12, 64, 20)),
    cloudSky: {
      background: hexOr(rawCloud.background, DEFAULT_CLOUD_SKY_SETTINGS.background),
      baseColor: hexOr(rawCloud.baseColor, DEFAULT_CLOUD_SKY_SETTINGS.baseColor),
      accentColor: hexOr(rawCloud.accentColor, DEFAULT_CLOUD_SKY_SETTINGS.accentColor),
      density: Math.round(
        clampNum(rawCloud.density, 0, 100, DEFAULT_CLOUD_SKY_SETTINGS.density)
      ),
      speed: Math.round(
        clampNum(rawCloud.speed, 0, 100, DEFAULT_CLOUD_SKY_SETTINGS.speed)
      ),
      size: Math.round(
        clampNum(rawCloud.size, 20, 300, DEFAULT_CLOUD_SKY_SETTINGS.size)
      ),
    },
    cloudSkySunset: {
      background: hexOr(
        rawSunset.background,
        DEFAULT_CLOUD_SKY_SUNSET_SETTINGS.background
      ),
      baseColor: hexOr(
        rawSunset.baseColor,
        DEFAULT_CLOUD_SKY_SUNSET_SETTINGS.baseColor
      ),
      accentColor: hexOr(
        rawSunset.accentColor,
        DEFAULT_CLOUD_SKY_SUNSET_SETTINGS.accentColor
      ),
      density: Math.round(
        clampNum(rawSunset.density, 0, 100, DEFAULT_CLOUD_SKY_SUNSET_SETTINGS.density)
      ),
      speed: Math.round(
        clampNum(rawSunset.speed, 0, 100, DEFAULT_CLOUD_SKY_SUNSET_SETTINGS.speed)
      ),
      size: Math.round(
        clampNum(rawSunset.size, 20, 300, DEFAULT_CLOUD_SKY_SUNSET_SETTINGS.size)
      ),
    },
    sunsetMeadow: {
      skyTop: hexOr(rawMeadow.skyTop, DEFAULT_SUNSET_MEADOW_SETTINGS.skyTop),
      skyHorizon: hexOr(
        rawMeadow.skyHorizon,
        DEFAULT_SUNSET_MEADOW_SETTINGS.skyHorizon
      ),
      skyGlow: hexOr(rawMeadow.skyGlow, DEFAULT_SUNSET_MEADOW_SETTINGS.skyGlow),
      grass: Number(
        clampNum(rawMeadow.grass, 0, 10, DEFAULT_SUNSET_MEADOW_SETTINGS.grass).toFixed(1)
      ),
      flowers: Number(
        clampNum(
          rawMeadow.flowers,
          0,
          10,
          DEFAULT_SUNSET_MEADOW_SETTINGS.flowers
        ).toFixed(1)
      ),
      wind: Number(
        clampNum(rawMeadow.wind, 0, 10, DEFAULT_SUNSET_MEADOW_SETTINGS.wind).toFixed(1)
      ),
      cloudSpeed: Number(
        clampNum(
          rawMeadow.cloudSpeed,
          0,
          10,
          DEFAULT_SUNSET_MEADOW_SETTINGS.cloudSpeed
        ).toFixed(1)
      ),
      dayCycle: Boolean(rawMeadow.dayCycle),
    },
    wireTerrain: {
      background: hexOr(rawTerrain.background, DEFAULT_WIRE_TERRAIN_SETTINGS.background),
      lineColor: hexOr(rawTerrain.lineColor, DEFAULT_WIRE_TERRAIN_SETTINGS.lineColor),
      accent: hexOr(rawTerrain.accent, DEFAULT_WIRE_TERRAIN_SETTINGS.accent),
      density: Math.round(
        clampNum(rawTerrain.density, 20, 120, DEFAULT_WIRE_TERRAIN_SETTINGS.density)
      ),
      speed: Math.round(
        clampNum(rawTerrain.speed, 0, 200, DEFAULT_WIRE_TERRAIN_SETTINGS.speed)
      ),
      relief: Math.round(
        clampNum(rawTerrain.relief, 0, 200, DEFAULT_WIRE_TERRAIN_SETTINGS.relief)
      ),
      sunSize: Math.round(
        clampNum(rawTerrain.sunSize, 0, 200, DEFAULT_WIRE_TERRAIN_SETTINGS.sunSize)
      ),
      cameraHeight: Math.round(
        clampNum(rawTerrain.cameraHeight, 30, 200, DEFAULT_WIRE_TERRAIN_SETTINGS.cameraHeight)
      ),
      hover: Math.round(
        clampNum(rawTerrain.hover, 0, 200, DEFAULT_WIRE_TERRAIN_SETTINGS.hover)
      ),
    },
    globe: {
      background: hexOr(rawGlobe.background, DEFAULT_GLOBE_SETTINGS.background),
      oceanColor: hexOr(rawGlobe.oceanColor, DEFAULT_GLOBE_SETTINGS.oceanColor),
      dotColor: hexOr(rawGlobe.dotColor, DEFAULT_GLOBE_SETTINGS.dotColor),
      outlineColor: hexOr(rawGlobe.outlineColor, DEFAULT_GLOBE_SETTINGS.outlineColor),
      graticuleColor: hexOr(rawGlobe.graticuleColor, DEFAULT_GLOBE_SETTINGS.graticuleColor),
      fill: rawGlobe.fill === 'solid' ? 'solid' : 'dots',
      speed: Number(clampNum(rawGlobe.speed, 0, 10, DEFAULT_GLOBE_SETTINGS.speed).toFixed(1)),
      density: Math.round(clampNum(rawGlobe.density, 1, 10, DEFAULT_GLOBE_SETTINGS.density)),
      dotSize: Math.round(clampNum(rawGlobe.dotSize, 1, 10, DEFAULT_GLOBE_SETTINGS.dotSize)),
      scale: Math.round(clampNum(rawGlobe.scale, 1, 20, DEFAULT_GLOBE_SETTINGS.scale)),
      direction: rawGlobe.direction === 'left' ? 'left' : 'right',
      showGrid: rawGlobe.showGrid === undefined ? DEFAULT_GLOBE_SETTINGS.showGrid : Boolean(rawGlobe.showGrid),
      showOutline:
        rawGlobe.showOutline === undefined ? DEFAULT_GLOBE_SETTINGS.showOutline : Boolean(rawGlobe.showOutline),
    },
  };
}

export function loadFreeBoxBackground(): FreeBoxBackgroundSettings {
  try {
    const raw = localStorage.getItem(FREE_BOX_BG_STORAGE_KEY);
    if (!raw) return {...DEFAULT_FREE_BOX_BACKGROUND};
    return sanitizeFreeBoxBackground(JSON.parse(raw));
  } catch {
    return {...DEFAULT_FREE_BOX_BACKGROUND};
  }
}

export function saveFreeBoxBackground(settings: FreeBoxBackgroundSettings): {
  ok: boolean;
  error?: string;
} {
  try {
    const clean = sanitizeFreeBoxBackground(settings);
    localStorage.setItem(FREE_BOX_BG_STORAGE_KEY, JSON.stringify(clean));
    return {ok: true};
  } catch {
    return {
      ok: false,
      error:
        'A imagem é grande demais para salvar no navegador. Use uma foto menor ou um link da imagem.',
    };
  }
}

/**
 * Compresses an uploaded background photo while preserving aspect ratio
 * so desktop wallpapers stay sharp and fit safely inside localStorage.
 */
export async function compressBackgroundImageToDataUrl(
  file: File,
  maxBytes = 1_700_000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem selecionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const dimensionAttempts = [1600, 1280, 960];
        const qualityAttempts = [0.84, 0.72, 0.58];
        for (const maxSide of dimensionAttempts) {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height, 1));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Não foi possível processar a imagem.'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          for (const q of qualityAttempts) {
            const dataUrl = canvas.toDataURL('image/jpeg', q);
            if (dataUrl.length <= maxBytes) {
              resolve(dataUrl);
              return;
            }
          }
        }
        reject(new Error('Imagem muito grande mesmo após compressão. Tente outra foto.'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function computeFreeBoxBackgroundStyles(
  settings: FreeBoxBackgroundSettings,
  theme: 'light' | 'dark'
): {
  baseStyle: React.CSSProperties;
  layerStyle: React.CSSProperties;
} {
  const defaultBaseColor = theme === 'dark' ? '#0a0a0a' : '#f4f4f5';
  const baseStyle: React.CSSProperties = {
    backgroundColor: settings.solidColor || defaultBaseColor,
  };

  if (settings.kind === 'none') {
    return {baseStyle, layerStyle: {}};
  }

  const opacity = settings.opacity / 100;
  const filterParts: string[] = [];
  if (settings.blur > 0) filterParts.push(`blur(${settings.blur}px)`);
  if (settings.brightness !== 100) filterParts.push(`brightness(${settings.brightness}%)`);
  const filter = filterParts.length > 0 ? filterParts.join(' ') : undefined;
  const bleedStyle: React.CSSProperties =
    settings.blur > 0 ? {inset: `-${settings.blur * 2}px`} : {inset: 0};

  if (settings.kind === 'dots') {
    const dotColor =
      theme === 'dark' ? 'rgba(148, 163, 184, 0.18)' : 'rgba(100, 116, 139, 0.28)';
    return {
      baseStyle,
      layerStyle: {
        ...bleedStyle,
        backgroundImage: `radial-gradient(${dotColor} 1.25px, transparent 1.25px)`,
        backgroundSize: `${settings.patternSize}px ${settings.patternSize}px`,
        opacity,
        filter,
      },
    };
  }

  if (settings.kind === 'grid') {
    const lineColor =
      theme === 'dark' ? 'rgba(148, 163, 184, 0.11)' : 'rgba(100, 116, 139, 0.17)';
    return {
      baseStyle,
      layerStyle: {
        ...bleedStyle,
        backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
        backgroundSize: `${settings.patternSize}px ${settings.patternSize}px`,
        opacity,
        filter,
      },
    };
  }

  if (settings.kind === 'preset') {
    if (
      settings.presetId === 'cloud-sky' ||
      settings.presetId === 'cloud-sky-sunset' ||
      settings.presetId === 'sunset-meadow' ||
      settings.presetId === 'wire-terrain' ||
      settings.presetId === 'globe'
    ) {
      const animatedBase =
        settings.presetId === 'cloud-sky'
          ? settings.cloudSky.background
          : settings.presetId === 'cloud-sky-sunset'
          ? settings.cloudSkySunset.background
          : settings.presetId === 'sunset-meadow'
          ? settings.sunsetMeadow.skyHorizon
          : settings.presetId === 'wire-terrain'
          ? settings.wireTerrain.background
          : settings.globe.background;
      return {
        baseStyle: {
          backgroundColor: settings.solidColor || animatedBase,
        },
        layerStyle: {
          ...bleedStyle,
          opacity,
          filter,
        },
      };
    }
    const preset =
      FREE_BOX_BACKGROUND_PRESETS.find((p) => p.id === settings.presetId) ??
      FREE_BOX_BACKGROUND_PRESETS[0];
    return {
      baseStyle,
      layerStyle: {
        ...bleedStyle,
        backgroundImage: theme === 'dark' ? preset.darkBackground : preset.lightBackground,
        opacity,
        filter,
      },
    };
  }

  // kind === 'image'
  if (!settings.imageDataUrl) {
    return {baseStyle, layerStyle: {}};
  }

  let backgroundSize: string = 'cover';
  if (settings.sizeMode === 'contain') {
    backgroundSize = 'contain';
  } else if (settings.sizeMode === 'stretch') {
    backgroundSize = '100% 100%';
  } else if (settings.sizeMode === 'custom') {
    const w =
      settings.customWidth === null ? 'auto' : `${settings.customWidth}${settings.sizeUnit}`;
    const h =
      settings.customHeight === null ? 'auto' : `${settings.customHeight}${settings.sizeUnit}`;
    backgroundSize = `${w} ${h}`;
  }

  return {
    baseStyle,
    layerStyle: {
      ...bleedStyle,
      backgroundImage: `url("${settings.imageDataUrl}")`,
      backgroundSize,
      backgroundRepeat: settings.repeat,
      backgroundPosition: `${settings.posX}% ${settings.posY}%`,
      opacity,
      filter,
    },
  };
}
