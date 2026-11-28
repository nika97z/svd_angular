/**
 * Browser APIs that jsdom (the DOM used by the unit tests) doesn't implement.
 * Loaded before every spec via the "setupFiles" option in angular.json.
 */

class NoopObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): [] {
    return [];
  }
}

const globals = globalThis as unknown as Record<string, unknown>;
globals['IntersectionObserver'] ??= NoopObserver;
globals['ResizeObserver'] ??= NoopObserver;

if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// No canvas or WebGL in jsdom: report "unsupported" instead of logging errors.
HTMLCanvasElement.prototype.getContext = (() => null) as HTMLCanvasElement['getContext'];

Element.prototype.scrollIntoView ??= function scrollIntoView() {};
