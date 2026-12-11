import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Screen5Forgive } from '../screens/Screen5Forgive'

vi.mock('../lib/confetti', () => ({ heartConfetti: vi.fn() }))

describe('<Screen5Forgive />', () => {
  it('changes the message and label on every "Not yet", and Forgive moves on', () => {
    vi.useFakeTimers()
    const onNext = vi.fn()
    render(<Screen5Forgive index={4} onNext={onNext} />)

    expect(screen.getByText('Can you forgive me?')).toBeInTheDocument()
    const notYet = screen.getByTestId('not-yet')
    expect(notYet).toHaveTextContent('Not yet')

    fireEvent.click(notYet)
    expect(screen.getByTestId('not-yet')).toHaveTextContent('Hmm… still thinking')

    fireEvent.click(screen.getByTestId('not-yet'))
    fireEvent.click(screen.getByTestId('not-yet'))
    fireEvent.click(screen.getByTestId('not-yet'))
    expect(screen.getByTestId('not-yet')).toHaveTextContent('…')

    fireEvent.click(screen.getByTestId('forgive'))
    expect(onNext).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(onNext).toHaveBeenCalledTimes(1)

    // further clicks are ignored once forgiven
    fireEvent.click(screen.getByTestId('forgive'))
    act(() => {
      vi.advanceTimersByTime(1500)
    })
    expect(onNext).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })
})
