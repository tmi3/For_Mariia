export type BurstVariant = 'tap' | 'gift' | 'wish' | 'heartComplete' | 'finale' | 'spark';

export interface BurstEventDetail {
  x: number;
  y: number;
  variant: BurstVariant;
}

export const BURST_EVENT_NAME = 'mariia:burst';

export function emitBurst(x: number, y: number, variant: BurstVariant = 'tap') {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(
    new CustomEvent<BurstEventDetail>(BURST_EVENT_NAME, {
      detail: { x, y, variant },
    })
  );
}

export function emitBurstFromElement(
  element: HTMLElement | null,
  variant: BurstVariant = 'tap'
) {
  if (typeof window === 'undefined') {
    return;
  }
  if (!element) {
    emitBurst(window.innerWidth / 2, window.innerHeight / 2, variant);
    return;
  }
  const rect = element.getBoundingClientRect();
  emitBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, variant);
}
