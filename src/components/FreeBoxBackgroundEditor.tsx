import React, {useRef, useState} from 'react';
import {
  Grid3X3,
  ImagePlus,
  Link2,
  Palette,
  RotateCcw,
  Sparkles,
  Trash2,
  Ban,
  CircleDot,
} from 'lucide-react';
import {
  DEFAULT_CLOUD_SKY_SETTINGS,
  DEFAULT_CLOUD_SKY_SUNSET_SETTINGS,
  DEFAULT_FREE_BOX_BACKGROUND,
  DEFAULT_GLOBE_SETTINGS,
  DEFAULT_SUNSET_MEADOW_SETTINGS,
  DEFAULT_WIRE_TERRAIN_SETTINGS,
  FREE_BOX_BACKGROUND_PRESETS,
  FreeBoxBackgroundKind,
  FreeBoxBackgroundSettings,
  FreeBoxBgRepeat,
  FreeBoxBgSizeMode,
  compressBackgroundImageToDataUrl,
  computeFreeBoxBackgroundStyles,
} from '../utils/freeBoxBackground';
import {CloudSkyBackground} from './CloudSkyBackground';
import {SunsetMeadowBackground} from './SunsetMeadowBackground';
import {WireTerrainBackground} from './WireTerrainBackground';
import {GlobeBackground} from './GlobeBackground';
import {sanitizeSafeImageUrl} from '../utils/storage';
import {useSlidingIndicator} from '../utils/useSlidingIndicator';

interface FreeBoxBackgroundEditorProps {
  value: FreeBoxBackgroundSettings;
  theme: 'light' | 'dark';
  onChange: (next: FreeBoxBackgroundSettings) => {ok: boolean; error?: string} | void;
  onReset?: () => void;
  standalone?: boolean;
}

const KIND_OPTIONS: Array<{
  id: FreeBoxBackgroundKind;
  label: string;
  icon: React.FC<{className?: string}>;
}> = [
  {id: 'none', label: 'Nenhum', icon: Ban},
  {id: 'dots', label: 'Pontos', icon: CircleDot},
  {id: 'grid', label: 'Grade', icon: Grid3X3},
  {id: 'preset', label: 'Temas', icon: Sparkles},
  {id: 'image', label: 'Foto', icon: ImagePlus},
];

const SIZE_MODES: Array<{id: FreeBoxBgSizeMode; label: string}> = [
  {id: 'cover', label: 'Cobrir'},
  {id: 'contain', label: 'Ajustar'},
  {id: 'stretch', label: 'Esticar'},
  {id: 'custom', label: 'Livre'},
];

const REPEAT_OPTIONS: Array<{id: FreeBoxBgRepeat; label: string}> = [
  {id: 'no-repeat', label: 'Não repetir'},
  {id: 'repeat', label: 'Mosaico'},
  {id: 'repeat-x', label: 'Horizontal'},
  {id: 'repeat-y', label: 'Vertical'},
];

