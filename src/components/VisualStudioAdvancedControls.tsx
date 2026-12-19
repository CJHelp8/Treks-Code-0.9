import React, {useEffect, useState} from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Code2,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {RgbaColor, parseColorToken} from '../utils/colors';
import {VisualElementSnapshot, VisualStylePatch} from '../utils/visualEdit';
import {
  CSS_ANIMATION_PRESETS,
  CSS_GRADIENT_PRESETS,
  CssVariableEntry,
  parseCssRootVariables,
  writeCssRootVariables,
} from '../utils/visualStudio';
import {ColorPalettePopover} from './ColorPalettePopover';
import {SlidingSegmented} from './SlidingSegmented';
import {
  HtmlInspectorTab,
  STUDIO_INPUT_CLASS,
  STUDIO_SELECT_CLASS,
  StudioField,
  StudioSection,
} from './VisualStudioControls';
import {JsInspectorTab, NextJsInspectorTab} from './VisualStudioLanguageTabs';

function matches(query: string, ...terms: string[]): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return terms.some((t) => t.toLowerCase().includes(q));
}

function resolveColorObj(val: string, fallback = '#2563eb'): RgbaColor {
  return parseColorToken(val) ?? parseColorToken(fallback) ?? {r: 37, g: 99, b: 235, a: 1};
}

