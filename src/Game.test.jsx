// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import Game from './Game'
import TossUpRound from './tossup'
import { makeRoundWheels } from './gameData'

const stageChoice = vi.hoisted(() => ({ value: null }))

vi.mock('./WheelCanvas', () => ({
  wheelLabel: (value) => typeof value === 'number' ? `$${value.toLocaleString()}` : value,
  default: ({ wedges }) => <div data-testid="wheel-canvas" data-wedges={JSON.stringify(wedges)} />,
}))

vi.mock('./RollingWheelStage', () => ({
  default: ({ wedges, onComplete }) => {
    const selectedIndex = wedges.findIndex((value) => stageChoice.value === null ? typeof value === 'number' : value === stageChoice.value)
    const angle = 3 * Math.PI / 2 - (selectedIndex + 0.5) * Math.PI / 12
    return <div role="dialog" aria-label="Wheel spin stage" data-wedges={JSON.stringify(wedges)}><button type="button" onClick={() => onComplete(wedges[selectedIndex], angle)}>Finish broadcast spin</button></div>
  },
}))

vi.mock('./gameData', async (importOriginal) => {
  const original = await importOriginal()
  return { ...original, shuffled: (items) => [...items] }
})

async function tick(seconds) {
  for (let index = 0; index < seconds; index += 1) {
    await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  }
}

function buzzAndAnswer(player, answer) {
  fireEvent.click(screen.getByRole('button', { name: `${player} Buzz In` }))
  fireEvent.change(screen.getByRole('textbox', { name: 'Toss-Up answer' }), { target: { value: answer } })
  fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
}

function solveRegular(answer) {
  fireEvent.change(screen.getByRole('textbox', { name: 'Solve the puzzle' }), { target: { value: answer } })
  fireEvent.click(screen.getByRole('button', { name: 'Solve' }))
}

function advanceRegular(label) {
  fireEvent.click(screen.getByRole('button', { name: label }))
}

function solveToBonus() {
  buzzAndAnswer('Player 1', 'BREAK THE ICE')
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  expect(screen.getByText('Wheel of Fortune · Round 1 of 4')).toBeTruthy()
  for (const answer of ['LEBRON RAYMONE JAMES', 'THE GREAT WALL OF CHINA', 'ICE IN THE VEINS']) {
    solveRegular(answer)
    advanceRegular(answer === 'ICE IN THE VEINS' ? 'Triple Toss-Up' : 'Next Round')
  }
  for (const answer of ['CHOCOLATE CHIP COOKIES', 'STRAWBERRY SHORTCAKE', 'FRESHLY BAKED BREAD']) {
    buzzAndAnswer('Player 1', answer)
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  }
  expect(screen.getByText('Wheel of Fortune · Round 4 of 4')).toBeTruthy()
  solveRegular('A PIECE OF CAKE')
  advanceRegular('Continue to Finale')
  expect(screen.getByText('Bonus Round · Player 1')).toBeTruthy()
}

beforeEach(() => { vi.useFakeTimers(); stageChoice.value = null })
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers() })

