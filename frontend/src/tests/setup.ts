import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement crypto.randomUUID in older versions; polyfill for tests that rely on it.
if (!globalThis.crypto?.randomUUID) {
  // @ts-expect-error test polyfill
  globalThis.crypto = { ...globalThis.crypto, randomUUID: () => 'test-uuid-' + Math.random().toString(16).slice(2) };
}
