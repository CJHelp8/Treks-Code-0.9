import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';

interface IndicatorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Computes a smooth, hardware-accelerated sliding pill indicator that glides
 * continuously from the previously active item to the newly clicked item.
 *
 * Importantly, ResizeObserver never cancels an active transition triggered by
 * an activeKey change (previously recreating the observer on activeKey change
 * caused ResizeObserver's immediate initial callback to snap animate=false).
 */
export function useSlidingIndicator<T extends string>(
  activeKey: T,
  recalcKey?: unknown
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<T, HTMLElement>>(new Map());
  const hasMeasuredRef = useRef(false);
  const lastActiveKeyRef = useRef<T>(activeKey);
  const activeKeyRef = useRef<T>(activeKey);
  activeKeyRef.current = activeKey;
  const animatingUntilRef = useRef<number>(0);

  const [rect, setRect] = useState<IndicatorRect | null>(null);
  const [animate, setAnimate] = useState(false);

  const registerItem = useCallback(
    (key: T) => (element: HTMLElement | null) => {
      if (element) {
        itemRefs.current.set(key, element);
      } else {
        itemRefs.current.delete(key);
      }
    },
    []
  );

  const readRect = useCallback((key: T): IndicatorRect | null => {
    const el = itemRefs.current.get(key);
    if (!el) return null;
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    if (width === 0 && height === 0) return null;
    return {
      left: el.offsetLeft,
      top: el.offsetTop,
      width,
      height,
    };
  }, []);

  const applyMeasurement = useCallback(
    (source: 'key-change' | 'layout' | 'resize') => {
      const key = activeKeyRef.current;
      const next = readRect(key);
      if (!next) {
        hasMeasuredRef.current = false;
        setRect(null);
        return;
      }

      const keyChanged = lastActiveKeyRef.current !== key;
      const wasMeasured = hasMeasuredRef.current;
      hasMeasuredRef.current = true;
      lastActiveKeyRef.current = key;

      if (source === 'key-change' && wasMeasured) {
        animatingUntilRef.current = performance.now() + 380;
        setAnimate(true);
      } else if (source === 'resize' && performance.now() < animatingUntilRef.current) {
        // Keep the active glide transition intact if ResizeObserver fires mid-slide.
        setAnimate(true);
      } else if (source === 'layout' && keyChanged && wasMeasured) {
        animatingUntilRef.current = performance.now() + 380;
        setAnimate(true);
      } else if (!wasMeasured || source === 'resize') {
        setAnimate(false);
      }

      setRect((prev) => {
        if (
          prev &&
          prev.left === next.left &&
          prev.top === next.top &&
          prev.width === next.width &&
          prev.height === next.height
        ) {
          return prev;
        }
        return next;
      });
    },
    [readRect]
  );

  // Animate smoothly when activeKey changes
  useLayoutEffect(() => {
    applyMeasurement('key-change');
  }, [activeKey, applyMeasurement]);

  // Re-measure when layout/visibility keys change (e.g., modal opening, panel resize)
  useLayoutEffect(() => {
    applyMeasurement('layout');
  }, [recalcKey, applyMeasurement]);

  // Single persistent ResizeObserver per container (does NOT depend on activeKey)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      applyMeasurement('resize');
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [applyMeasurement, recalcKey]);

  const indicatorStyle: React.CSSProperties = rect
    ? {
        transform: `translate3d(${rect.left}px, ${rect.top}px, 0)`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        opacity: 1,
        willChange: 'transform, width',
        transition: animate
          ? 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 340ms cubic-bezier(0.22, 1, 0.36, 1), height 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out'
          : 'opacity 180ms ease-out',
      }
    : {
        opacity: 0,
      };

  return {
    containerRef,
    registerItem,
    indicatorStyle,
    hasIndicator: rect !== null,
  };
}