const CLIP_PATH_PRESETS = [
  {label: 'Nenhum', value: ''},
  {label: 'Círculo', value: 'circle(50% at 50% 50%)'},
  {label: 'Elipse', value: 'ellipse(45% 35% at 50% 50%)'},
  {label: 'Diagonal', value: 'polygon(0 0, 100% 8%, 100% 100%, 0 92%)'},
  {label: 'Losango', value: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'},
  {label: 'Recorte', value: 'inset(8% round 12px)'},
];

const BLEND_MODES = [
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
];

const FONT_FAMILIES = [
  {label: 'Herdada', value: ''},
  {label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', system-ui, sans-serif"},
  {label: 'DM Sans', value: "'DM Sans', system-ui, sans-serif"},
  {label: 'Inter', value: "'Inter', system-ui, sans-serif"},
  {label: 'Georgia (Serif)', value: "Georgia, 'Times New Roman', serif"},
  {label: 'JetBrains Mono', value: "'JetBrains Mono', ui-monospace, monospace"},
  {label: 'system-ui', value: 'system-ui, -apple-system, sans-serif'},
  {label: 'monospace', value: 'ui-monospace, SFMono-Regular, monospace'},
];

/* -------------------------------------------------------------------------- */
/*  Advanced HTML Inspector Tab                                               */
/* -------------------------------------------------------------------------- */

export function AdvancedHtmlInspectorTab(props: {
  element: VisualElementSnapshot;
  isCodeLocked: boolean;
  searchQuery: string;
  onApplyPatch: (path: string, patch: VisualStylePatch, coalesceKey?: string) => void;
  onChangeTag: (path: string, nextTag: string) => void;
  onStartInlineEdit: (path: string) => void;
  onDuplicate: (path: string) => void;
  onMoveOrder: (path: string, dir: 'up' | 'down') => void;
  onDelete: (path: string) => void;
  onOpenAdd: (mode: 'inside' | 'after') => void;
  onConvertLinkType: (path: string, toTag: 'a' | 'button') => void;
}) {
  const {element, isCodeLocked, searchQuery, onApplyPatch} = props;
  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrValue, setNewAttrValue] = useState('');
  const rawAttrs = element.rawAttrs ?? {};

  const emitRawAttr = (name: string, value: string | null, coalesceKey?: string) => {
    if (isCodeLocked) return;
    onApplyPatch(element.path, {rawAttr: {name, value}}, coalesceKey);
  };

  const allEntries = Object.entries(rawAttrs).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="space-y-0">
      <HtmlInspectorTab {...props} />

      {!element.isBody && (
        <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80 border-t border-neutral-200/80 dark:border-neutral-800/80">
          {matches(searchQuery, 'html', 'comportamento', 'tabindex', 'dir', 'lang', 'contenteditable', 'draggable', 'spellcheck') && (
            <StudioSection title="Atributos globais e comportamento (HTML5)">
              <div className="grid grid-cols-3 gap-1.5">
                <StudioField label="tabindex">
                  <input
                    type="text"
                    disabled={isCodeLocked}
                    value={rawAttrs.tabindex ?? ''}
                    onChange={(e) =>
                      emitRawAttr('tabindex', e.target.value.trim() || null, `ti:${element.path}`)
                    }
                    placeholder="0 / -1"
                    className={`${STUDIO_INPUT_CLASS} font-mono`}
                  />
                </StudioField>
                <StudioField label="lang">
                  <input
                    type="text"
                    disabled={isCodeLocked}
                    value={rawAttrs.lang ?? ''}
                    onChange={(e) =>
                      emitRawAttr('lang', e.target.value.trim() || null, `lang:${element.path}`)
                    }
                    placeholder="pt-BR"
                    className={`${STUDIO_INPUT_CLASS} font-mono`}
                  />
                </StudioField>
                <StudioField label="dir">
                  <select
                    disabled={isCodeLocked}
                    value={rawAttrs.dir ?? ''}
                    onChange={(e) => emitRawAttr('dir', e.target.value || null)}
                    className={STUDIO_SELECT_CLASS}
                  >
                    <option value="">auto</option>
                    <option value="ltr">ltr</option>
                    <option value="rtl">rtl</option>
                  </select>
                </StudioField>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {([
                  ['contenteditable', 'contenteditable'],
                  ['spellcheck', 'spellcheck'],
                  ['draggable', 'draggable'],
                  ['autofocus', 'autofocus'],
                  ['inert', 'inert'],
                  ['aria-hidden', 'aria-hidden'],
                ] as const).map(([attrName, label]) => {
                  const isBool = attrName === 'autofocus' || attrName === 'inert';
                  const checked = isBool
                    ? attrName in rawAttrs
                    : rawAttrs[attrName] === 'true';
                  return (
                    <label
                      key={attrName}
                      className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-700 dark:text-neutral-300 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        disabled={isCodeLocked}
                        checked={checked}
                        onChange={(e) =>
                          emitRawAttr(
                            attrName,
                            e.target.checked ? (isBool ? '' : 'true') : null
                          )
                        }
                        className="accent-blue-600 dark:accent-sky-400"
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <StudioField label="rel (link)">
                  <input
                    type="text"
                    disabled={isCodeLocked}
                    value={rawAttrs.rel ?? ''}
                    onChange={(e) => emitRawAttr('rel', e.target.value || null, `rel:${element.path}`)}
                    placeholder="noopener noreferrer"
                    className={`${STUDIO_INPUT_CLASS} font-mono`}
                  />
                </StudioField>
                <StudioField label="part / slot">
                  <input
                    type="text"
                    disabled={isCodeLocked}
                    value={rawAttrs.slot ?? ''}
                    onChange={(e) => emitRawAttr('slot', e.target.value || null, `slot:${element.path}`)}
                    placeholder="header"
                    className={`${STUDIO_INPUT_CLASS} font-mono`}
                  />
                </StudioField>
              </div>
            </StudioSection>
          )}

          {element.canonicalTag === 'form' && (
            <StudioSection title="Configuração de formulário (<form>)">
              <div className="grid grid-cols-2 gap-1.5">
                <StudioField label="action">
                  <input
                    type="text"
                    disabled={isCodeLocked}
                    value={rawAttrs.action ?? ''}
                    onChange={(e) => emitRawAttr('action', e.target.value || null, `act:${element.path}`)}
                    className={`${STUDIO_INPUT_CLASS} font-mono`}
                  />
                </StudioField>
                <StudioField label="method">
                  <select
                    disabled={isCodeLocked}
                    value={rawAttrs.method ?? 'get'}
                    onChange={(e) => emitRawAttr('method', e.target.value)}
                    className={STUDIO_SELECT_CLASS}
                  >
                    <option value="get">GET</option>
                    <option value="post">POST</option>
                    <option value="dialog">DIALOG</option>
                  </select>
                </StudioField>
              </div>
              <label className="flex items-center gap-2 text-[11px] font-mono text-neutral-700 dark:text-neutral-300 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isCodeLocked}
                  checked={'novalidate' in rawAttrs}
                  onChange={(e) => emitRawAttr('novalidate', e.target.checked ? '' : null)}
                  className="accent-blue-600 dark:accent-sky-400"
                />
                <span>novalidate</span>
              </label>
            </StudioSection>
          )}

          {matches(searchQuery, 'atributo', 'html', 'todos', 'raw', 'custom', 'aria', 'data') && (
            <StudioSection title={`Todos os atributos (${allEntries.length})`} defaultOpen={true}>
              {allEntries.length === 0 ? (
                <p className="text-[11px] text-neutral-400">
                  Nenhum atributo extra definido neste elemento.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {allEntries.map(([name, val]) => (
                    <div key={name} className="flex items-center gap-1">
                      <span
                        title={name}
                        className="font-mono text-[10px] text-blue-700 dark:text-sky-300 truncate w-24 shrink-0"
                      >
                        {name}
                      </span>
                      <input
                        type="text"
                        disabled={isCodeLocked}
                        value={val}
                        onChange={(e) =>
                          emitRawAttr(name, e.target.value, `attr:${element.path}:${name}`)
                        }
                        className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px] flex-1 min-w-0`}
                      />
                      <button
                        type="button"
                        disabled={isCodeLocked}
                        onClick={() => emitRawAttr(name, null)}
                        aria-label={`Remover ${name}`}
                        className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-1 pt-1.5 border-t border-neutral-100 dark:border-neutral-900">
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={newAttrName}
                  onChange={(e) => setNewAttrName(e.target.value)}
                  placeholder="atributo (ex: aria-live)"
                  className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px]`}
                />
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={newAttrValue}
                  onChange={(e) => setNewAttrValue(e.target.value)}
                  placeholder="valor"
                  className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px] w-24 shrink-0`}
                />
                <button
                  type="button"
                  disabled={isCodeLocked || !newAttrName.trim()}
                  onClick={() => {
                    const clean = newAttrName.trim().toLowerCase().replace(/[^a-z0-9:_-]/g, '');
                    if (!clean) return;
                    emitRawAttr(clean, newAttrValue);
                    setNewAttrName('');
                    setNewAttrValue('');
                  }}
                  className="h-7 px-2 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer disabled:opacity-40 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </StudioSection>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Advanced CSS Inspector Tab (Full CSS3 Power Inspector)                    */
/* -------------------------------------------------------------------------- */

export function AdvancedCssInspectorTab({
  element,
  cssCode,
  isCodeLocked,
  searchQuery,
  onApplyPatch,
  onUpdateCssCode,
  onApplyAnimationPreset,
  onAddResponsiveRule,
}: {
  element: VisualElementSnapshot;
  cssCode: string;
  isCodeLocked: boolean;
  searchQuery: string;
  onApplyPatch: (path: string, patch: VisualStylePatch, coalesceKey?: string) => void;
  onUpdateCssCode: (nextCss: string, toast?: string) => void;
  onApplyAnimationPreset: (path: string, presetId: string) => void;
  onAddResponsiveRule: (maxWidthPx: number) => void;
}) {
  const c = element.computed;
  const styleMap = element.inlineStyleMap ?? {};

  const [paletteTarget, setPaletteTarget] = useState<{
    prop:
      | 'color'
      | 'background-color'
      | 'border-top-color'
      | 'border-right-color'
      | 'border-bottom-color'
      | 'border-left-color'
      | 'grad-from'
      | 'grad-to';
    anchorRect: {top: number; left: number; bottom: number; right: number};
  } | null>(null);

  const [gradType, setGradType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [gradFrom, setGradFrom] = useState('#0ea5e9');
  const [gradTo, setGradTo] = useState('#2563eb');

  const [customProp, setCustomProp] = useState('');
  const [customVal, setCustomVal] = useState('');
  const [newVarName, setNewVarName] = useState('');
  const [newVarValue, setNewVarValue] = useState('#2563eb');
  const [cssDraft, setCssDraft] = useState(cssCode);

  useEffect(() => {
    setCssDraft(cssCode);
  }, [cssCode]);

  const emitStyle = (styles: Record<string, string | null>, coalesceKey?: string) => {
    if (isCodeLocked) return;
    onApplyPatch(element.path, {styles}, coalesceKey);
  };

  const applyGradient = (
    type: 'linear' | 'radial' | 'conic',
    angle: number,
    from: string,
    to: string
  ) => {
    const expr =
      type === 'linear'
        ? `linear-gradient(${angle}deg, ${from}, ${to})`
        : type === 'radial'
        ? `radial-gradient(circle, ${from}, ${to})`
        : `conic-gradient(from ${angle}deg, ${from}, ${to})`;
    emitStyle({'background-image': expr}, `grad:${element.path}`);
  };

  const openPalette = (
    prop: NonNullable<typeof paletteTarget>['prop'],
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    if (isCodeLocked) return;
    const r = e.currentTarget.getBoundingClientRect();
    setPaletteTarget((prev) =>
      prev?.prop === prop
        ? null
        : {prop, anchorRect: {top: r.top, left: r.left, bottom: r.bottom, right: r.right}}
    );
  };

  const inlineEntries = Object.entries(styleMap).sort(([a], [b]) => a.localeCompare(b));
  const rootVars: CssVariableEntry[] = parseCssRootVariables(cssCode);
  const handleSaveRootVars = (nextVars: CssVariableEntry[]) => {
    onUpdateCssCode(writeCssRootVariables(cssCode, nextVars));
  };

  return (
    <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
      {/* Interactive Visual Box Model */}
      {matches(searchQuery, 'box', 'margin', 'padding', 'border', 'espacamento', 'modelo') && (
        <StudioSection title="Box Model (Margin · Border · Padding)">
          <div className="rounded-xl border border-dashed border-amber-400/70 bg-amber-50/40 dark:bg-amber-950/15 p-2 space-y-1">
            <div className="text-[9px] font-mono uppercase tracking-wide text-amber-700 dark:text-amber-400 text-center">
              margin
            </div>
            <div className="flex justify-center">
              <input
                type="number"
                disabled={isCodeLocked}
                value={c.marginTop ?? 0}
                onChange={(e) => emitStyle({'margin-top': `${e.target.value}px`}, `mt:${element.path}`)}
                className="w-12 h-5 text-center font-mono text-[10px] rounded border border-amber-300/60 bg-white dark:bg-neutral-950"
              />
            </div>
            <div className="flex items-center gap-1">
              <input
                type="number"
                disabled={isCodeLocked}
                value={c.marginLeft ?? 0}
                onChange={(e) => emitStyle({'margin-left': `${e.target.value}px`}, `ml:${element.path}`)}
                className="w-10 h-5 text-center font-mono text-[10px] rounded border border-amber-300/60 bg-white dark:bg-neutral-950 shrink-0"
              />
              <div className="flex-1 rounded-lg border border-blue-400/70 bg-blue-50/40 dark:bg-sky-950/20 p-1.5 space-y-1">
                <div className="text-[9px] font-mono uppercase tracking-wide text-blue-700 dark:text-sky-300 text-center">
                  padding
                </div>
                <div className="flex justify-center">
                  <input
                    type="number"
                    disabled={isCodeLocked}
                    value={c.paddingTop ?? 0}
                    onChange={(e) => emitStyle({'padding-top': `${e.target.value}px`}, `pt:${element.path}`)}
                    className="w-11 h-5 text-center font-mono text-[10px] rounded border border-blue-300/60 bg-white dark:bg-neutral-950"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    disabled={isCodeLocked}
                    value={c.paddingLeft ?? 0}
                    onChange={(e) => emitStyle({'padding-left': `${e.target.value}px`}, `pl:${element.path}`)}
                    className="w-9 h-5 text-center font-mono text-[10px] rounded border border-blue-300/60 bg-white dark:bg-neutral-950 shrink-0"
                  />
                  <div className="flex-1 h-7 rounded bg-neutral-200/80 dark:bg-neutral-800 flex items-center justify-center font-mono text-[9px] text-neutral-700 dark:text-neutral-200 truncate px-1">
                    {c.width || 'auto'} × {c.height || 'auto'}
                  </div>
                  <input
                    type="number"
                    disabled={isCodeLocked}
                    value={c.paddingRight ?? 0}
                    onChange={(e) => emitStyle({'padding-right': `${e.target.value}px`}, `pr:${element.path}`)}
                    className="w-9 h-5 text-center font-mono text-[10px] rounded border border-blue-300/60 bg-white dark:bg-neutral-950 shrink-0"
                  />
                </div>
                <div className="flex justify-center">
                  <input
                    type="number"
                    disabled={isCodeLocked}
                    value={c.paddingBottom ?? 0}
                    onChange={(e) => emitStyle({'padding-bottom': `${e.target.value}px`}, `pb:${element.path}`)}
                    className="w-11 h-5 text-center font-mono text-[10px] rounded border border-blue-300/60 bg-white dark:bg-neutral-950"
                  />
                </div>
              </div>
              <input
                type="number"
                disabled={isCodeLocked}
                value={c.marginRight ?? 0}
                onChange={(e) => emitStyle({'margin-right': `${e.target.value}px`}, `mr:${element.path}`)}
                className="w-10 h-5 text-center font-mono text-[10px] rounded border border-amber-300/60 bg-white dark:bg-neutral-950 shrink-0"
              />
            </div>
            <div className="flex justify-center">
              <input
                type="number"
                disabled={isCodeLocked}
                value={c.marginBottom ?? 0}
                onChange={(e) => emitStyle({'margin-bottom': `${e.target.value}px`}, `mb:${element.path}`)}
                className="w-12 h-5 text-center font-mono text-[10px] rounded border border-amber-300/60 bg-white dark:bg-neutral-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="box-sizing">
              <select
                disabled={isCodeLocked}
                value={c.boxSizing || 'border-box'}
                onChange={(e) => emitStyle({'box-sizing': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                <option value="border-box">border-box</option>
                <option value="content-box">content-box</option>
              </select>
            </StudioField>
            <StudioField label="aspect-ratio">
              <input
                type="text"
                disabled={isCodeLocked}
                value={c.aspectRatio ?? ''}
                onChange={(e) => emitStyle({'aspect-ratio': e.target.value || null}, `ar:${element.path}`)}
                placeholder="16 / 9"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
          </div>
        </StudioSection>
      )}

      {/* Layout: Display, Flex Container + Item, Grid Container + Item */}
      {matches(searchQuery, 'layout', 'display', 'flex', 'grid', 'gap', 'float', 'align', 'justify') && (
        <StudioSection title="Layout (Display, Flex & Grid)">
          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="display">
              <select
                disabled={isCodeLocked}
                value={c.display || 'block'}
                onChange={(e) => emitStyle({display: e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {[
                  'block',
                  'inline',
                  'inline-block',
                  'flex',
                  'inline-flex',
                  'grid',
                  'inline-grid',
                  'flow-root',
                  'contents',
                  'table',
                  'none',
                ].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="gap">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap.gap ?? c.gap ?? ''}
                onChange={(e) => emitStyle({gap: e.target.value || null}, `gap:${element.path}`)}
                placeholder="12px ou 8px 16px"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="flex-direction">
              <select
                disabled={isCodeLocked}
                value={c.flexDirection || 'row'}
                onChange={(e) => emitStyle({'flex-direction': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['row', 'row-reverse', 'column', 'column-reverse'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="flex-wrap">
              <select
                disabled={isCodeLocked}
                value={c.flexWrap || 'nowrap'}
                onChange={(e) => emitStyle({'flex-wrap': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['nowrap', 'wrap', 'wrap-reverse'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="justify-content">
              <select
                disabled={isCodeLocked}
                value={c.justifyContent || 'flex-start'}
                onChange={(e) => emitStyle({'justify-content': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="align-items">
              <select
                disabled={isCodeLocked}
                value={c.alignItems || 'stretch'}
                onChange={(e) => emitStyle({'align-items': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['stretch', 'flex-start', 'center', 'flex-end', 'baseline'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="align-content">
              <select
                disabled={isCodeLocked}
                value={c.alignContent || 'normal'}
                onChange={(e) => emitStyle({'align-content': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['normal', 'flex-start', 'center', 'flex-end', 'space-between', 'stretch'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="justify-items">
              <select
                disabled={isCodeLocked}
                value={c.justifyItems || 'normal'}
                onChange={(e) => emitStyle({'justify-items': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['normal', 'start', 'center', 'end', 'stretch'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
          </div>

          {/* Flex Item Controls */}
          <div className="grid grid-cols-4 gap-1 pt-1 border-t border-neutral-100 dark:border-neutral-900">
            <StudioField label="grow">
              <input
                type="number"
                disabled={isCodeLocked}
                value={styleMap['flex-grow'] ?? c.flexGrow ?? '0'}
                onChange={(e) => emitStyle({'flex-grow': e.target.value || null}, `fg:${element.path}`)}
                className={`${STUDIO_INPUT_CLASS} h-7 font-mono px-1.5`}
              />
            </StudioField>
            <StudioField label="shrink">
              <input
                type="number"
                disabled={isCodeLocked}
                value={styleMap['flex-shrink'] ?? c.flexShrink ?? '1'}
                onChange={(e) => emitStyle({'flex-shrink': e.target.value || null}, `fsh:${element.path}`)}
                className={`${STUDIO_INPUT_CLASS} h-7 font-mono px-1.5`}
              />
            </StudioField>
            <StudioField label="basis">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['flex-basis'] ?? ''}
                onChange={(e) => emitStyle({'flex-basis': e.target.value || null}, `fb:${element.path}`)}
                placeholder="auto"
                className={`${STUDIO_INPUT_CLASS} h-7 font-mono px-1.5`}
              />
            </StudioField>
            <StudioField label="order">
              <input
                type="number"
                disabled={isCodeLocked}
                value={styleMap.order ?? c.order ?? '0'}
                onChange={(e) => emitStyle({order: e.target.value || null}, `ord:${element.path}`)}
                className={`${STUDIO_INPUT_CLASS} h-7 font-mono px-1.5`}
              />
            </StudioField>
          </div>

          {/* Grid Template + Placement */}
          <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-neutral-100 dark:border-neutral-900">
            <StudioField label="grid-template-columns">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['grid-template-columns'] ?? c.gridTemplateColumns ?? ''}
                onChange={(e) => emitStyle({'grid-template-columns': e.target.value || null}, `gtc:${element.path}`)}
                placeholder="repeat(3, 1fr)"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="grid-template-rows">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['grid-template-rows'] ?? c.gridTemplateRows ?? ''}
                onChange={(e) => emitStyle({'grid-template-rows': e.target.value || null}, `gtr:${element.path}`)}
                placeholder="auto 1fr"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="grid-column">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['grid-column'] ?? c.gridColumn ?? ''}
                onChange={(e) => emitStyle({'grid-column': e.target.value || null}, `gc:${element.path}`)}
                placeholder="1 / span 2"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="grid-row">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['grid-row'] ?? c.gridRow ?? ''}
                onChange={(e) => emitStyle({'grid-row': e.target.value || null}, `gr:${element.path}`)}
                placeholder="1 / 2"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="align-self">
              <select
                disabled={isCodeLocked}
                value={c.alignSelf || 'auto'}
                onChange={(e) => emitStyle({'align-self': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['auto', 'flex-start', 'center', 'flex-end', 'stretch', 'baseline'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="float / clear">
              <div className="flex gap-1">
                <select
                  disabled={isCodeLocked}
                  value={c.float || 'none'}
                  onChange={(e) => emitStyle({float: e.target.value})}
                  className={`${STUDIO_SELECT_CLASS} font-mono`}
                >
                  {['none', 'left', 'right'].map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
                <select
                  disabled={isCodeLocked}
                  value={c.clear || 'none'}
                  onChange={(e) => emitStyle({clear: e.target.value})}
                  className={`${STUDIO_SELECT_CLASS} font-mono`}
                >
                  {['none', 'both', 'left', 'right'].map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
            </StudioField>
          </div>
        </StudioSection>
      )}

      {/* Dimensions & Overflow */}
      {matches(searchQuery, 'dimensoes', 'width', 'height', 'overflow', 'object') && (
        <StudioSection title="Dimensões & Overflow" defaultOpen={false}>
          <div className="grid grid-cols-3 gap-1.5">
            <StudioField label="width">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap.width ?? c.width ?? ''}
                onChange={(e) => emitStyle({width: e.target.value || null}, `w:${element.path}`)}
                placeholder="auto"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="min-width">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['min-width'] ?? c.minWidth ?? ''}
                onChange={(e) => emitStyle({'min-width': e.target.value || null}, `minw:${element.path}`)}
                placeholder="0"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="max-width">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['max-width'] ?? c.maxWidth ?? ''}
                onChange={(e) => emitStyle({'max-width': e.target.value || null}, `maxw:${element.path}`)}
                placeholder="none"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="height">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap.height ?? c.height ?? ''}
                onChange={(e) => emitStyle({height: e.target.value || null}, `h:${element.path}`)}
                placeholder="auto"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="min-height">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['min-height'] ?? c.minHeight ?? ''}
                onChange={(e) => emitStyle({'min-height': e.target.value || null}, `minh:${element.path}`)}
                placeholder="0"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="max-height">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['max-height'] ?? c.maxHeight ?? ''}
                onChange={(e) => emitStyle({'max-height': e.target.value || null}, `maxh:${element.path}`)}
                placeholder="none"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="overflow-x">
              <select
                disabled={isCodeLocked}
                value={c.overflowX || 'visible'}
                onChange={(e) => emitStyle({'overflow-x': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['visible', 'hidden', 'auto', 'scroll', 'clip'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="overflow-y">
              <select
                disabled={isCodeLocked}
                value={c.overflowY || 'visible'}
                onChange={(e) => emitStyle({'overflow-y': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['visible', 'hidden', 'auto', 'scroll', 'clip'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="object-fit">
              <select
                disabled={isCodeLocked}
                value={c.objectFit || 'fill'}
                onChange={(e) => emitStyle({'object-fit': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['fill', 'cover', 'contain', 'none', 'scale-down'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="object-position">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['object-position'] ?? c.objectPosition ?? ''}
                onChange={(e) => emitStyle({'object-position': e.target.value || null}, `objp:${element.path}`)}
                placeholder="center"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
          </div>
        </StudioSection>
      )}

      {/* Position & Interactivity */}
      {matches(searchQuery, 'position', 'inset', 'top', 'left', 'right', 'bottom', 'z-index', 'cursor', 'pointer', 'user-select') && (
        <StudioSection title="Posição, Camadas & Interação" defaultOpen={false}>
          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="position">
              <select
                disabled={isCodeLocked}
                value={c.position || 'static'}
                onChange={(e) => emitStyle({position: e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['static', 'relative', 'absolute', 'fixed', 'sticky'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="z-index">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['z-index'] ?? (c.zIndex === 'auto' ? '' : c.zIndex ?? '')}
                onChange={(e) => emitStyle({'z-index': e.target.value || null}, `z:${element.path}`)}
                placeholder="auto"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {([
              ['top', 'top'],
              ['right', 'right'],
              ['bottom', 'bottom'],
              ['left', 'left'],
            ] as const).map(([prop, label]) => (
              <StudioField key={prop} label={label}>
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={styleMap[prop] ?? ''}
                  onChange={(e) => emitStyle({[prop]: e.target.value || null}, `${prop}:${element.path}`)}
                  placeholder="auto"
                  className={`${STUDIO_INPUT_CLASS} h-7 font-mono px-1.5`}
                />
              </StudioField>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="pointer-events">
              <select
                disabled={isCodeLocked}
                value={c.pointerEvents || 'auto'}
                onChange={(e) => emitStyle({'pointer-events': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['auto', 'none', 'all'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="user-select">
              <select
                disabled={isCodeLocked}
                value={c.userSelect || 'auto'}
                onChange={(e) => emitStyle({'user-select': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['auto', 'none', 'text', 'all'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="visibility">
              <select
                disabled={isCodeLocked}
                value={c.visibility || 'visible'}
                onChange={(e) => emitStyle({visibility: e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['visible', 'hidden', 'collapse'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="cursor">
              <select
                disabled={isCodeLocked}
                value={c.cursor || 'auto'}
                onChange={(e) => emitStyle({cursor: e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['auto', 'default', 'pointer', 'grab', 'grabbing', 'text', 'move', 'crosshair', 'not-allowed', 'wait', 'zoom-in'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="isolation">
              <select
                disabled={isCodeLocked}
                value={c.isolation || 'auto'}
                onChange={(e) => emitStyle({isolation: e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                <option value="auto">auto</option>
                <option value="isolate">isolate</option>
              </select>
            </StudioField>
            <StudioField label="scroll-behavior">
              <select
                disabled={isCodeLocked}
                value={c.scrollBehavior || 'auto'}
                onChange={(e) => emitStyle({'scroll-behavior': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                <option value="auto">auto</option>
                <option value="smooth">smooth</option>
              </select>
            </StudioField>
          </div>
        </StudioSection>
      )}

      {/* Typography Full */}
      {matches(searchQuery, 'font', 'tipografia', 'texto', 'line', 'letter', 'word', 'shadow', 'white-space') && (
        <StudioSection title="Tipografia completa" defaultOpen={false}>
          <StudioField label="font-family">
            <select
              disabled={isCodeLocked}
              value={FONT_FAMILIES.some((f) => f.value === styleMap['font-family']) ? styleMap['font-family'] : ''}
              onChange={(e) => emitStyle({'font-family': e.target.value || null})}
              className={STUDIO_SELECT_CLASS}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.label} value={f.value}>{f.label}</option>
              ))}
            </select>
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap['font-family'] ?? ''}
              onChange={(e) => emitStyle({'font-family': e.target.value || null}, `ff:${element.path}`)}
              placeholder="Fonte personalizada..."
              className={`${STUDIO_INPUT_CLASS} font-mono mt-1`}
            />
          </StudioField>
          <div className="grid grid-cols-3 gap-1.5">
            <StudioField label="font-size">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['font-size'] ?? `${c.fontSize}px`}
                onChange={(e) => emitStyle({'font-size': e.target.value || null}, `fs:${element.path}`)}
                placeholder="16px / 1.2rem"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="font-weight">
              <select
                disabled={isCodeLocked}
                value={String(c.fontWeight || '400')}
                onChange={(e) => emitStyle({'font-weight': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['100', '200', '300', '400', '500', '600', '700', '800', '900'].map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="font-style">
              <select
                disabled={isCodeLocked}
                value={c.fontStyle || 'normal'}
                onChange={(e) => emitStyle({'font-style': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                <option value="normal">normal</option>
                <option value="italic">italic</option>
                <option value="oblique">oblique</option>
              </select>
            </StudioField>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <StudioField label="line-height">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['line-height'] ?? c.lineHeight ?? ''}
                onChange={(e) => emitStyle({'line-height': e.target.value || null}, `lh:${element.path}`)}
                placeholder="1.5"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="letter-spacing">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['letter-spacing'] ?? c.letterSpacing ?? ''}
                onChange={(e) => emitStyle({'letter-spacing': e.target.value || null}, `ls:${element.path}`)}
                placeholder="0px"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="word-spacing">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['word-spacing'] ?? c.wordSpacing ?? ''}
                onChange={(e) => emitStyle({'word-spacing': e.target.value || null}, `ws:${element.path}`)}
                placeholder="normal"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
          </div>
          <div className="flex items-center justify-between gap-2">
            <SlidingSegmented<string>
              role="radiogroup"
              ariaLabel="Alinhamento do texto"
              size="sm"
              disabled={isCodeLocked}
              value={c.textAlign}
              onChange={(val) => emitStyle({'text-align': val})}
              items={[
                {id: 'left', label: <AlignLeft className="w-3.5 h-3.5" aria-hidden="true" />, ariaLabel: 'Esquerda'},
                {id: 'center', label: <AlignCenter className="w-3.5 h-3.5" aria-hidden="true" />, ariaLabel: 'Centro'},
                {id: 'right', label: <AlignRight className="w-3.5 h-3.5" aria-hidden="true" />, ariaLabel: 'Direita'},
                {id: 'justify', label: <AlignJustify className="w-3.5 h-3.5" aria-hidden="true" />, ariaLabel: 'Justificar'},
              ]}
            />
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={(e) => openPalette('color', e)}
              style={{backgroundColor: c.colorDisplay ?? c.color}}
              className="w-7 h-7 rounded-md border border-black/20 dark:border-white/25 cursor-pointer shrink-0"
              aria-label="Cor do texto"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="text-transform">
              <select
                disabled={isCodeLocked}
                value={c.textTransform || 'none'}
                onChange={(e) => emitStyle({'text-transform': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['none', 'uppercase', 'lowercase', 'capitalize'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="text-decoration">
              <select
                disabled={isCodeLocked}
                value={c.textDecoration || 'none'}
                onChange={(e) => emitStyle({'text-decoration': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['none', 'underline', 'line-through', 'overline', 'underline overline'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="white-space">
              <select
                disabled={isCodeLocked}
                value={c.whiteSpace || 'normal'}
                onChange={(e) => emitStyle({'white-space': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['normal', 'nowrap', 'pre', 'pre-wrap', 'pre-line', 'break-spaces'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="word-break">
              <select
                disabled={isCodeLocked}
                value={c.wordBreak || 'normal'}
                onChange={(e) => emitStyle({'word-break': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['normal', 'break-all', 'keep-all', 'break-word'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="text-indent">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['text-indent'] ?? c.textIndent ?? ''}
                onChange={(e) => emitStyle({'text-indent': e.target.value || null}, `ti:${element.path}`)}
                placeholder="0px"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="writing-mode">
              <select
                disabled={isCodeLocked}
                value={c.writingMode || 'horizontal-tb'}
                onChange={(e) => emitStyle({'writing-mode': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                <option value="horizontal-tb">horizontal-tb</option>
                <option value="vertical-rl">vertical-rl</option>
                <option value="vertical-lr">vertical-lr</option>
              </select>
            </StudioField>
          </div>
          <StudioField label="text-shadow">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap['text-shadow'] ?? ''}
              onChange={(e) => emitStyle({'text-shadow': e.target.value || null}, `ts:${element.path}`)}
              placeholder="0 2px 8px rgba(0,0,0,0.35)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
        </StudioSection>
      )}

      {/* Background Full */}
      {matches(searchQuery, 'background', 'fundo', 'gradiente', 'imagem', 'cor', 'blend') && (
        <StudioSection title="Background (Cores, Gradientes & Imagem)" defaultOpen={false}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
              background-color
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isCodeLocked}
                onClick={() => emitStyle({'background-color': 'transparent', 'background-image': null})}
                className="px-2 py-0.5 text-[10px] rounded border border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
              >
                transparent
              </button>
              <button
                type="button"
                disabled={isCodeLocked}
                onClick={(e) => openPalette('background-color', e)}
                style={{backgroundColor: c.backgroundTransparent ? undefined : c.backgroundColorDisplay ?? c.backgroundColor}}
                className="w-7 h-7 rounded-md border border-black/20 dark:border-white/25 cursor-pointer"
                aria-label="Cor de fundo"
              />
            </div>
          </div>

          <SlidingSegmented<'linear' | 'radial' | 'conic'>
            role="radiogroup"
            ariaLabel="Tipo de gradiente"
            layout="grid"
            size="xs"
            value={gradType}
            onChange={(t) => {
              setGradType(t);
              applyGradient(t, gradAngle, gradFrom, gradTo);
            }}
            items={[
              {id: 'linear', label: 'Linear'},
              {id: 'radial', label: 'Radial'},
              {id: 'conic', label: 'Cônico'},
            ]}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={(e) => openPalette('grad-from', e)}
              style={{backgroundColor: gradFrom}}
              className="w-6 h-6 rounded border border-black/20 cursor-pointer shrink-0"
            />
            <input
              type="range"
              min={0}
              max={360}
              disabled={isCodeLocked}
              value={gradAngle}
              onChange={(e) => {
                const a = Number(e.target.value);
                setGradAngle(a);
                applyGradient(gradType, a, gradFrom, gradTo);
              }}
              className="flex-1 accent-blue-600 dark:accent-sky-400 cursor-pointer"
            />
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={(e) => openPalette('grad-to', e)}
              style={{backgroundColor: gradTo}}
              className="w-6 h-6 rounded border border-black/20 cursor-pointer shrink-0"
            />
          </div>
          <div className="grid grid-cols-3 gap-1">
            {CSS_GRADIENT_PRESETS.map((g) => (
              <button
                key={g.id}
                type="button"
                disabled={isCodeLocked}
                onClick={() => {
                  setGradType('linear');
                  setGradAngle(g.angle);
                  setGradFrom(g.from);
                  setGradTo(g.to);
                  emitStyle({'background-image': `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`});
                }}
                className="h-6 rounded-md text-[10px] font-medium cursor-pointer border border-black/10 truncate px-1"
                style={{background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`}}
              >
                <span className={g.id === 'silver' ? 'text-neutral-800' : 'text-white'}>{g.label}</span>
              </button>
            ))}
          </div>

          <StudioField label="background-image">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap['background-image'] ?? ''}
              onChange={(e) => emitStyle({'background-image': e.target.value || null}, `bgi:${element.path}`)}
              placeholder="url(...) ou linear-gradient(...)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="background-size">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['background-size'] ?? c.backgroundSize ?? ''}
                onChange={(e) => emitStyle({'background-size': e.target.value || null}, `bgs:${element.path}`)}
                placeholder="cover / contain"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="background-position">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['background-position'] ?? c.backgroundPosition ?? ''}
                onChange={(e) => emitStyle({'background-position': e.target.value || null}, `bgp:${element.path}`)}
                placeholder="center"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="background-repeat">
              <select
                disabled={isCodeLocked}
                value={c.backgroundRepeat || 'repeat'}
                onChange={(e) => emitStyle({'background-repeat': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['repeat', 'no-repeat', 'repeat-x', 'repeat-y', 'space', 'round'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="background-attachment">
              <select
                disabled={isCodeLocked}
                value={c.backgroundAttachment || 'scroll'}
                onChange={(e) => emitStyle({'background-attachment': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['scroll', 'fixed', 'local'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="background-clip">
              <select
                disabled={isCodeLocked}
                value={c.backgroundClip || 'border-box'}
                onChange={(e) => emitStyle({'background-clip': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {['border-box', 'padding-box', 'content-box', 'text'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
            <StudioField label="background-blend-mode">
              <select
                disabled={isCodeLocked}
                value={c.backgroundBlendMode || 'normal'}
                onChange={(e) => emitStyle({'background-blend-mode': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                {BLEND_MODES.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </StudioField>
          </div>
        </StudioSection>
      )}

      {/* Individual Borders, Corner Radii & Outline */}
      {matches(searchQuery, 'border', 'borda', 'radius', 'outline', 'canto') && (
        <StudioSection title="Bordas individuais, Cantos & Outline" defaultOpen={false}>
          <div className="space-y-1.5">
            {([
              ['top', 'Topo', c.borderTopWidth, c.borderTopStyle, c.borderTopColor],
              ['right', 'Dir', c.borderRightWidth, c.borderRightStyle, c.borderRightColor],
              ['bottom', 'Base', c.borderBottomWidth, c.borderBottomStyle, c.borderBottomColor],
              ['left', 'Esq', c.borderLeftWidth, c.borderLeftStyle, c.borderLeftColor],
            ] as const).map(([side, label, w, st, col]) => (
              <div key={side} className="grid grid-cols-[36px_1fr_1fr_28px] items-center gap-1">
                <span className="text-[10px] font-mono text-neutral-500">{label}</span>
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={styleMap[`border-${side}-width`] ?? w ?? '0px'}
                  onChange={(e) => emitStyle({[`border-${side}-width`]: e.target.value || null}, `bw-${side}:${element.path}`)}
                  className={`${STUDIO_INPUT_CLASS} h-7 font-mono px-1.5`}
                />
                <select
                  disabled={isCodeLocked}
                  value={styleMap[`border-${side}-style`] ?? st ?? 'none'}
                  onChange={(e) => emitStyle({[`border-${side}-style`]: e.target.value})}
                  className={`${STUDIO_SELECT_CLASS} h-7 font-mono px-1`}
                >
                  {['none', 'solid', 'dashed', 'dotted', 'double', 'groove', 'ridge'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={isCodeLocked}
                  onClick={(e) => openPalette(`border-${side}-color` as NonNullable<typeof paletteTarget>['prop'], e)}
                  style={{backgroundColor: col && col !== 'transparent' ? col : undefined}}
                  className="w-7 h-7 rounded border border-black/20 dark:border-white/25 cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1 pt-1.5 border-t border-neutral-100 dark:border-neutral-900">
            {([
              ['border-top-left-radius', 'TL', c.borderTopLeftRadius ?? 0],
              ['border-top-right-radius', 'TR', c.borderTopRightRadius ?? 0],
              ['border-bottom-right-radius', 'BR', c.borderBottomRightRadius ?? 0],
              ['border-bottom-left-radius', 'BL', c.borderBottomLeftRadius ?? 0],
            ] as const).map(([prop, lbl, val]) => (
              <StudioField key={prop} label={lbl}>
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={styleMap[prop] ?? `${val}px`}
                  onChange={(e) => emitStyle({[prop]: e.target.value || null}, `${prop}:${element.path}`)}
                  className={`${STUDIO_INPUT_CLASS} h-7 font-mono px-1.5`}
                />
              </StudioField>
            ))}
          </div>

          <StudioField label="outline">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap.outline ?? ''}
              onChange={(e) => emitStyle({outline: e.target.value || null}, `out:${element.path}`)}
              placeholder="2px solid #2563eb"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
        </StudioSection>
      )}

      {/* Effects, Filters, Clip-Path, Blend */}
      {matches(searchQuery, 'shadow', 'sombra', 'filter', 'backdrop', 'blend', 'clip', 'opacity') && (
        <StudioSection title="Sombras, Filtros, Clip-Path & Blend" defaultOpen={false}>
          <StudioField label="opacity" hint={`${c.opacity}%`}>
            <input
              type="range"
              min={0}
              max={100}
              disabled={isCodeLocked}
              value={c.opacity}
              onChange={(e) => emitStyle({opacity: String(Number(e.target.value) / 100)}, `op:${element.path}`)}
              className="w-full accent-blue-600 dark:accent-sky-400 cursor-pointer"
            />
          </StudioField>
          <StudioField label="box-shadow">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap['box-shadow'] ?? ''}
              onChange={(e) => emitStyle({'box-shadow': e.target.value || null}, `bs:${element.path}`)}
              placeholder="0 10px 30px rgba(0,0,0,0.2)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
          <StudioField label="filter (livre)">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap.filter ?? ''}
              onChange={(e) => emitStyle({filter: e.target.value || null}, `flt:${element.path}`)}
              placeholder="blur(4px) saturate(140%) contrast(110%)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
          <StudioField label="backdrop-filter">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap['backdrop-filter'] ?? ''}
              onChange={(e) => emitStyle({'backdrop-filter': e.target.value || null}, `bf:${element.path}`)}
              placeholder="blur(12px) saturate(160%)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
          <StudioField label="mix-blend-mode">
            <select
              disabled={isCodeLocked}
              value={c.mixBlendMode || 'normal'}
              onChange={(e) => emitStyle({'mix-blend-mode': e.target.value})}
              className={`${STUDIO_SELECT_CLASS} font-mono`}
            >
              {BLEND_MODES.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </StudioField>
          <StudioField label="clip-path">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap['clip-path'] ?? ''}
              onChange={(e) => emitStyle({'clip-path': e.target.value || null}, `cp:${element.path}`)}
              placeholder="polygon(...)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
            <div className="flex flex-wrap gap-1 mt-1">
              {CLIP_PATH_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  disabled={isCodeLocked}
                  onClick={() => emitStyle({'clip-path': p.value || null})}
                  className="px-2 py-0.5 text-[10px] rounded border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </StudioField>
        </StudioSection>
      )}

      {/* Transform 2D/3D, Transition & Animation */}
      {matches(searchQuery, 'transform', 'transition', 'animation', 'keyframes', '3d', 'origin') && (
        <StudioSection
          title="Transform 2D/3D, Transição & Animação"
          defaultOpen={false}
          action={
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={() => emitStyle({transform: null, transition: null, animation: null})}
              className="inline-flex items-center gap-1 text-[10px] text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Limpar</span>
            </button>
          }
        >
          <StudioField label="transform">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap.transform ?? ''}
              onChange={(e) => emitStyle({transform: e.target.value || null}, `tr:${element.path}`)}
              placeholder="translate(0, 0) scale(1) rotate(0deg) skew(0deg)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
          <div className="grid grid-cols-2 gap-1.5">
            <StudioField label="transform-origin">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['transform-origin'] ?? ''}
                onChange={(e) => emitStyle({'transform-origin': e.target.value || null}, `tro:${element.path}`)}
                placeholder="center center"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="perspective">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap.perspective ?? ''}
                onChange={(e) => emitStyle({perspective: e.target.value || null}, `persp:${element.path}`)}
                placeholder="800px"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
            <StudioField label="backface-visibility">
              <select
                disabled={isCodeLocked}
                value={c.backfaceVisibility || 'visible'}
                onChange={(e) => emitStyle({'backface-visibility': e.target.value})}
                className={`${STUDIO_SELECT_CLASS} font-mono`}
              >
                <option value="visible">visible</option>
                <option value="hidden">hidden</option>
              </select>
            </StudioField>
            <StudioField label="will-change">
              <input
                type="text"
                disabled={isCodeLocked}
                value={styleMap['will-change'] ?? ''}
                onChange={(e) => emitStyle({'will-change': e.target.value || null}, `wc:${element.path}`)}
                placeholder="transform, opacity"
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </StudioField>
          </div>
          <StudioField label="transition">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap.transition ?? ''}
              onChange={(e) => emitStyle({transition: e.target.value || null}, `trans:${element.path}`)}
              placeholder="all 240ms cubic-bezier(0.22,1,0.36,1)"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
          <StudioField label="animation">
            <input
              type="text"
              disabled={isCodeLocked}
              value={styleMap.animation ?? ''}
              onChange={(e) => emitStyle({animation: e.target.value || null}, `anim:${element.path}`)}
              placeholder="nome 1s ease infinite alternate"
              className={`${STUDIO_INPUT_CLASS} font-mono`}
            />
          </StudioField>
          <div className="grid grid-cols-2 gap-1">
            {CSS_ANIMATION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isCodeLocked}
                onClick={() => onApplyAnimationPreset(element.path, preset.id)}
                className="h-7 px-2 text-[10px] rounded-md border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </StudioSection>
      )}

      {/* Arbitrary inline CSS property editor */}
      {matches(searchQuery, 'inline', 'propriedade', 'livre', 'custom', 'style') && (
        <StudioSection title={`Declarações inline (${inlineEntries.length})`} defaultOpen={true}>
          {inlineEntries.length === 0 ? (
            <p className="text-[11px] text-neutral-400">
              Adicione qualquer propriedade CSS válida abaixo (incluindo variáveis --*).
            </p>
          ) : (
            <div className="space-y-1">
              {inlineEntries.map(([prop, val]) => (
                <div key={prop} className="flex items-center gap-1">
                  <span
                    title={prop}
                    className="font-mono text-[10px] text-sky-700 dark:text-sky-300 truncate w-24 shrink-0"
                  >
                    {prop}
                  </span>
                  <input
                    type="text"
                    disabled={isCodeLocked}
                    value={val}
                    onChange={(e) =>
                      emitStyle({[prop]: e.target.value || null}, `inl:${element.path}:${prop}`)
                    }
                    className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px] flex-1 min-w-0`}
                  />
                  <button
                    type="button"
                    disabled={isCodeLocked}
                    onClick={() => emitStyle({[prop]: null})}
                    className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-1 pt-1.5 border-t border-neutral-100 dark:border-neutral-900">
            <input
              type="text"
              disabled={isCodeLocked}
              value={customProp}
              onChange={(e) => setCustomProp(e.target.value)}
              placeholder="propriedade"
              className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px]`}
            />
            <input
              type="text"
              disabled={isCodeLocked}
              value={customVal}
              onChange={(e) => setCustomVal(e.target.value)}
              placeholder="valor"
              className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px] w-24 shrink-0`}
            />
            <button
              type="button"
              disabled={isCodeLocked || !customProp.trim() || !customVal.trim()}
              onClick={() => {
                emitStyle({[customProp.trim().toLowerCase()]: customVal.trim()});
                setCustomProp('');
                setCustomVal('');
              }}
              className="h-7 px-2 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer disabled:opacity-40 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </StudioSection>
      )}

      {/* Media queries, :root vars & direct CSS editor */}
      {matches(searchQuery, 'media', 'root', 'variaveis', 'codigo', 'css') && (
        <StudioSection title="@media, :root e CSS direto" defaultOpen={false}>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={() => onAddResponsiveRule(768)}
              className="h-7 text-[11px] rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              @media ≤768px
            </button>
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={() => onAddResponsiveRule(480)}
              className="h-7 text-[11px] rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              @media ≤480px
            </button>
          </div>

          <div className="space-y-1">
            {rootVars.map((v, idx) => (
              <div key={`${v.name}-${idx}`} className="flex items-center gap-1">
                <span className="font-mono text-[10px] text-neutral-500 truncate w-20 shrink-0">{v.name}</span>
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={v.value}
                  onChange={(e) => {
                    const next = [...rootVars];
                    next[idx] = {...v, value: e.target.value};
                    handleSaveRootVars(next);
                  }}
                  className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px] flex-1 min-w-0`}
                />
                <button
                  type="button"
                  disabled={isCodeLocked}
                  onClick={() => handleSaveRootVars(rootVars.filter((_, i) => i !== idx))}
                  className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
            <div className="flex gap-1">
              <input
                type="text"
                disabled={isCodeLocked}
                value={newVarName}
                onChange={(e) => setNewVarName(e.target.value)}
                placeholder="--variavel"
                className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px]`}
              />
              <input
                type="text"
                disabled={isCodeLocked}
                value={newVarValue}
                onChange={(e) => setNewVarValue(e.target.value)}
                placeholder="#2563eb"
                className={`${STUDIO_INPUT_CLASS} h-7 font-mono text-[11px] w-20 shrink-0`}
              />
              <button
                type="button"
                disabled={isCodeLocked || !newVarName.trim()}
                onClick={() => {
                  const name = newVarName.trim().startsWith('--') ? newVarName.trim() : `--${newVarName.trim()}`;
                  handleSaveRootVars([...rootVars, {name, value: newVarValue.trim() || '#2563eb'}]);
                  setNewVarName('');
                }}
                className="h-7 px-2 rounded-lg border border-neutral-200 dark:border-neutral-800 cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <StudioField label="Folha CSS completa">
            <textarea
              rows={7}
              disabled={isCodeLocked}
              value={cssDraft}
              onChange={(e) => setCssDraft(e.target.value)}
              spellCheck={false}
              className="w-full p-2 font-mono text-[11px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-blue-600 dark:focus:border-sky-400 resize-y"
            />
            <button
              type="button"
              disabled={isCodeLocked || cssDraft === cssCode}
              onClick={() => onUpdateCssCode(cssDraft, 'CSS atualizado')}
              className="mt-1 inline-flex items-center gap-1.5 h-7 px-2.5 text-[11px] font-semibold rounded-md bg-blue-600 text-white dark:bg-sky-500 dark:text-neutral-950 disabled:opacity-40 cursor-pointer"
            >
              <Code2 className="w-3 h-3" aria-hidden="true" />
              <span>Aplicar CSS</span>
            </button>
          </StudioField>
        </StudioSection>
      )}

      {paletteTarget && !isCodeLocked && (
        <ColorPalettePopover
          key={`${element.path}-${paletteTarget.prop}`}
          initialColor={resolveColorObj(
            paletteTarget.prop === 'color'
              ? c.colorDisplay ?? c.color
              : paletteTarget.prop === 'background-color'
              ? c.backgroundColorDisplay ?? c.backgroundColor
              : paletteTarget.prop === 'grad-from'
              ? gradFrom
              : paletteTarget.prop === 'grad-to'
              ? gradTo
              : styleMap[paletteTarget.prop] || '#cbd5e1'
          )}
          anchorRect={paletteTarget.anchorRect}
          onChangeColor={(code) => {
            if (paletteTarget.prop === 'grad-from') {
              setGradFrom(code);
              applyGradient(gradType, gradAngle, code, gradTo);
            } else if (paletteTarget.prop === 'grad-to') {
              setGradTo(code);
              applyGradient(gradType, gradAngle, gradFrom, code);
            } else if (paletteTarget.prop === 'background-color') {
              emitStyle({'background-color': code, 'background-image': null}, `bg:${element.path}`);
            } else {
              emitStyle({[paletteTarget.prop]: code}, `${paletteTarget.prop}:${element.path}`);
            }
          }}
          onClose={() => setPaletteTarget(null)}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Advanced JS & Next.js Tabs (Visual Builders + Direct Code Editor)         */
/* -------------------------------------------------------------------------- */

export function AdvancedJsInspectorTab({
  jsCode,
  selectedElement,
  isCodeLocked,
  onUpdateJs,
}: {
  jsCode: string;
  selectedElement: VisualElementSnapshot | null;
  isCodeLocked: boolean;
  onUpdateJs: (nextJs: string, toast?: string) => void;
}) {
  const [draft, setDraft] = useState(jsCode);
  useEffect(() => setDraft(jsCode), [jsCode]);

  return (
    <div className="space-y-0">
      <JsInspectorTab
        jsCode={jsCode}
        selectedElement={selectedElement}
        isCodeLocked={isCodeLocked}
        onUpdateJs={onUpdateJs}
      />
      <div className="border-t border-neutral-200/80 dark:border-neutral-800/80">
        <StudioSection title="Código JavaScript completo" defaultOpen={true}>
          <textarea
            rows={10}
            disabled={isCodeLocked}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            spellCheck={false}
            placeholder="// Escreva qualquer lógica JavaScript..."
            className="w-full p-2 font-mono text-[11px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-blue-600 dark:focus:border-sky-400 resize-y"
          />
          <button
            type="button"
            disabled={isCodeLocked || draft === jsCode}
            onClick={() => onUpdateJs(draft, 'JavaScript atualizado')}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[11px] font-semibold rounded-md bg-blue-600 text-white dark:bg-sky-500 dark:text-neutral-950 disabled:opacity-40 cursor-pointer"
          >
            <Code2 className="w-3 h-3" aria-hidden="true" />
            <span>Aplicar JS</span>
          </button>
        </StudioSection>
      </div>
    </div>
  );
}

export function AdvancedNextJsInspectorTab({
  nextjsCode,
  isCodeLocked,
  onUpdateNextjs,
}: {
  nextjsCode: string;
  isCodeLocked: boolean;
  onUpdateNextjs: (nextCode: string, toast?: string) => void;
}) {
  const [draft, setDraft] = useState(nextjsCode);
  useEffect(() => setDraft(nextjsCode), [nextjsCode]);

  return (
    <div className="space-y-0">
      <NextJsInspectorTab
        nextjsCode={nextjsCode}
        isCodeLocked={isCodeLocked}
        onUpdateNextjs={onUpdateNextjs}
      />
      <div className="border-t border-neutral-200/80 dark:border-neutral-800/80">
        <StudioSection title="Código Next.js completo (app/page.tsx)" defaultOpen={true}>
          <textarea
            rows={10}
            disabled={isCodeLocked}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            spellCheck={false}
            placeholder="'use client';\nexport default function Page() { ... }"
            className="w-full p-2 font-mono text-[11px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-blue-600 dark:focus:border-sky-400 resize-y"
          />
          <button
            type="button"
            disabled={isCodeLocked || draft === nextjsCode}
            onClick={() => onUpdateNextjs(draft, 'Next.js atualizado')}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[11px] font-semibold rounded-md bg-blue-600 text-white dark:bg-sky-500 dark:text-neutral-950 disabled:opacity-40 cursor-pointer"
          >
            <Code2 className="w-3 h-3" aria-hidden="true" />
            <span>Aplicar Next.js</span>
          </button>
        </StudioSection>
      </div>
    </div>
  );
}
