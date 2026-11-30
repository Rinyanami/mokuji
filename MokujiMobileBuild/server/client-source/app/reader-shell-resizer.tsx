import { useCallback, useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';

export function useResizablePane(
  storageKey: string,
  defaultPx: number,
  minPx: number,
  maxPx: number,
  edge: 'left' | 'right',
) {
  const [width, setWidth] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (Number.isFinite(saved) && saved >= minPx && saved <= maxPx) return saved;
    } catch {}
    return defaultPx;
  });

  const [dragging, setDragging] = useState(false);

  const clamp = useCallback((val: number) => Math.max(minPx, Math.min(maxPx, Math.round(val))), [minPx, maxPx]);

  useEffect(() => {
    try { localStorage.setItem(storageKey, String(width)); } catch {}
  }, [storageKey, width]);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) return;
      event.preventDefault();
      const target = event.currentTarget;
      try { target.setPointerCapture(event.pointerId); } catch {}
      const startX = event.clientX;
      const startW = width;
      setDragging(true);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onMove = (e: PointerEvent) => {
        const dx = e.clientX - startX;
        const next = edge === 'left' ? startW + dx : startW - dx;
        setWidth(clamp(next));
      };

      const onUp = () => {
        setDragging(false);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    },
    [clamp, edge, width],
  );

  const reset = useCallback(() => setWidth(defaultPx), [defaultPx]);

  return { width, dragging, onPointerDown, reset };
}

export function PaneResizer({
  dragging,
  onPointerDown,
  onReset,
  label = '拖拽调整侧栏宽度（双击重置）',
}: {
  dragging: boolean;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onReset: () => void;
  label?: string;
}) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      title={label}
      className={'mk-pane-resizer' + (dragging ? ' is-dragging' : '')}
      onPointerDown={onPointerDown}
      onDoubleClick={onReset}
    />
  );
}
