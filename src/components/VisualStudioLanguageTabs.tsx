import {useEffect, useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
} from 'lucide-react';
import {VisualElementSnapshot} from '../utils/visualEdit';
import {
  JS_ACTION_OPTIONS,
  JS_AUTOMATIONS,
  JS_TRIGGER_OPTIONS,
  JsActionType,
  JsAutomationId,
  JsStudioConfig,
  JsTriggerType,
  JsVisualAction,
  JsVisualRule,
  NEXTJS_COMPONENT_LIBRARY,
  NextJsComponentInstance,
  NextJsComponentKind,
  NextJsEffectKind,
  NextJsStudioConfig,
  makeStudioId,
  parseJsStudioConfig,
  parseNextJsStudioConfig,
  writeJsStudioConfig,
  writeNextJsStudioConfig,
} from '../utils/visualStudio';
import {
  STUDIO_INPUT_CLASS,
  STUDIO_SELECT_CLASS,
  StudioField,
  StudioSection,
} from './VisualStudioControls';

function getSuggestedSelector(el: VisualElementSnapshot | null): string {
  if (!el || el.isBody) return 'button';
  if (el.id) return `#${el.id}`;
  const firstClass = (el.className || '').split(/\s+/).filter(Boolean)[0];
  if (firstClass) return `.${firstClass}`;
  return el.canonicalTag;
}

function CommaListInput({
  values,
  onChangeValues,
  placeholder,
  disabled,
  className,
}: {
  values: string[];
  onChangeValues: (next: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const joined = values.join(', ');
  const [draft, setDraft] = useState(joined);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(joined);
    }
  }, [joined, focused]);

  return (
    <input
      type="text"
      disabled={disabled}
      value={draft}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        const parsed = draft
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        setDraft(parsed.join(', '));
        onChangeValues(parsed);
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        onChangeValues(
          raw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        );
      }}
      className={className}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  JavaScript Zero-Code Studio Tab                                           */
/* -------------------------------------------------------------------------- */

