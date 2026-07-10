import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('App', () => {
  it('renders the restaurant branding in the header', () => {
    render(<App />)
    expect(screen.getAllByText('Shahi Dera').length).toBeGreaterThan(0)
    expect(
      screen.getAllByText('Authentic Pakistani Cuisine').length,
    ).toBeGreaterThan(0)
  })

  it('exposes the four primary navigation links', () => {
    render(<App />)
    for (const label of ['Home', 'About', 'Menu', 'Contact']) {
      expect(
        screen.getAllByRole('button', { name: label }).length,
      ).toBeGreaterThan(0)
    }
  })

  it('navigates to the Contact page and submits the message form', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Jump to the Contact page via the (desktop) nav button.
    await user.click(screen.getAllByRole('button', { name: 'Contact' })[0])

    const form = screen.getByText('Send Us a Message')
    expect(form).toBeInTheDocument()

    // Confirmation banner is not shown before submitting.
    expect(screen.queryByRole('status')).toBeNull()

    await user.type(screen.getByLabelText('Full Name'), 'Ayesha Khan')
    await user.type(
      screen.getByLabelText('Email Address'),
      'ayesha@example.com',
    )
    await user.type(
      screen.getByLabelText('Message'),
      'Table for four this Friday, please.',
    )

    await user.click(screen.getByRole('button', { name: /Send Message/i }))

    // After submit the friendly confirmation appears.
    const status = await screen.findByRole('status')
    expect(within(status).getByText(/Shukriya!/)).toBeInTheDocument()
  })
})
