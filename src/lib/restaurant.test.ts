import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  PHONE_DISPLAY,
  PHONE_TEL,
  ADDRESS,
  MAPS_URL,
  buildMapsUrl,
  openMaps,
  callRestaurant,
} from './restaurant'

describe('restaurant contact details', () => {
  it('exposes a display phone number and a matching tel: link', () => {
    expect(PHONE_DISPLAY).toBe('+61 412 655 561')
    expect(PHONE_TEL).toBe('tel:+61412655561')
    // The tel: link must be the display number with spaces stripped.
    expect(PHONE_TEL).toBe('tel:' + PHONE_DISPLAY.replace(/\s/g, ''))
  })

  it('has a non-empty street address', () => {
    expect(ADDRESS).toMatch(/Lakemba/)
  })
})

describe('buildMapsUrl', () => {
  it('produces a Google Maps directions URL', () => {
    const url = buildMapsUrl('123 Test St')
    expect(url.startsWith('https://www.google.com/maps/dir/?api=1&destination=')).toBe(true)
  })

  it('url-encodes the destination so spaces and commas survive', () => {
    const url = buildMapsUrl('969-971 Canterbury Road, Lakemba NSW 2195, Australia')
    expect(url).toContain(encodeURIComponent('969-971 Canterbury Road, Lakemba NSW 2195, Australia'))
    expect(url).not.toContain(' ')
  })

  it('MAPS_URL points at the restaurant address', () => {
    expect(MAPS_URL).toContain(encodeURIComponent(ADDRESS))
    expect(MAPS_URL).toContain(encodeURIComponent('Australia'))
  })
})

describe('action helpers', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('openMaps opens the maps URL in a new, safe tab', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    openMaps()
    expect(open).toHaveBeenCalledWith(MAPS_URL, '_blank', 'noopener,noreferrer')
  })

  it('callRestaurant navigates to the tel: link', () => {
    const setHref = vi.fn()
    const original = window.location
    // Replace location with a spyable stub for this test.
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        ...original,
        set href(v: string) {
          setHref(v)
        },
      },
    })
    callRestaurant()
    expect(setHref).toHaveBeenCalledWith(PHONE_TEL)
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: original,
    })
  })
})
