import React, {useCallback, useEffect, useRef, useState} from 'react';
import {GripHorizontal, Maximize2, Minimize2, RotateCcw, X} from 'lucide-react';

export interface FloatingBoxRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

interface FloatingWorkspaceBoxProps {
  id: 'code' | 'preview';
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  rect: FloatingBoxRect;
  defaultRect: FloatingBoxRect;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  isActive: boolean;
  isMaximized?: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  headerActions?: React.ReactNode;
  onFocus: () => void;
  onChangeRect: (next: FloatingBoxRect) => void;
  onCommitRect?: (next: FloatingBoxRect) => void;
  onToggleMaximize?: () => void;
  onResetLayout?: () => void;
  onClose?: () => void;
  closeTooltip?: string;
  children: React.ReactNode;
}

const MIN_TOP_PADDING = 8;

function clampRectToContainer(
  raw: FloatingBoxRect,
  containerW: number,
  containerH: number,
  minW: number,
  minH: number
): FloatingBoxRect {
  const maxW = Math.max(minW, containerW - 16);
  const maxH = Math.max(minH, containerH - 16);
  const width = Math.round(Math.min(maxW, Math.max(minW, raw.width)));
  const height = Math.round(Math.min(maxH, Math.max(minH, raw.height)));
  const maxX = Math.max(8, containerW - width - 8);
  const maxY = Math.max(MIN_TOP_PADDING, containerH - height - 8);
  const x = Math.round(Math.min(maxX, Math.max(8, raw.x)));
  const y = Math.round(Math.min(maxY, Math.max(MIN_TOP_PADDING, raw.y)));
  return {x, y, width, height};
}

