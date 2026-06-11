import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ImageWithFallback } from './ImageWithFallback'

describe('ImageWithFallback', () => {
  it('renders the supplied image initially', () => {
    render(<ImageWithFallback src="/dish.jpg" alt="A dish" />)
    const img = screen.getByAltText('A dish') as HTMLImageElement
    expect(img.getAttribute('src')).toBe('/dish.jpg')
  })

  it('swaps to the fallback graphic when the image fails to load', () => {
    render(<ImageWithFallback src="/broken.jpg" alt="Broken" />)
    const img = screen.getByAltText('Broken')
    fireEvent.error(img)

    // Original image is gone; the error placeholder is shown instead.
    expect(screen.queryByAltText('Broken')).toBeNull()
    const fallback = screen.getByAltText('Error loading image') as HTMLImageElement
    expect(fallback.getAttribute('src')).toContain('data:image/svg+xml')
    // The original URL is preserved for debugging.
    expect(fallback.getAttribute('data-original-url')).toBe('/broken.jpg')
  })

  it('forwards className to the rendered image', () => {
    render(<ImageWithFallback src="/dish.jpg" alt="Styled" className="rounded-xl" />)
    expect(screen.getByAltText('Styled').className).toContain('rounded-xl')
  })
})