describe('game flow', () => {
  it('applies Free Play, Wild Card, Million Dollar, and Gift wedge effects', () => {
    render(<Game />)
    buzzAndAnswer('Player 1', 'BREAK THE ICE')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    stageChoice.value = 'FREE PLAY'
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    expect(screen.getByRole('button', { name: 'A' }).disabled).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'A' }))
    expect(document.querySelector('.player-score.active').textContent).toContain('Round $0')

    stageChoice.value = 'WILD CARD'
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    fireEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(screen.getByText('Round $1,000')).toBeTruthy()

    stageChoice.value = 'MILLION DOLLAR'
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    fireEvent.click(screen.getByRole('button', { name: 'L' }))
    expect(screen.getByText('Million Dollar marker')).toBeTruthy()

    stageChoice.value = '$1000 GIFT'
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    fireEvent.click(screen.getByRole('button', { name: 'R' }))
    expect(screen.getByText('Round $3,500')).toBeTruthy()
  })

  it('uses distinct wheel amounts in all four rounds and lands on the displayed value', async () => {
    const wheels = makeRoundWheels()
    expect(wheels).toHaveLength(4)
    for (const wheel of wheels) {
      expect(wheel).toHaveLength(24)
      expect(wheel).toContain('BANKRUPT')
      expect(wheel).toContain('LOSE A TURN')
      expect(wheel).toContain('MILLION DOLLAR')
      expect(wheel).toContain('FREE PLAY')
      expect(wheel).toContain('WILD CARD')
      expect(wheel).toContain('$1000 GIFT')
    }
    const amounts = wheels.map((wheel) => wheel.filter((value) => typeof value === 'number'))
    expect(new Set(amounts.flat()).size).toBe(72)

    render(<Game />)
    buzzAndAnswer('Player 1', 'BREAK THE ICE')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    const regularMain = document.querySelector('main.regular-game-shell')
    expect(regularMain.querySelector('aside')).toBeNull()
    expect(regularMain.querySelector('.regular-round-actions')).toBeTruthy()
    expect(screen.queryByLabelText('Letter guesses')).toBeNull()
    expect(screen.queryByTestId('wheel-canvas')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    const firstRound = JSON.parse(screen.getByRole('dialog', { name: 'Wheel spin stage' }).dataset.wedges)
    const firstAmount = firstRound.find((value) => typeof value === 'number')
    expect(screen.getByRole('dialog', { name: 'Wheel spin stage' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    expect(screen.getByText(`$${firstAmount.toLocaleString()}! Pick a consonant for $${firstAmount.toLocaleString()} per match.`)).toBeTruthy()
    expect(screen.getByLabelText('Letter guesses')).toBeTruthy()
    expect(regularMain.querySelector('.regular-round-actions')).toBeNull()
    solveRegular('LEBRON RAYMONE JAMES')
    expect(screen.queryByLabelText('Letter guesses')).toBeNull()
    advanceRegular('Next Round')
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    const secondRound = JSON.parse(screen.getByRole('dialog', { name: 'Wheel spin stage' }).dataset.wedges)
    expect(secondRound.filter((value) => typeof value === 'number').some((value) => firstRound.includes(value))).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pass Turn' }))
    fireEvent.click(screen.getByRole('button', { name: 'Reset Round' }))
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    expect(JSON.parse(screen.getByRole('dialog', { name: 'Wheel spin stage' }).dataset.wedges)).toEqual(secondRound)
  })

  it('shows vowel choices alone and restores the round controls after canceling', () => {
    render(<Game />)
    buzzAndAnswer('Player 1', 'BREAK THE ICE')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    fireEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(screen.queryByLabelText('Letter guesses')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Buy a Vowel · $250' }))
    expect(screen.getByLabelText('Letter guesses')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Spin Wheel' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel Vowel' }))
    expect(screen.queryByLabelText('Letter guesses')).toBeNull()
    expect(screen.getByRole('button', { name: 'Spin Wheel' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Spin Wheel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Finish broadcast spin' }))
    fireEvent.click(screen.getByRole('button', { name: 'Pass Turn' }))
    expect(screen.queryByLabelText('Letter guesses')).toBeNull()
    expect(screen.getByText('Player 2 · Playing')).toBeTruthy()
  })

  it('reveals repeated letters as separate tiles', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    render(<TossUpRound label="Test Toss-Up" puzzle={{ category: 'Phrase', answer: 'A A' }} players={[{ name: 'Player 1', bank: 0 }]} eligiblePlayers={[0]} amount={1000} onComplete={() => {}} />)
    const board = screen.getByLabelText('Puzzle board')
    await tick(2)
    expect([...board.querySelectorAll('.tile.letter')].filter((tile) => tile.textContent === 'A')).toHaveLength(1)
    await tick(2)
    expect([...board.querySelectorAll('.tile.letter')].filter((tile) => tile.textContent === 'A')).toHaveLength(2)
    await tick(1)
    expect(screen.getByText('Answer: A A')).toBeTruthy()
  })

  it('locks out a wrong toss-up answer and gives the winner $1,000 and the first turn', () => {
    render(<Game />)
    buzzAndAnswer('Player 1', 'WRONG ANSWER')
    expect(screen.getByText('Locked out')).toBeTruthy()
    buzzAndAnswer('Player 2', 'BREAK THE ICE')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Player 2 · Playing')).toBeTruthy()
    expect(screen.getByText('Bank $1,000')).toBeTruthy()
  })

  it('times out a buzzer and advances an unsolved opening toss-up to Player 1', async () => {
    render(<Game />)
    fireEvent.click(screen.getByRole('button', { name: 'Player 2 Buzz In' }))
    await tick(8)
    expect(screen.getByText('Locked out')).toBeTruthy()
    buzzAndAnswer('Player 1', 'WRONG')
    buzzAndAnswer('Player 3', 'WRONG')
    expect(screen.getByText('Answer: BREAK THE ICE')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Player 1 · Playing')).toBeTruthy()
  })

  it('awards a triple sweep, allows multiple bonus guesses, then resets on Play Again', async () => {
    render(<Game />)
    solveToBonus()
    expect(screen.getByText('Bank: $11,000')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Around the House' }))
    fireEvent.click(screen.getByRole('button', { name: 'Spin Bonus Wheel' }))
    await tick(3)
    for (const letter of ['B', 'C', 'D', 'A']) fireEvent.click(screen.getByRole('button', { name: letter }))
    fireEvent.click(screen.getByRole('button', { name: 'Reveal Letters & Start Timer' }))
    expect(screen.getByRole('timer').textContent).toBe('10 seconds')
    fireEvent.change(screen.getByRole('textbox', { name: 'Bonus answer' }), { target: { value: 'WRONG ANSWER' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guess' }))
    expect(screen.getByText('Incorrect. Try another full answer while time remains.')).toBeTruthy()
    fireEvent.change(screen.getByRole('textbox', { name: 'Bonus answer' }), { target: { value: 'KITCHEN CABINET' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guess' }))
    const prizeText = document.querySelectorAll('.game-result')[1].textContent
    expect(prizeText).toMatch(/Prize: \$[\d,]+ won!/)
    const prize = Number(prizeText.match(/Prize: \$([\d,]+)/)[1].replace(',', ''))
    fireEvent.click(screen.getByRole('button', { name: 'See Results' }))
    expect(document.querySelector('.game-result').textContent).toContain(`Final winnings: $${(11000 + prize).toLocaleString()}`)
    fireEvent.click(screen.getByRole('button', { name: 'Play Again' }))
    expect(screen.getByText('Opening Toss-Up · $1,000')).toBeTruthy()
    expect(screen.getAllByText('Bank $0')).toHaveLength(3)
  })

  it('uses a fresh tied-player toss-up and leaves an expired bonus prize unawarded', async () => {
    render(<Game />)
    for (const player of ['Player 1', 'Player 2', 'Player 3']) buzzAndAnswer(player, 'WRONG')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    for (const answer of ['LEBRON RAYMONE JAMES', 'THE GREAT WALL OF CHINA', 'ICE IN THE VEINS']) {
      solveRegular(answer)
      advanceRegular(answer === 'ICE IN THE VEINS' ? 'Triple Toss-Up' : 'Next Round')
    }
    buzzAndAnswer('Player 1', 'CHOCOLATE CHIP COOKIES')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    buzzAndAnswer('Player 2', 'STRAWBERRY SHORTCAKE')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    for (const player of ['Player 1', 'Player 2', 'Player 3']) buzzAndAnswer(player, 'WRONG')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    solveRegular('A PIECE OF CAKE')
    advanceRegular('Continue to Finale')
    expect(screen.getByText('Tiebreaker · $1,000')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Player 3 Buzz In' })).toBeNull()
    for (const player of ['Player 1', 'Player 2']) buzzAndAnswer(player, 'WRONG')
    fireEvent.click(screen.getByRole('button', { name: 'Try Fresh Puzzle' }))
    buzzAndAnswer('Player 2', 'A SHINY NEW BICYCLE')
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByText('Bonus Round · Player 2')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Around the House' }))
    fireEvent.click(screen.getByRole('button', { name: 'Spin Bonus Wheel' }))
    await tick(3)
    for (const letter of ['B', 'C', 'D', 'A']) fireEvent.click(screen.getByRole('button', { name: letter }))
    fireEvent.click(screen.getByRole('button', { name: 'Reveal Letters & Start Timer' }))
    await tick(10)
    expect(document.querySelectorAll('.game-result')[1].textContent).toMatch(/Prize: \$[\d,]+ not won/)
    fireEvent.click(screen.getByRole('button', { name: 'See Results' }))
    expect(document.querySelector('.game-result').textContent).toContain('Final winnings: $3,000')
  })
})
