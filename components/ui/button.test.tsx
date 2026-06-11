import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, buttonVariants } from './button'

describe('Button', () => {
  it('renders its children as a native button', () => {
    render(<Button>Order Now</Button>)
    const btn = screen.getByRole('button', { name: 'Order Now' })
    expect(btn.tagName).toBe('BUTTON')
    expect(btn).toHaveAttribute('data-slot', 'button')
  })

  it('fires onClick when pressed', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Call</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Call' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn()
    render(
      <Button onClick={onClick} disabled>
        Nope
      </Button>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Nope' }))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('applies variant and size classes', () => {
    render(
      <Button variant="outline" size="lg">
        Menu
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Menu' })
    expect(btn.className).toContain('border')
    expect(btn.className).toContain('h-10')
  })

  it('renders as a child element when asChild is set', () => {
    render(
      <Button asChild>
        <a href="/menu">Menu link</a>
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Menu link' })
    expect(link).toHaveAttribute('href', '/menu')
    expect(link).toHaveAttribute('data-slot', 'button')
  })

  it('buttonVariants returns a class string', () => {
    expect(typeof buttonVariants({ variant: 'default' })).toBe('string')
  })
})
