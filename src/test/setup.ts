import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

// jsdom no implementa IntersectionObserver (lo usa el scroll infinito).
class IntersectionObserverMock implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds: ReadonlyArray<number> = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn((): IntersectionObserverEntry[] => []);
}
vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);

// jsdom no implementa scrollTo (lo usa la restauración del scroll).
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
