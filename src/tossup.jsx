
import { useEffect, useMemo, useState } from 'react'
import PuzzleBoard from './PuzzleBoard'
import { buildPuzzleRows, normalizeAnswer } from './gameData'

const BUZZ_SECONDS = 8

function TossUpRound({ label, puzzle, players, eligiblePlayers, amount, onComplete }) {
  const boardRows = useMemo(() => buildPuzzleRows(puzzle.answer), [puzzle.answer])
  const letterPositions = useMemo(() => boardRows.flatMap((row, rowIndex) =>
    row.flatMap((char, index) => /[A-Z]/.test(char) ? [rowIndex * 14 + index] : []),
  ), [boardRows])
  const [revealed, setRevealed] = useState([])
  const [locked, setLocked] = useState([])
  const [buzzed, setBuzzed] = useState(null)
  const [seconds, setSeconds] = useState(BUZZ_SECONDS)
  const [guess, setGuess] = useState('')
  const [outcome, setOutcome] = useState(null)
  const [message, setMessage] = useState('Letters reveal one tile at a time. Buzz in when you know the answer.')

  useEffect(() => {
    if (buzzed !== null || outcome) return undefined
    if (revealed.length === letterPositions.length) {
      const timer = window.setTimeout(() => setOutcome({ winner: null }), 0)
      return () => window.clearTimeout(timer)
    }
    const timer = window.setTimeout(() => {
      const hidden = letterPositions.filter((position) => !revealed.includes(position))
      const position = hidden[Math.floor(Math.random() * hidden.length)]
      setRevealed((current) => [...current, position])
    }, 1100)
    return () => window.clearTimeout(timer)
  }, [buzzed, letterPositions, outcome, revealed])

  useEffect(() => {
    if (buzzed === null || outcome) return undefined
    if (seconds === 0) {
      lockOut(buzzed, 'Time is up.')
      return undefined
    }
    const timer = window.setTimeout(() => setSeconds((current) => current - 1), 1000)
    return () => window.clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buzzed, seconds, outcome])

  function lockOut(playerIndex, reason) {
    const nextLocked = [...locked, playerIndex]
    setLocked(nextLocked)
    setBuzzed(null)
    setGuess('')
    setSeconds(BUZZ_SECONDS)
    setMessage(`${reason} ${players[playerIndex].name} is locked out of this puzzle.`)
    if (eligiblePlayers.every((index) => nextLocked.includes(index))) setOutcome({ winner: null })
  }

  function buzz(playerIndex) {
    if (buzzed !== null || outcome || locked.includes(playerIndex) || !eligiblePlayers.includes(playerIndex)) return
    setBuzzed(playerIndex)
    setSeconds(BUZZ_SECONDS)
    setMessage(`${players[playerIndex].name} buzzed in. Submit the full answer!`)
  }

  function submit(event) {
    event.preventDefault()
    if (buzzed === null || outcome || !normalizeAnswer(guess)) return
    if (normalizeAnswer(guess) === puzzle.answer) {
      setOutcome({ winner: buzzed })
      setMessage(`${players[buzzed].name} solved it for $${amount.toLocaleString()}!`)
    } else {
      lockOut(buzzed, 'Incorrect answer.')
    }
  }

  return (
    <main className="game-shell stage-shell">
      <section className="board-section">
        <div className="game-header"><div><p className="eyebrow">{label} · ${amount.toLocaleString()}</p><h1>{puzzle.category}</h1></div></div>
        <div className="scoreboard" aria-label="Player scores">
          {players.map((player, index) => <div className={`player-score${buzzed === index ? ' active' : ''}`} key={player.name}>
            <strong>{player.name}</strong><span>Bank ${player.bank.toLocaleString()}</span>
            <span>{!eligiblePlayers.includes(index) ? 'Not eligible' : locked.includes(index) ? 'Locked out' : 'Ready'}</span>
          </div>)}
        </div>
        <PuzzleBoard boardRows={boardRows} revealedPositions={revealed} isSolved={Boolean(outcome)} />
        <p className="status" role="status" aria-live="polite">{message}</p>
        {buzzed !== null && !outcome && <form className="solve-form" onSubmit={submit}>
          <input autoFocus value={guess} onChange={(event) => setGuess(event.target.value)} aria-label="Toss-Up answer" placeholder="Full answer" />
          <button type="submit">Submit</button>
        </form>}
        {outcome && <p className="game-result">Answer: {puzzle.answer}</p>}
      </section>
      <aside className="wheel-panel stage-panel">
        <h2>{buzzed !== null && !outcome ? `${seconds} seconds` : 'Buzz In'}</h2>
        <div className="actions">
          {eligiblePlayers.map((index) => <button key={index} type="button" disabled={buzzed !== null || Boolean(outcome) || locked.includes(index)} onClick={() => buzz(index)}>
            {players[index].name} Buzz In
          </button>)}
          {outcome && <button className="spin-button" type="button" onClick={() => onComplete(outcome.winner)}>
            {label === 'Tiebreaker' && outcome.winner === null ? 'Try Fresh Puzzle' : 'Continue'}
          </button>}
        </div>
      </aside>
    </main>
  )
}

export default TossUpRound