export const FreeBoxBackgroundEditor: React.FC<FreeBoxBackgroundEditorProps> = ({
  value,
  theme,
  onChange,
  onReset,
  standalone = false,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState(
    value.imageDataUrl && !value.imageDataUrl.startsWith('data:')
      ? value.imageDataUrl
      : ''
  );
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const kindIndicator = useSlidingIndicator<FreeBoxBackgroundKind>(value.kind, standalone);

  const applyPatch = (patch: Partial<FreeBoxBackgroundSettings>) => {
    setErrorMsg(null);
    const next: FreeBoxBackgroundSettings = {...value, ...patch};
    const res = onChange(next);
    if (res && !res.ok && res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Selecione um arquivo de imagem válido (PNG, JPG, WebP ou GIF).');
      return;
    }
    setUploading(true);
    setErrorMsg(null);
    try {
      const dataUrl = await compressBackgroundImageToDataUrl(file);
      setUrlInput('');
      applyPatch({kind: 'image', imageDataUrl: dataUrl});
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível carregar a imagem.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('Cole um link de imagem válido (https://...).');
      return;
    }
    const safe = sanitizeSafeImageUrl(trimmed);
    if (!safe) {
      setErrorMsg('Use um link seguro começando com https:// ou http://.');
      return;
    }
    applyPatch({kind: 'image', imageDataUrl: safe});
  };

  const {baseStyle, layerStyle} = computeFreeBoxBackgroundStyles(value, theme);
  const isCloudSky = value.kind === 'preset' && value.presetId === 'cloud-sky';
  const isCloudSkySunset =
    value.kind === 'preset' && value.presetId === 'cloud-sky-sunset';
  const isSunsetMeadow =
    value.kind === 'preset' && value.presetId === 'sunset-meadow';
  const isWireTerrain =
    value.kind === 'preset' && value.presetId === 'wire-terrain';
  const isGlobe = value.kind === 'preset' && value.presetId === 'globe';
  const maxCustom = value.sizeUnit === 'px' ? 2400 : 300;
  const minCustom = value.sizeUnit === 'px' ? 40 : 10;

  return (
    <div
      className={
        standalone
          ? 'space-y-4'
          : 'pt-3 border-t border-neutral-100 dark:border-neutral-900 space-y-3.5'
      }
    >
      {/* Header + Mini Reset */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Palette className="w-3.5 h-3.5 text-neutral-500 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
            {standalone ? 'Prévia ao vivo' : 'Plano de fundo das caixas livres'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setUrlInput('');
            if (onReset) onReset();
            else onChange({...DEFAULT_FREE_BOX_BACKGROUND});
          }}
          className="inline-flex items-center gap-1 h-7 px-2.5 text-[11px] font-medium rounded-md border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Restaurar padrão</span>
        </button>
      </div>

      {/* Live Preview */}
      <div
        className={`relative rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden select-none ${
          standalone ? 'h-40' : 'h-24'
        }`}
        style={baseStyle}
      >
        <div className="pointer-events-none absolute" style={layerStyle}>
          {isCloudSky && (
            <CloudSkyBackground
              variant="day"
              background={value.cloudSky.background}
              baseColor={value.cloudSky.baseColor}
              accentColor={value.cloudSky.accentColor}
              density={value.cloudSky.density}
              speed={value.cloudSky.speed}
              size={value.cloudSky.size}
            />
          )}
          {isCloudSkySunset && (
            <CloudSkyBackground
              variant="sunset"
              background={value.cloudSkySunset.background}
              baseColor={value.cloudSkySunset.baseColor}
              accentColor={value.cloudSkySunset.accentColor}
              density={value.cloudSkySunset.density}
              speed={value.cloudSkySunset.speed}
              size={value.cloudSkySunset.size}
            />
          )}
          {isSunsetMeadow && (
            <SunsetMeadowBackground
              compact
              skyTop={value.sunsetMeadow.skyTop}
              skyHorizon={value.sunsetMeadow.skyHorizon}
              skyGlow={value.sunsetMeadow.skyGlow}
              grass={value.sunsetMeadow.grass}
              flowers={value.sunsetMeadow.flowers}
              wind={value.sunsetMeadow.wind}
              cloudSpeed={value.sunsetMeadow.cloudSpeed}
              dayCycle={value.sunsetMeadow.dayCycle}
            />
          )}
          {isWireTerrain && (
            <WireTerrainBackground
              compact
              background={value.wireTerrain.background}
              lineColor={value.wireTerrain.lineColor}
              accent={value.wireTerrain.accent}
              density={value.wireTerrain.density}
              speed={value.wireTerrain.speed}
              relief={value.wireTerrain.relief}
              sunSize={value.wireTerrain.sunSize}
              cameraHeight={value.wireTerrain.cameraHeight}
              hover={value.wireTerrain.hover}
            />
          )}
          {isGlobe && (
            <GlobeBackground
              compact
              background={value.globe.background}
              oceanColor={value.globe.oceanColor}
              dotColor={value.globe.dotColor}
              outlineColor={value.globe.outlineColor}
              graticuleColor={value.globe.graticuleColor}
              fill={value.globe.fill}
              speed={value.globe.speed}
              density={value.globe.density}
              dotSize={value.globe.dotSize}
              scale={value.globe.scale}
              direction={value.globe.direction}
              showGrid={value.globe.showGrid}
              showOutline={value.globe.showOutline}
            />
          )}
        </div>
        <div className="relative z-10 h-full p-2.5 flex items-stretch gap-2">
          <div className="flex-1 rounded-md border border-neutral-300/80 dark:border-neutral-700/80 bg-white/95 dark:bg-neutral-950/95 shadow-sm flex flex-col">
            <div className="h-3.5 px-1.5 border-b border-neutral-200/80 dark:border-neutral-800/80 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
              <span className="text-[8px] font-medium text-neutral-500">Código</span>
            </div>
            <div className="flex-1 p-1.5 space-y-1">
              <div className="h-1 w-3/4 rounded-full bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-1 w-1/2 rounded-full bg-neutral-200 dark:bg-neutral-800" />
            </div>
          </div>
          <div className="flex-1 rounded-md border border-neutral-300/80 dark:border-neutral-700/80 bg-white/95 dark:bg-neutral-950/95 shadow-sm flex flex-col">
            <div className="h-3.5 px-1.5 border-b border-neutral-200/80 dark:border-neutral-800/80 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[8px] font-medium text-neutral-500">Visualização</span>
            </div>
            <div className="flex-1 flex items-center justify-center">
              <div className="w-8 h-5 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Kind Selector */}
      <div
        ref={kindIndicator.containerRef}
        role="tablist"
        aria-label="Tipo de plano de fundo"
        className="treks-shuttle-track relative grid grid-cols-5 gap-1 p-1 rounded-xl border"
      >
        {kindIndicator.hasIndicator && (
          <span
            aria-hidden="true"
            style={kindIndicator.indicatorStyle}
            className="treks-shuttle-thumb pointer-events-none absolute top-0 left-0 rounded-lg border"
          />
        )}
        {KIND_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = value.kind === opt.id;
          return (
            <button
              key={opt.id}
              ref={kindIndicator.registerItem(opt.id)}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => applyPatch({kind: opt.id})}
              className={`treks-no-neon treks-shuttle-item relative z-10 h-9 sm:h-8 px-1.5 inline-flex flex-col sm:flex-row items-center justify-center gap-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
                active
                  ? kindIndicator.hasIndicator
                    ? 'border-transparent text-neutral-950 dark:text-white'
                    : 'treks-shuttle-thumb text-neutral-950 dark:text-white'
                  : 'border-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Base solid color */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-neutral-600 dark:text-neutral-400">Cor base</span>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={value.solidColor || (theme === 'dark' ? '#0a0a0a' : '#f4f4f5')}
            onChange={(e) => applyPatch({solidColor: e.target.value})}
            aria-label="Escolher cor base do fundo"
            className="h-7 w-9 rounded border border-neutral-300 dark:border-neutral-700 bg-transparent cursor-pointer p-0.5"
          />
          {value.solidColor && (
            <button
              type="button"
              onClick={() => applyPatch({solidColor: ''})}
              className="h-7 px-2 rounded-md border border-neutral-200 dark:border-neutral-700 text-[11px] text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Auto
            </button>
          )}
        </div>
      </div>

      {/* Pattern controls */}
      {(value.kind === 'dots' || value.kind === 'grid') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
            <div className="flex justify-between tabular-nums">
              <span>Espaçamento</span>
              <span className="font-mono text-neutral-800 dark:text-neutral-200">
                {value.patternSize}px
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={64}
              value={value.patternSize}
              onChange={(e) => applyPatch({patternSize: Number(e.target.value)})}
              className="w-full accent-blue-600 dark:accent-sky-400"
            />
          </label>
          <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
            <div className="flex justify-between tabular-nums">
              <span>Opacidade</span>
              <span className="font-mono text-neutral-800 dark:text-neutral-200">
                {value.opacity}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={value.opacity}
              onChange={(e) => applyPatch({opacity: Number(e.target.value)})}
              className="w-full accent-blue-600 dark:accent-sky-400"
            />
          </label>
        </div>
      )}

      {/* Curated Presets */}
      {value.kind === 'preset' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {FREE_BOX_BACKGROUND_PRESETS.map((preset) => {
              const selected = value.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPatch({presetId: preset.id})}
                  className={`p-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-blue-500 dark:border-sky-400 ring-1 ring-blue-500/30 bg-blue-50/40 dark:bg-sky-500/10'
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                  }`}
                >
                  <div
                    className="relative h-9 rounded-md mb-1 border border-black/10 dark:border-white/10 overflow-hidden"
                    style={{background: preset.swatch}}
                  >
                    {preset.animated && (
                      <span className="absolute top-1 right-1 px-1.5 py-0.2 rounded bg-black/55 text-[8px] font-semibold text-white tracking-wide uppercase">
                        Animado
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-neutral-800 dark:text-neutral-100 truncate">
                    {preset.label}
                  </div>
                </button>
              );
            })}
          </div>

          {(isCloudSky || isCloudSkySunset) && (() => {
            const key = isCloudSkySunset ? 'cloudSkySunset' : 'cloudSky';
            const skyVal = value[key];
            const skyDef = isCloudSkySunset
              ? DEFAULT_CLOUD_SKY_SUNSET_SETTINGS
              : DEFAULT_CLOUD_SKY_SETTINGS;
            return (
              <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-3 space-y-3 bg-neutral-50/70 dark:bg-neutral-900/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
                    {isCloudSkySunset
                      ? 'Ajustes do Pôr do sol (nuvens)'
                      : 'Ajustes do Céu de nuvens'}
                  </span>
                  <button
                    type="button"
                    onClick={() => applyPatch({[key]: {...skyDef}})}
                    className="text-[10px] font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Restaurar céu
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                    <span className="text-neutral-600 dark:text-neutral-300 truncate">Céu</span>
                    <input
                      type="color"
                      value={skyVal.background}
                      onChange={(e) =>
                        applyPatch({[key]: {...skyVal, background: e.target.value}})
                      }
                      className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                    <span className="text-neutral-600 dark:text-neutral-300 truncate">Horizonte</span>
                    <input
                      type="color"
                      value={skyVal.baseColor}
                      onChange={(e) =>
                        applyPatch({[key]: {...skyVal, baseColor: e.target.value}})
                      }
                      className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                    <span className="text-neutral-600 dark:text-neutral-300 truncate">Nuvens</span>
                    <input
                      type="color"
                      value={skyVal.accentColor}
                      onChange={(e) =>
                        applyPatch({[key]: {...skyVal, accentColor: e.target.value}})
                      }
                      className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                    <div className="flex justify-between tabular-nums">
                      <span>Densidade</span>
                      <span className="font-mono text-neutral-800 dark:text-neutral-200">
                        {skyVal.density}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={skyVal.density}
                      onChange={(e) =>
                        applyPatch({
                          [key]: {...skyVal, density: Number(e.target.value)},
                        })
                      }
                      className="w-full accent-blue-600 dark:accent-sky-400"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                    <div className="flex justify-between tabular-nums">
                      <span>Velocidade</span>
                      <span className="font-mono text-neutral-800 dark:text-neutral-200">
                        {skyVal.speed}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={skyVal.speed}
                      onChange={(e) =>
                        applyPatch({
                          [key]: {...skyVal, speed: Number(e.target.value)},
                        })
                      }
                      className="w-full accent-blue-600 dark:accent-sky-400"
                    />
                  </label>
                  <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                    <div className="flex justify-between tabular-nums">
                      <span>Tamanho</span>
                      <span className="font-mono text-neutral-800 dark:text-neutral-200">
                        {skyVal.size}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={300}
                      value={skyVal.size}
                      onChange={(e) =>
                        applyPatch({
                          [key]: {...skyVal, size: Number(e.target.value)},
                        })
                      }
                      className="w-full accent-blue-600 dark:accent-sky-400"
                    />
                  </label>
                </div>
              </div>
            );
          })()}

          {isSunsetMeadow && (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-3 space-y-3 bg-neutral-50/70 dark:bg-neutral-900/50">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
                  Ajustes da Pradaria 3D
                </span>
                <button
                  type="button"
                  onClick={() =>
                    applyPatch({sunsetMeadow: {...DEFAULT_SUNSET_MEADOW_SETTINGS}})
                  }
                  className="text-[10px] font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Restaurar pradaria
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Topo</span>
                  <input
                    type="color"
                    value={value.sunsetMeadow.skyTop}
                    onChange={(e) =>
                      applyPatch({
                        sunsetMeadow: {...value.sunsetMeadow, skyTop: e.target.value},
                      })
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Horizonte</span>
                  <input
                    type="color"
                    value={value.sunsetMeadow.skyHorizon}
                    onChange={(e) =>
                      applyPatch({
                        sunsetMeadow: {...value.sunsetMeadow, skyHorizon: e.target.value},
                      })
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Brilho</span>
                  <input
                    type="color"
                    value={value.sunsetMeadow.skyGlow}
                    onChange={(e) =>
                      applyPatch({
                        sunsetMeadow: {...value.sunsetMeadow, skyGlow: e.target.value},
                      })
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Grama</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.sunsetMeadow.grass}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={value.sunsetMeadow.grass}
                    onChange={(e) =>
                      applyPatch({
                        sunsetMeadow: {
                          ...value.sunsetMeadow,
                          grass: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Flores</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.sunsetMeadow.flowers}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={value.sunsetMeadow.flowers}
                    onChange={(e) =>
                      applyPatch({
                        sunsetMeadow: {
                          ...value.sunsetMeadow,
                          flowers: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Vento</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.sunsetMeadow.wind}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={value.sunsetMeadow.wind}
                    onChange={(e) =>
                      applyPatch({
                        sunsetMeadow: {
                          ...value.sunsetMeadow,
                          wind: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Nuvens</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.sunsetMeadow.cloudSpeed}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={value.sunsetMeadow.cloudSpeed}
                    onChange={(e) =>
                      applyPatch({
                        sunsetMeadow: {
                          ...value.sunsetMeadow,
                          cloudSpeed: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between pt-1 text-[11px]">
                <span className="text-neutral-600 dark:text-neutral-300">
                  Ciclo dia e noite automático
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={value.sunsetMeadow.dayCycle}
                  onClick={() =>
                    applyPatch({
                      sunsetMeadow: {
                        ...value.sunsetMeadow,
                        dayCycle: !value.sunsetMeadow.dayCycle,
                      },
                    })
                  }
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
                    value.sunsetMeadow.dayCycle
                      ? 'bg-blue-600 dark:bg-sky-500'
                      : 'bg-neutral-300 dark:bg-neutral-700'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                      value.sunsetMeadow.dayCycle ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {isWireTerrain && (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-3 space-y-3 bg-neutral-50/70 dark:bg-neutral-900/50">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
                  Ajustes do Terreno aramado
                </span>
                <button
                  type="button"
                  onClick={() =>
                    applyPatch({wireTerrain: {...DEFAULT_WIRE_TERRAIN_SETTINGS}})
                  }
                  className="text-[10px] font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Restaurar terreno
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Fundo</span>
                  <input
                    type="color"
                    value={value.wireTerrain.background}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, background: e.target.value},
                      })
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Linhas</span>
                  <input
                    type="color"
                    value={value.wireTerrain.lineColor}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, lineColor: e.target.value},
                      })
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Sol</span>
                  <input
                    type="color"
                    value={value.wireTerrain.accent}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, accent: e.target.value},
                      })
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Velocidade</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.wireTerrain.speed}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={value.wireTerrain.speed}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, speed: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Relevo</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.wireTerrain.relief}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={value.wireTerrain.relief}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, relief: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Tamanho do sol</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.wireTerrain.sunSize}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={value.wireTerrain.sunSize}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, sunSize: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Densidade</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.wireTerrain.density}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={120}
                    value={value.wireTerrain.density}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, density: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Altura</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.wireTerrain.cameraHeight}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={200}
                    value={value.wireTerrain.cameraHeight}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, cameraHeight: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Reação ao mouse</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.wireTerrain.hover}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={value.wireTerrain.hover}
                    onChange={(e) =>
                      applyPatch({
                        wireTerrain: {...value.wireTerrain, hover: Number(e.target.value)},
                      })
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
              </div>
            </div>
          )}

          {isGlobe && (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-3 space-y-3 bg-neutral-50/70 dark:bg-neutral-900/50">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
                  Ajustes do Globo 3D
                </span>
                <button
                  type="button"
                  onClick={() => applyPatch({globe: {...DEFAULT_GLOBE_SETTINGS}})}
                  className="text-[10px] font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Restaurar globo
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Espaço</span>
                  <input
                    type="color"
                    value={value.globe.background}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, background: e.target.value}})
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Oceano</span>
                  <input
                    type="color"
                    value={value.globe.oceanColor}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, oceanColor: e.target.value}})
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Terra</span>
                  <input
                    type="color"
                    value={value.globe.dotColor}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, dotColor: e.target.value}})
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 cursor-pointer">
                  <span className="text-neutral-600 dark:text-neutral-300 truncate">Contorno</span>
                  <input
                    type="color"
                    value={value.globe.outlineColor}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, outlineColor: e.target.value}})
                    }
                    className="h-5 w-6 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Rotação</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.globe.speed}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={value.globe.speed}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, speed: Number(e.target.value)}})
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Densidade</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.globe.density}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={value.globe.density}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, density: Number(e.target.value)}})
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Pontos</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.globe.dotSize}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={value.globe.dotSize}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, dotSize: Number(e.target.value)}})
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
                <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <div className="flex justify-between tabular-nums">
                    <span>Escala</span>
                    <span className="font-mono text-neutral-800 dark:text-neutral-200">
                      {value.globe.scale}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={16}
                    value={value.globe.scale}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, scale: Number(e.target.value)}})
                    }
                    className="w-full accent-blue-600 dark:accent-sky-400"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                <div className="inline-flex rounded-md border border-neutral-200 dark:border-neutral-700 overflow-hidden bg-white dark:bg-neutral-900">
                  {(['dots', 'solid'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => applyPatch({globe: {...value.globe, fill: mode}})}
                      className={`px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                        value.globe.fill === mode
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {mode === 'dots' ? 'Pontilhado' : 'Sólido'}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-md border border-neutral-200 dark:border-neutral-700 overflow-hidden bg-white dark:bg-neutral-900">
                  {(['left', 'right'] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => applyPatch({globe: {...value.globe, direction: dir}})}
                      className={`px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                        value.globe.direction === dir
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'text-neutral-600 dark:text-neutral-300'
                      }`}
                    >
                      {dir === 'left' ? 'Esquerda' : 'Direita'}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={value.globe.showGrid}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, showGrid: e.target.checked}})
                    }
                    className="accent-blue-600 dark:accent-sky-400"
                  />
                  <span>Grade</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={value.globe.showOutline}
                    onChange={(e) =>
                      applyPatch({globe: {...value.globe, showOutline: e.target.checked}})
                    }
                    className="accent-blue-600 dark:accent-sky-400"
                  />
                  <span>Contornos</span>
                </label>
              </div>
            </div>
          )}

          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Mais temas serão adicionados conforme você enviar novos exemplos.
          </p>
        </div>
      )}

      {/* Custom Image Upload + URL + Dimensions */}
      {value.kind === 'image' && (
        <div className="space-y-3">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{uploading ? 'Processando...' : value.imageDataUrl ? 'Trocar foto' : 'Enviar foto'}</span>
            </button>
            {value.imageDataUrl && (
              <button
                type="button"
                onClick={() => {
                  setUrlInput('');
                  applyPatch({imageDataUrl: ''});
                }}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-neutral-200 dark:border-neutral-700 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Remover</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 min-w-0">
              <Link2
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyUrl();
                  }
                }}
                placeholder="Ou cole o link de uma imagem (https://...)"
                className="w-full h-8 pl-8 pr-2.5 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyUrl}
              className="h-8 px-3 rounded-md border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer shrink-0"
            >
              Usar
            </button>
          </div>

          {/* Size Mode */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Ajuste / dimensões
            </span>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800">
              {SIZE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => applyPatch({sizeMode: m.id})}
                  className={`h-7 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                    value.sizeMode === m.id
                      ? 'bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Width & Height */}
          {value.sizeMode === 'custom' && (
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 p-2.5 space-y-2.5 bg-neutral-50/70 dark:bg-neutral-900/50">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-neutral-700 dark:text-neutral-300">
                  Unidade das dimensões
                </span>
                <div className="inline-flex rounded-md border border-neutral-200 dark:border-neutral-700 overflow-hidden">
                  {(['%', 'px'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() =>
                        applyPatch({
                          sizeUnit: unit,
                          customWidth: unit === 'px' ? 800 : 100,
                          customHeight: null,
                        })
                      }
                      className={`h-6 px-2.5 text-[11px] font-mono font-semibold cursor-pointer ${
                        value.sizeUnit === unit
                          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                          : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Width */}
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Largura</span>
                    <button
                      type="button"
                      onClick={() =>
                        applyPatch({
                          customWidth:
                            value.customWidth === null
                              ? value.sizeUnit === 'px'
                                ? 800
                                : 100
                              : null,
                        })
                      }
                      className="text-[10px] font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      {value.customWidth === null ? 'Definir valor' : 'Auto'}
                    </button>
                  </div>
                  {value.customWidth !== null ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={minCustom}
                        max={maxCustom}
                        value={value.customWidth}
                        onChange={(e) => applyPatch({customWidth: Number(e.target.value)})}
                        className="flex-1 accent-blue-600 dark:accent-sky-400"
                      />
                      <input
                        type="number"
                        min={minCustom}
                        max={value.sizeUnit === 'px' ? 3840 : 400}
                        value={value.customWidth}
                        onChange={(e) =>
                          applyPatch({
                            customWidth: Math.max(
                              minCustom,
                              Number(e.target.value) || minCustom
                            ),
                          })
                        }
                        className="w-16 h-6 px-1.5 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 font-mono text-[11px] text-neutral-900 dark:text-neutral-100 tabular-nums"
                      />
                    </div>
                  ) : (
                    <div className="h-6 px-2 flex items-center rounded border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-400 font-mono">
                      auto
                    </div>
                  )}
                </div>

                {/* Height */}
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Altura</span>
                    <button
                      type="button"
                      onClick={() =>
                        applyPatch({
                          customHeight:
                            value.customHeight === null
                              ? value.sizeUnit === 'px'
                                ? 600
                                : 100
                              : null,
                        })
                      }
                      className="text-[10px] font-medium text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      {value.customHeight === null ? 'Definir valor' : 'Auto'}
                    </button>
                  </div>
                  {value.customHeight !== null ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={minCustom}
                        max={maxCustom}
                        value={value.customHeight}
                        onChange={(e) => applyPatch({customHeight: Number(e.target.value)})}
                        className="flex-1 accent-blue-600 dark:accent-sky-400"
                      />
                      <input
                        type="number"
                        min={minCustom}
                        max={value.sizeUnit === 'px' ? 3840 : 400}
                        value={value.customHeight}
                        onChange={(e) =>
                          applyPatch({
                            customHeight: Math.max(
                              minCustom,
                              Number(e.target.value) || minCustom
                            ),
                          })
                        }
                        className="w-16 h-6 px-1.5 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 font-mono text-[11px] text-neutral-900 dark:text-neutral-100 tabular-nums"
                      />
                    </div>
                  ) : (
                    <div className="h-6 px-2 flex items-center rounded border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-400 font-mono">
                      auto
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Repeat + Position */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
              <span>Repetição</span>
              <select
                value={value.repeat}
                onChange={(e) =>
                  applyPatch({repeat: e.target.value as FreeBoxBgRepeat})
                }
                className="w-full h-7 px-2 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-[11px] text-neutral-800 dark:text-neutral-100"
              >
                {REPEAT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
              <div className="flex justify-between tabular-nums">
                <span>Posição X</span>
                <span className="font-mono text-neutral-800 dark:text-neutral-200">
                  {value.posX}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={value.posX}
                onChange={(e) => applyPatch({posX: Number(e.target.value)})}
                className="w-full accent-blue-600 dark:accent-sky-400"
              />
            </label>
            <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
              <div className="flex justify-between tabular-nums">
                <span>Posição Y</span>
                <span className="font-mono text-neutral-800 dark:text-neutral-200">
                  {value.posY}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={value.posY}
                onChange={(e) => applyPatch({posY: Number(e.target.value)})}
                className="w-full accent-blue-600 dark:accent-sky-400"
              />
            </label>
          </div>
        </div>
      )}

      {/* Visual Adjustments for Preset and Image */}
      {(value.kind === 'preset' || value.kind === 'image') && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
            <div className="flex justify-between tabular-nums">
              <span>Opacidade</span>
              <span className="font-mono text-neutral-800 dark:text-neutral-200">
                {value.opacity}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={value.opacity}
              onChange={(e) => applyPatch({opacity: Number(e.target.value)})}
              className="w-full accent-blue-600 dark:accent-sky-400"
            />
          </label>
          <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
            <div className="flex justify-between tabular-nums">
              <span>Desfoque</span>
              <span className="font-mono text-neutral-800 dark:text-neutral-200">
                {value.blur}px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={24}
              value={value.blur}
              onChange={(e) => applyPatch({blur: Number(e.target.value)})}
              className="w-full accent-blue-600 dark:accent-sky-400"
            />
          </label>
          <label className="space-y-1 text-[11px] text-neutral-600 dark:text-neutral-400">
            <div className="flex justify-between tabular-nums">
              <span>Brilho</span>
              <span className="font-mono text-neutral-800 dark:text-neutral-200">
                {value.brightness}%
              </span>
            </div>
            <input
              type="range"
              min={30}
              max={150}
              value={value.brightness}
              onChange={(e) => applyPatch({brightness: Number(e.target.value)})}
              className="w-full accent-blue-600 dark:accent-sky-400"
            />
          </label>
        </div>
      )}

      {errorMsg && (
        <p className="text-[11px] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-md px-2.5 py-1.5">
          {errorMsg}
        </p>
      )}
    </div>
  );
};