export const FloatingWorkspaceBox: React.FC<FloatingWorkspaceBoxProps> = ({
  id,
  title,
  subtitle,
  icon,
  rect,
  defaultRect,
  minWidth,
  minHeight,
  zIndex,
  isActive,
  isMaximized = false,
  containerRef,
  headerActions,
  onFocus,
  onChangeRect,
  onCommitRect,
  onToggleMaximize,
  onResetLayout,
  onClose,
  closeTooltip,
  children,
}) => {
  const [gesture, setGesture] = useState<'idle' | 'drag' | 'resize'>('idle');
  const latestRectRef = useRef(rect);
  latestRectRef.current = rect;
  const activeStateRef = useRef<{
    type: 'drag' | 'resize';
    dir?: ResizeDir;
    startX: number;
    startY: number;
    startRect: FloatingBoxRect;
    pointerId: number;
  } | null>(null);

  const handleDragStart = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isMaximized) return;
      if ((e.target as HTMLElement).closest('button, input, select, a')) return;
      e.preventDefault();
      e.stopPropagation();
      onFocus();
      activeStateRef.current = {
        type: 'drag',
        startX: e.clientX,
        startY: e.clientY,
        startRect: latestRectRef.current,
        pointerId: e.pointerId,
      };
      setGesture('drag');
    },
    [isMaximized, onFocus]
  );

  const handleResizeStart = useCallback(
    (dir: ResizeDir) => (e: React.PointerEvent<HTMLDivElement>) => {
      if (isMaximized) return;
      e.preventDefault();
      e.stopPropagation();
      onFocus();
      activeStateRef.current = {
        type: 'resize',
        dir,
        startX: e.clientX,
        startY: e.clientY,
        startRect: latestRectRef.current,
        pointerId: e.pointerId,
      };
      setGesture('resize');
    },
    [isMaximized, onFocus]
  );

  useEffect(() => {
    if (gesture === 'idle') return;

    const handleMove = (e: PointerEvent) => {
      const state = activeStateRef.current;
      if (!state) return;
      const bounds = containerRef.current?.getBoundingClientRect();
      const cw = bounds?.width ?? window.innerWidth;
      const ch = bounds?.height ?? Math.max(480, window.innerHeight - 60);
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      const s = state.startRect;

      if (state.type === 'drag') {
        const next = clampRectToContainer(
          {x: s.x + dx, y: s.y + dy, width: s.width, height: s.height},
          cw,
          ch,
          minWidth,
          minHeight
        );
        latestRectRef.current = next;
        onChangeRect(next);
        return;
      }

      const dir = state.dir!;
      let {x, y, width, height} = s;

      if (dir.includes('e')) {
        width = Math.max(minWidth, Math.min(cw - 8 - x, s.width + dx));
      }
      if (dir.includes('s')) {
        height = Math.max(minHeight, Math.min(ch - 8 - y, s.height + dy));
      }
      if (dir.includes('w')) {
        const rawW = s.width - dx;
        const maxW = s.x + s.width - 8;
        const nextW = Math.max(minWidth, Math.min(maxW, rawW));
        x = s.x + (s.width - nextW);
        width = nextW;
      }
      if (dir.includes('n')) {
        const rawH = s.height - dy;
        const maxH = s.y + s.height - MIN_TOP_PADDING;
        const nextH = Math.max(minHeight, Math.min(maxH, rawH));
        y = s.y + (s.height - nextH);
        height = nextH;
      }

      const next: FloatingBoxRect = {
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height),
      };
      latestRectRef.current = next;
      onChangeRect(next);
    };

    const handleUp = () => {
      if (activeStateRef.current) {
        onCommitRect?.(latestRectRef.current);
      }
      activeStateRef.current = null;
      setGesture('idle');
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [containerRef, gesture, minHeight, minWidth, onChangeRect, onCommitRect]);

  const boxStyle: React.CSSProperties = isMaximized
    ? {
        position: 'absolute',
        inset: '10px',
        zIndex: zIndex + 10,
      }
    : {
        position: 'absolute',
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        zIndex,
      };

  const isMovedFromDefault =
    Math.abs(rect.x - defaultRect.x) > 4 ||
    Math.abs(rect.y - defaultRect.y) > 4 ||
    Math.abs(rect.width - defaultRect.width) > 4 ||
    Math.abs(rect.height - defaultRect.height) > 4;

  return (
    <div
      data-floating-box={id}
      style={boxStyle}
      onPointerDown={onFocus}
      className={`group/box flex flex-col rounded-2xl border bg-white dark:bg-neutral-950 overflow-hidden transition-[box-shadow,border-color] duration-150 ${
        isActive || gesture !== 'idle'
          ? 'border-blue-500/50 dark:border-sky-400/50 shadow-[0_18px_48px_-12px_rgba(15,23,42,0.28)] dark:shadow-[0_18px_48px_-12px_rgba(0,0,0,0.65)]'
          : 'border-neutral-200/90 dark:border-neutral-800 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.16)] dark:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)]'
      }`}
    >
      {/* Box Drag Header */}
      <div
        onPointerDown={handleDragStart}
        onDoubleClick={() => onToggleMaximize?.()}
        className={`shrink-0 h-9 px-2.5 flex items-center justify-between gap-2 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/90 dark:bg-neutral-900/85 select-none ${
          isMaximized ? 'cursor-default' : gesture === 'drag' ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal
            className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 shrink-0"
            aria-hidden="true"
          />
          <span className="inline-flex items-center gap-1.5 min-w-0 text-xs font-semibold text-neutral-800 dark:text-neutral-100">
            {icon}
            <span className="truncate">{title}</span>
          </span>
          {subtitle && (
            <span className="hidden sm:inline text-[10px] font-mono text-neutral-400 truncate">
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {headerActions}
          {!isMaximized && isMovedFromDefault && onResetLayout && (
            <button
              type="button"
              onClick={onResetLayout}
              data-tooltip="Voltar posição e tamanho padrão"
              aria-label="Restaurar tamanho da caixa"
              className="h-6 w-6 inline-flex items-center justify-center rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
          {onToggleMaximize && (
            <button
              type="button"
              onClick={onToggleMaximize}
              data-tooltip={isMaximized ? 'Restaurar tamanho livre' : 'Expandir esta caixa'}
              aria-label={isMaximized ? 'Restaurar caixa' : 'Expandir caixa'}
              className="h-6 w-6 inline-flex items-center justify-center rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              {isMaximized ? (
                <Minimize2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
              )}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              data-tooltip={closeTooltip ?? 'Fechar esta caixa'}
              aria-label={closeTooltip ?? 'Fechar caixa'}
              className="h-6 w-6 inline-flex items-center justify-center rounded-md text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Box Body */}
      <div className="flex-1 min-w-0 min-h-0 relative overflow-hidden">
        {children}
        {gesture !== 'idle' && (
          <div className="absolute inset-0 z-40 bg-transparent" aria-hidden="true" />
        )}
      </div>

      {/* Subtle dimensions HUD while actively moving/resizing */}
      {gesture !== 'idle' && !isMaximized && (
        <div className="pointer-events-none absolute bottom-2.5 right-3 z-50 px-2 py-0.5 rounded-md bg-neutral-900/85 text-white text-[10px] font-mono tabular-nums shadow">
          {rect.width} × {rect.height}
        </div>
      )}

      {/* 8-direction Resize Handles */}
      {!isMaximized && (
        <>
          <div
            onPointerDown={handleResizeStart('n')}
            className="absolute -top-1 left-4 right-4 h-2 cursor-ns-resize touch-none z-30"
          />
          <div
            onPointerDown={handleResizeStart('s')}
            className="absolute -bottom-1 left-4 right-4 h-2 cursor-ns-resize touch-none z-30 flex items-center justify-center"
          >
            <span className="w-8 h-1 rounded-full bg-neutral-300/0 group-hover/box:bg-neutral-400/60 dark:group-hover/box:bg-neutral-600/80 transition-colors" />
          </div>
          <div
            onPointerDown={handleResizeStart('w')}
            className="absolute top-4 bottom-4 -left-1 w-2 cursor-ew-resize touch-none z-30"
          />
          <div
            onPointerDown={handleResizeStart('e')}
            className="absolute top-4 bottom-4 -right-1 w-2 cursor-ew-resize touch-none z-30 flex items-center justify-center"
          >
            <span className="h-8 w-1 rounded-full bg-neutral-300/0 group-hover/box:bg-neutral-400/60 dark:group-hover/box:bg-neutral-600/80 transition-colors" />
          </div>
          <div
            onPointerDown={handleResizeStart('nw')}
            className="absolute -top-1 -left-1 w-3.5 h-3.5 cursor-nwse-resize touch-none z-40"
          />
          <div
            onPointerDown={handleResizeStart('ne')}
            className="absolute -top-1 -right-1 w-3.5 h-3.5 cursor-nesw-resize touch-none z-40"
          />
          <div
            onPointerDown={handleResizeStart('sw')}
            className="absolute -bottom-1 -left-1 w-3.5 h-3.5 cursor-nesw-resize touch-none z-40"
          />
          <div
            onPointerDown={handleResizeStart('se')}
            className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize touch-none z-40 flex items-end justify-end p-0.5"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              aria-hidden="true"
              className="text-neutral-400/80 dark:text-neutral-500/80 group-hover/box:text-blue-500 dark:group-hover/box:text-sky-400 transition-colors"
            >
              <path d="M9 1L1 9M9 5L5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
};
