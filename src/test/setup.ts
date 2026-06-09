import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// Unmount React trees between tests so DOM assertions stay isolated.
afterEach(() => {
  cleanup()
})

// jsdom does not implement these browser APIs the app relies on; provide
// lightweight stubs so components can render without throwing.
if (!window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

// jsdom's window.scrollTo is a stub that throws "Not implemented"; replace it
// with a real no-op so the app's smooth-scroll-on-navigation effect stays quiet.
// @ts-expect-error jsdom stub
window.scrollTo = vi.fn()
