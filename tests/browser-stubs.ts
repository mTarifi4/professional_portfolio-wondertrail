// Stand-ins for browser APIs that jsdom does not implement. This file must run before anything
// imports React DOM: React picks its animation event names when it loads, and without
// `AnimationEvent` it listens for `webkitAnimationEnd` instead of `animationend`.
// Script tests run in the node environment, where there is no window at all.
if (typeof window !== 'undefined') {
  class InertResizeObserver implements ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  window.ResizeObserver ??= InertResizeObserver;

  class StubAnimationEvent extends Event implements AnimationEvent {
    readonly animationName: string;
    readonly elapsedTime: number;
    readonly pseudoElement: string;

    constructor(type: string, init: AnimationEventInit = {}) {
      super(type, init);
      this.animationName = init.animationName ?? '';
      this.elapsedTime = init.elapsedTime ?? 0;
      this.pseudoElement = init.pseudoElement ?? '';
    }
  }
  window.AnimationEvent ??= StubAnimationEvent;

  // jsdom never fetches images, so report every image as decoded straight away.
  if (!('decode' in HTMLImageElement.prototype)) {
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
      value: () => Promise.resolve(),
    });
  }

  if (!('fonts' in document)) {
    Object.defineProperty(document, 'fonts', { value: { ready: Promise.resolve() } });
  }
}