export function JsInspectorTab({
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
  const config: JsStudioConfig = parseJsStudioConfig(jsCode);
  const commit = (next: JsStudioConfig, toast?: string) => {
    onUpdateJs(writeJsStudioConfig(jsCode, next), toast);
  };

  const addRule = () => {
    const sel = getSuggestedSelector(selectedElement);
    const newRule: JsVisualRule = {
      id: makeStudioId('rule'),
      name: `Ação ${config.rules.length + 1}`,
      enabled: true,
      trigger: 'click',
      selector: sel,
      actions: [
        {
          id: makeStudioId('act'),
          type: 'toast',
          targetSelector: '',
          value: 'Botão clicado!',
        },
      ],
    };
    commit({...config, rules: [...config.rules, newRule]}, 'Regra JS adicionada');
  };

  const updateRule = (id: string, patch: Partial<JsVisualRule>) => {
    commit({
      ...config,
      rules: config.rules.map((r) => (r.id === id ? {...r, ...patch} : r)),
    });
  };

  const removeRule = (id: string) => {
    commit({...config, rules: config.rules.filter((r) => r.id !== id)}, 'Regra removida');
  };

  const addAction = (ruleId: string) => {
    const newAct: JsVisualAction = {
      id: makeStudioId('act'),
      type: 'set-text',
      targetSelector: getSuggestedSelector(selectedElement),
      value: 'Novo texto',
    };
    commit({
      ...config,
      rules: config.rules.map((r) =>
        r.id === ruleId ? {...r, actions: [...r.actions, newAct]} : r
      ),
    });
  };

  const updateAction = (
    ruleId: string,
    actionId: string,
    patch: Partial<JsVisualAction>
  ) => {
    commit({
      ...config,
      rules: config.rules.map((r) =>
        r.id === ruleId
          ? {
              ...r,
              actions: r.actions.map((a) => (a.id === actionId ? {...a, ...patch} : a)),
            }
          : r
      ),
    });
  };

  const removeAction = (ruleId: string, actionId: string) => {
    commit({
      ...config,
      rules: config.rules.map((r) =>
        r.id === ruleId ? {...r, actions: r.actions.filter((a) => a.id !== actionId)} : r
      ),
    });
  };

  const toggleAutomation = (id: JsAutomationId) => {
    const exists = config.automations.includes(id);
    commit(
      {
        ...config,
        automations: exists
          ? config.automations.filter((a) => a !== id)
          : [...config.automations, id],
      },
      exists ? 'Automação desativada' : 'Automação ativada'
    );
  };

  return (
    <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
      <StudioSection
        title="Regras de interação (Eventos)"
        action={
          <button
            type="button"
            disabled={isCodeLocked}
            onClick={addRule}
            className="inline-flex items-center gap-1 h-6 px-2 text-[11px] font-semibold rounded-md bg-blue-600 text-white dark:bg-sky-500 dark:text-neutral-950 hover:bg-blue-700 dark:hover:bg-sky-400 cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>Nova</span>
          </button>
        }
      >
        {config.rules.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Crie interações sem código: ao clicar em um botão, mostre um aviso, mude um texto, some um contador, salve no navegador ou alterne o tema.
          </p>
        ) : (
          <div className="space-y-3">
            {config.rules.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 p-2.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    disabled={isCodeLocked}
                    value={rule.name}
                    onChange={(e) => updateRule(rule.id, {name: e.target.value})}
                    className="flex-1 min-w-0 bg-transparent text-xs font-semibold text-neutral-900 dark:text-neutral-100 focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1 text-[10px] text-neutral-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) => updateRule(rule.id, {enabled: e.target.checked})}
                      className="accent-blue-600 dark:accent-sky-400"
                    />
                    <span>Ativa</span>
                  </label>
                  <button
                    type="button"
                    disabled={isCodeLocked}
                    onClick={() => removeRule(rule.id)}
                    aria-label="Excluir regra"
                    className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <StudioField label="Quando">
                    <select
                      disabled={isCodeLocked}
                      value={rule.trigger}
                      onChange={(e) =>
                        updateRule(rule.id, {trigger: e.target.value as JsTriggerType})
                      }
                      className={STUDIO_SELECT_CLASS}
                    >
                      {JS_TRIGGER_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </StudioField>

                  {rule.trigger === 'timer' ? (
                    <StudioField label="Intervalo (ms)">
                      <input
                        type="number"
                        min={250}
                        step={250}
                        disabled={isCodeLocked}
                        value={rule.intervalMs ?? 3000}
                        onChange={(e) =>
                          updateRule(rule.id, {intervalMs: Number(e.target.value) || 3000})
                        }
                        className={`${STUDIO_INPUT_CLASS} font-mono`}
                      />
                    </StudioField>
                  ) : rule.trigger !== 'load' ? (
                    <StudioField label="Elemento (seletor)">
                      <input
                        type="text"
                        disabled={isCodeLocked}
                        value={rule.selector}
                        onChange={(e) => updateRule(rule.id, {selector: e.target.value})}
                        placeholder="#id, .classe ou button"
                        className={`${STUDIO_INPUT_CLASS} font-mono`}
                      />
                    </StudioField>
                  ) : null}
                </div>

                <div className="space-y-2 pt-1.5 border-t border-neutral-200/70 dark:border-neutral-800/70">
                  {rule.actions.map((act) => {
                    const meta =
                      JS_ACTION_OPTIONS.find((o) => o.id === act.type) ?? JS_ACTION_OPTIONS[0];
                    return (
                      <div key={act.id} className="space-y-1.5">
                        <div className="flex items-center gap-1">
                          <select
                            disabled={isCodeLocked}
                            value={act.type}
                            onChange={(e) =>
                              updateAction(rule.id, act.id, {
                                type: e.target.value as JsActionType,
                              })
                            }
                            className={`${STUDIO_SELECT_CLASS} flex-1 min-w-0`}
                          >
                            {JS_ACTION_OPTIONS.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={isCodeLocked}
                            onClick={() => removeAction(rule.id, act.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-500 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        {meta.needsTarget && (
                          <input
                            type="text"
                            disabled={isCodeLocked}
                            value={act.targetSelector}
                            onChange={(e) =>
                              updateAction(rule.id, act.id, {targetSelector: e.target.value})
                            }
                            placeholder="Alvo (ex: #titulo, .card)"
                            className={`${STUDIO_INPUT_CLASS} font-mono`}
                          />
                        )}
                        {meta.valueLabel !== 'Sem valor' && (
                          <input
                            type="text"
                            disabled={isCodeLocked}
                            value={act.value}
                            onChange={(e) =>
                              updateAction(rule.id, act.id, {value: e.target.value})
                            }
                            placeholder={meta.valueLabel}
                            className={STUDIO_INPUT_CLASS}
                          />
                        )}
                        {meta.extraLabel && (
                          <input
                            type="text"
                            disabled={isCodeLocked}
                            value={act.extra ?? ''}
                            onChange={(e) =>
                              updateAction(rule.id, act.id, {extra: e.target.value})
                            }
                            placeholder={meta.extraLabel}
                            className={STUDIO_INPUT_CLASS}
                          />
                        )}
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    disabled={isCodeLocked}
                    onClick={() => addAction(rule.id)}
                    className="w-full h-7 text-[11px] font-medium rounded-lg border border-dashed border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                  >
                    + Adicionar ação nesta regra
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StudioSection>

      <StudioSection title="Automações prontas (1 clique)">
        <div className="space-y-1.5">
          {JS_AUTOMATIONS.map((auto) => {
            const active = config.automations.includes(auto.id);
            return (
              <button
                key={auto.id}
                type="button"
                disabled={isCodeLocked}
                onClick={() => toggleAutomation(auto.id)}
                className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'border-blue-500/70 bg-blue-50/70 dark:border-sky-500/60 dark:bg-sky-950/30'
                    : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    {auto.label}
                  </div>
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-snug">
                    {auto.description}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-semibold shrink-0 ${
                    active ? 'text-blue-600 dark:text-sky-400' : 'text-neutral-400'
                  }`}
                >
                  {active ? 'Ativo' : 'Ativar'}
                </span>
              </button>
            );
          })}
        </div>
      </StudioSection>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Next.js App Router Zero-Code Studio Tab                                   */
/* -------------------------------------------------------------------------- */

export function NextJsInspectorTab({
  nextjsCode,
  isCodeLocked,
  onUpdateNextjs,
}: {
  nextjsCode: string;
  isCodeLocked: boolean;
  onUpdateNextjs: (nextCode: string, toast?: string) => void;
}) {
  const config: NextJsStudioConfig = parseNextJsStudioConfig(nextjsCode);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const commit = (next: NextJsStudioConfig, toast?: string) => {
    onUpdateNextjs(writeNextJsStudioConfig(nextjsCode, next), toast);
  };

  const addComponent = (kind: NextJsComponentKind) => {
    const def = NEXTJS_COMPONENT_LIBRARY.find((c) => c.kind === kind);
    if (!def) return;
    const inst: NextJsComponentInstance = {
      id: makeStudioId('nx'),
      ...def.defaults,
    };
    commit(
      {...config, components: [...config.components, inst]},
      `${def.label} adicionado em Next.js`
    );
    setSelectedId(inst.id);
  };

  const updateComponent = (id: string, patch: Partial<NextJsComponentInstance>) => {
    commit({
      ...config,
      components: config.components.map((c) => (c.id === id ? {...c, ...patch} : c)),
    });
  };

  const moveComponent = (id: string, dir: 'up' | 'down') => {
    const idx = config.components.findIndex((c) => c.id === id);
    if (idx === -1) return;
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= config.components.length) return;
    const copy = [...config.components];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    commit({...config, components: copy});
  };

  const activeComp = config.components.find((c) => c.id === selectedId) ?? null;

  return (
    <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
      <StudioSection title="Página App Router (Next.js)">
        <div className="space-y-2.5">
          <label className="flex items-center justify-between gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
            <span>
              Diretiva <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800">&apos;use client&apos;</code>
            </span>
            <input
              type="checkbox"
              disabled={isCodeLocked}
              checked={config.useClient}
              onChange={(e) =>
                commit(
                  {...config, useClient: e.target.checked},
                  e.target.checked ? 'Modo Client Component ativo' : 'Modo Server Component ativo'
                )
              }
              className="accent-blue-600 dark:accent-sky-400"
            />
          </label>
          <StudioField label="Título da página">
            <input
              type="text"
              disabled={isCodeLocked}
              value={config.pageTitle}
              placeholder="Ex.: Minha página Next.js"
              onChange={(e) => commit({...config, pageTitle: e.target.value})}
              className={STUDIO_INPUT_CLASS}
            />
          </StudioField>
          <StudioField label="Descrição / Metadata">
            <input
              type="text"
              disabled={isCodeLocked}
              value={config.pageDescription}
              placeholder="Resumo curto para SEO e subtítulo"
              onChange={(e) => commit({...config, pageDescription: e.target.value})}
              className={STUDIO_INPUT_CLASS}
            />
          </StudioField>
        </div>
      </StudioSection>

      <StudioSection
        title={`Navegação <Link> (${config.navLinks.length})`}
        defaultOpen={config.navLinks.length > 0}
        action={
          <button
            type="button"
            disabled={isCodeLocked}
            onClick={() =>
              commit(
                {
                  ...config,
                  navLinks: [
                    ...config.navLinks,
                    {
                      id: makeStudioId('lnk'),
                      label: `Link ${config.navLinks.length + 1}`,
                      href: '#secao',
                    },
                  ],
                },
                'Link Next.js adicionado'
              )
            }
            className="inline-flex items-center gap-1 h-6 px-2 text-[11px] font-semibold rounded-md bg-blue-600 text-white dark:bg-sky-500 dark:text-neutral-950 cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>Link</span>
          </button>
        }
      >
        {config.navLinks.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Adicione links com <code className="font-mono text-[11px]">next/link</code> sem escrever código.
          </p>
        ) : (
          <div className="space-y-1.5">
            {config.navLinks.map((lnk) => (
              <div key={lnk.id} className="flex items-center gap-1">
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={lnk.label}
                  onChange={(e) =>
                    commit({
                      ...config,
                      navLinks: config.navLinks.map((x) =>
                        x.id === lnk.id ? {...x, label: e.target.value} : x
                      ),
                    })
                  }
                  placeholder="Rótulo"
                  className={`${STUDIO_INPUT_CLASS} flex-1 min-w-0`}
                />
                <input
                  type="text"
                  disabled={isCodeLocked}
                  value={lnk.href}
                  onChange={(e) =>
                    commit({
                      ...config,
                      navLinks: config.navLinks.map((x) =>
                        x.id === lnk.id ? {...x, href: e.target.value} : x
                      ),
                    })
                  }
                  placeholder="/sobre ou #id"
                  className={`${STUDIO_INPUT_CLASS} font-mono w-24 shrink-0`}
                />
                <button
                  type="button"
                  disabled={isCodeLocked}
                  onClick={() =>
                    commit(
                      {...config, navLinks: config.navLinks.filter((x) => x.id !== lnk.id)},
                      'Link removido'
                    )
                  }
                  className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </StudioSection>

      <StudioSection title="Blocos Next.js prontos (1 clique)">
        <div className="grid grid-cols-2 gap-1.5">
          {NEXTJS_COMPONENT_LIBRARY.map((item) => (
            <button
              key={item.kind}
              type="button"
              disabled={isCodeLocked}
              onClick={() => addComponent(item.kind)}
              className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:border-blue-400 dark:hover:border-sky-500 hover:bg-blue-50/50 dark:hover:bg-sky-950/25 text-left transition-colors cursor-pointer disabled:opacity-40"
            >
              <div className="text-[11px] font-semibold text-neutral-900 dark:text-neutral-100 leading-tight">
                {item.label}
              </div>
              <div className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-2">
                {item.description}
              </div>
            </button>
          ))}
        </div>
      </StudioSection>

      <StudioSection title={`Na página (${config.components.length})`}>
        {config.components.length === 0 ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Clique em um bloco acima para inserir uma seção interativa em Next.js.
          </p>
        ) : (
          <div className="space-y-1.5">
            {config.components.map((comp, idx) => (
              <div
                key={comp.id}
                onClick={() => setSelectedId(comp.id === selectedId ? null : comp.id)}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border cursor-pointer transition-colors ${
                  comp.id === selectedId
                    ? 'border-blue-500 bg-blue-50/60 dark:border-sky-500 dark:bg-sky-950/30'
                    : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                    {comp.title}
                  </div>
                  <div className="text-[10px] text-neutral-400">{comp.kind}</div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    disabled={idx === 0 || isCodeLocked}
                    onClick={() => moveComponent(comp.id, 'up')}
                    className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === config.components.length - 1 || isCodeLocked}
                    onClick={() => moveComponent(comp.id, 'down')}
                    className="p-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isCodeLocked}
                    onClick={() => {
                      commit(
                        {...config, components: config.components.filter((c) => c.id !== comp.id)},
                        'Bloco Next.js removido'
                      );
                      if (selectedId === comp.id) setSelectedId(null);
                    }}
                    className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </StudioSection>

      {activeComp && (
        <StudioSection title={`Propriedades: ${activeComp.title}`}>
          <StudioField label="Título">
            <input
              type="text"
              disabled={isCodeLocked}
              value={activeComp.title}
              onChange={(e) => updateComponent(activeComp.id, {title: e.target.value})}
              className={STUDIO_INPUT_CLASS}
            />
          </StudioField>
          {activeComp.subtitle !== undefined && (
            <StudioField label="Subtítulo / Descrição">
              <input
                type="text"
                disabled={isCodeLocked}
                value={activeComp.subtitle}
                onChange={(e) => updateComponent(activeComp.id, {subtitle: e.target.value})}
                className={STUDIO_INPUT_CLASS}
              />
            </StudioField>
          )}
          <StudioField label="Cor de destaque">
            <div className="flex items-center gap-2">
              <input
                type="color"
                disabled={isCodeLocked}
                value={activeComp.accentColor || '#2563eb'}
                onChange={(e) => updateComponent(activeComp.id, {accentColor: e.target.value})}
                className="w-8 h-8 rounded border border-neutral-200 dark:border-neutral-800 cursor-pointer bg-transparent"
              />
              <input
                type="text"
                disabled={isCodeLocked}
                value={activeComp.accentColor || '#2563eb'}
                onChange={(e) => updateComponent(activeComp.id, {accentColor: e.target.value})}
                className={`${STUDIO_INPUT_CLASS} font-mono`}
              />
            </div>
          </StudioField>
          {activeComp.buttonLabel !== undefined && (
            <StudioField label="Texto do botão">
              <input
                type="text"
                disabled={isCodeLocked}
                value={activeComp.buttonLabel}
                onChange={(e) => updateComponent(activeComp.id, {buttonLabel: e.target.value})}
                className={STUDIO_INPUT_CLASS}
              />
            </StudioField>
          )}
          {activeComp.initialNumber !== undefined && (
            <div className="grid grid-cols-2 gap-2">
              <StudioField label="Valor inicial">
                <input
                  type="number"
                  disabled={isCodeLocked}
                  value={activeComp.initialNumber}
                  onChange={(e) =>
                    updateComponent(activeComp.id, {initialNumber: Number(e.target.value) || 0})
                  }
                  className={`${STUDIO_INPUT_CLASS} font-mono`}
                />
              </StudioField>
              {activeComp.step !== undefined && (
                <StudioField label="Passo">
                  <input
                    type="number"
                    disabled={isCodeLocked}
                    value={activeComp.step}
                    onChange={(e) =>
                      updateComponent(activeComp.id, {step: Number(e.target.value) || 1})
                    }
                    className={`${STUDIO_INPUT_CLASS} font-mono`}
                  />
                </StudioField>
              )}
            </div>
          )}
          {activeComp.items !== undefined && (
            <StudioField
              label={
                activeComp.kind === 'accordion'
                  ? 'Perguntas (separadas por vírgula)'
                  : 'Itens (separados por vírgula)'
              }
            >
              <CommaListInput
                disabled={isCodeLocked}
                values={activeComp.items}
                onChangeValues={(items) => updateComponent(activeComp.id, {items})}
                className={STUDIO_INPUT_CLASS}
              />
            </StudioField>
          )}
          {activeComp.secondaryItems !== undefined && (
            <StudioField
              label={
                activeComp.kind === 'accordion'
                  ? 'Respostas (separadas por vírgula)'
                  : 'Textos das abas (separados por vírgula)'
              }
            >
              <CommaListInput
                disabled={isCodeLocked}
                values={activeComp.secondaryItems}
                onChangeValues={(secondaryItems) =>
                  updateComponent(activeComp.id, {secondaryItems})
                }
                className={STUDIO_INPUT_CLASS}
              />
            </StudioField>
          )}
          {activeComp.kind === 'timer' && (
            <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                disabled={isCodeLocked}
                checked={Boolean(activeComp.autoStart)}
                onChange={(e) => updateComponent(activeComp.id, {autoStart: e.target.checked})}
                className="accent-blue-600 dark:accent-sky-400"
              />
              <span>Iniciar automaticamente</span>
            </label>
          )}
          {activeComp.placeholder !== undefined && (
            <StudioField label="Placeholder do campo">
              <input
                type="text"
                disabled={isCodeLocked}
                value={activeComp.placeholder}
                onChange={(e) => updateComponent(activeComp.id, {placeholder: e.target.value})}
                className={STUDIO_INPUT_CLASS}
              />
            </StudioField>
          )}
        </StudioSection>
      )}

      {/* Custom useState / useEffect */}
      <StudioSection
        title="Estados (useState) e Efeitos (useEffect)"
        defaultOpen={false}
        action={
          <button
            type="button"
            disabled={isCodeLocked}
            onClick={() =>
              commit(
                {
                  ...config,
                  states: [
                    ...config.states,
                    {
                      id: makeStudioId('st'),
                      name: `estado${config.states.length + 1}`,
                      type: 'string',
                      initialValue: '',
                    },
                  ],
                },
                'Hook useState adicionado'
              )
            }
            className="h-6 px-2 text-[11px] font-medium rounded-md border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            + Estado
          </button>
        }
      >
        {config.states.map((st) => (
          <div key={st.id} className="flex items-center gap-1">
            <input
              type="text"
              disabled={isCodeLocked}
              value={st.name}
              onChange={(e) =>
                commit({
                  ...config,
                  states: config.states.map((x) =>
                    x.id === st.id ? {...x, name: e.target.value} : x
                  ),
                })
              }
              className={`${STUDIO_INPUT_CLASS} font-mono w-24 shrink-0`}
            />
            <select
              disabled={isCodeLocked}
              value={st.type}
              onChange={(e) =>
                commit({
                  ...config,
                  states: config.states.map((x) =>
                    x.id === st.id
                      ? {...x, type: e.target.value as 'string' | 'number' | 'boolean'}
                      : x
                  ),
                })
              }
              className={`${STUDIO_SELECT_CLASS} w-20 shrink-0`}
            >
              <option value="string">string</option>
              <option value="number">number</option>
              <option value="boolean">boolean</option>
            </select>
            <input
              type="text"
              disabled={isCodeLocked}
              value={st.initialValue}
              onChange={(e) =>
                commit({
                  ...config,
                  states: config.states.map((x) =>
                    x.id === st.id ? {...x, initialValue: e.target.value} : x
                  ),
                })
              }
              placeholder="inicial"
              className={`${STUDIO_INPUT_CLASS} flex-1 min-w-0`}
            />
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={() =>
                commit({...config, states: config.states.filter((x) => x.id !== st.id)})
              }
              className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer disabled:opacity-40"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        ))}

        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-900 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Efeitos (useEffect)
            </span>
            <button
              type="button"
              disabled={isCodeLocked}
              onClick={() =>
                commit(
                  {
                    ...config,
                    effects: [
                      ...config.effects,
                      {
                        id: makeStudioId('ef'),
                        kind: 'document-title',
                        label: 'titulo',
                        value: 'Meu App Next.js',
                      },
                    ],
                  },
                  'useEffect adicionado'
                )
              }
              className="text-[11px] font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer disabled:opacity-40"
            >
              + Adicionar efeito
            </button>
          </div>
          {config.effects.map((ef) => (
            <div key={ef.id} className="flex items-center gap-1">
              <select
                disabled={isCodeLocked}
                value={ef.kind}
                onChange={(e) =>
                  commit({
                    ...config,
                    effects: config.effects.map((x) =>
                      x.id === ef.id ? {...x, kind: e.target.value as NextJsEffectKind} : x
                    ),
                  })
                }
                className={`${STUDIO_SELECT_CLASS} w-28 shrink-0`}
              >
                <option value="document-title">Título da aba</option>
                <option value="console-log">Console log</option>
                <option value="local-storage">LocalStorage</option>
                <option value="interval-ping">Intervalo 5s</option>
              </select>
              <input
                type="text"
                disabled={isCodeLocked}
                value={ef.value}
                onChange={(e) =>
                  commit({
                    ...config,
                    effects: config.effects.map((x) =>
                      x.id === ef.id ? {...x, value: e.target.value} : x
                    ),
                  })
                }
                className={`${STUDIO_INPUT_CLASS} flex-1 min-w-0`}
              />
              <button
                type="button"
                disabled={isCodeLocked}
                onClick={() =>
                  commit({...config, effects: config.effects.filter((x) => x.id !== ef.id)})
                }
                className="p-1 text-neutral-400 hover:text-red-500 cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </StudioSection>
    </div>
  );
}
