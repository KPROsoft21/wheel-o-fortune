import { useEffect, useMemo, useState } from 'react'
import PuzzleBoard from './PuzzleBoard'
import { alphabet, bonusPuzzles, buildPuzzleRows, normalizeAnswer, shuffled, vowels } from './gameData'
import './BonusRound.css'

const givenLetters = ['R', 'S', 'T', 'L', 'N', 'E']
function BonusRound({ player, prizes, onFinish }) {
  const [category, setCategory] = useState(null)
  const [puzzle, setPuzzle] = useState(null)
  const [phase, setPhase] = useState('category')
  const [rotation, setRotation] = useState(0)
  const [prize, setPrize] = useState(null)
  const [letters, setLetters] = useState([])
  const [seconds, setSeconds] = useState(10)
  const [guess, setGuess] = useState('')
  const [message, setMessage] = useState('Choose one of three categories.')
  const [solved, setSolved] = useState(false)
  const boardRows = useMemo(() => puzzle ? buildPuzzleRows(puzzle.answer) : null, [puzzle])

  useEffect(() => {
    if (phase !== 'guess') return undefined
    if (seconds === 0) {
      setPhase('reveal')
      setMessage('Time is up!')
      return undefined
    }
    const timer = window.setTimeout(() => setSeconds((current) => current - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [phase, seconds])

  function chooseCategory(choice) {
    setCategory(choice)
    setPuzzle(shuffled(bonusPuzzles[choice])[0])
    setPhase('wheel')
    setMessage('Spin the bonus wheel to select a hidden prize.')
  }

  function spin() {
    if (phase !== 'wheel') return
    const selected = Math.floor(Math.random() * prizes.length)
    setPrize(prizes[selected])
    setRotation(1800 + (360 - (selected * 60 + 30)))
    setPhase('spinning')
    window.setTimeout(() => { setPhase('letters'); setMessage('R, S, T, L, N, and E are revealed. Pick three consonants and one vowel.') }, 2200)
  }

  function selectLetter(letter) {
    if (phase !== 'letters' || givenLetters.includes(letter) || letters.includes(letter)) return
    const consonants = letters.filter((item) => !vowels.includes(item)).length
    const selectedVowels = letters.filter((item) => vowels.includes(item)).length
    if (vowels.includes(letter) ? selectedVowels >= 1 : consonants >= 3) return
    setLetters((current) => [...current, letter])
  }

  function revealLetters() {
    if (phase !== 'letters' || letters.length !== 4) return
    setSeconds(10)
    setPhase('guess')
    setMessage('You have 10 seconds. You may make multiple full-answer guesses.')
  }

  function submit(event) {
    event.preventDefault()
    if (phase !== 'guess' || !normalizeAnswer(guess)) return
    if (normalizeAnswer(guess) === puzzle.answer) {
      setSolved(true)
      setPhase('reveal')
      setMessage(`Correct! ${player.name} wins the bonus prize!`)
    } else {
      setGuess('')
      setMessage('Incorrect. Try another full answer while time remains.')
    }
  }

  const consonants = letters.filter((item) => !vowels.includes(item)).length
  const selectedVowels = letters.filter((item) => vowels.includes(item)).length

  return <main className="game-shell stage-shell bonus-round">
    <section className="board-section">
      <div className="game-header"><div><p className="eyebrow">Bonus Round · {player.name}</p><h1>{category || 'Pick a Category'}</h1></div></div>
      <p className="game-result">Bank: ${player.bank.toLocaleString()}{player.millionWedge && <><br />Million Dollar marker active</>}</p>
      {boardRows && phase !== 'wheel' && phase !== 'spinning' && <PuzzleBoard boardRows={boardRows} revealedLetters={[...givenLetters, ...(phase === 'letters' ? [] : letters)]} isSolved={phase === 'reveal'} />}
      <p className="status" role="status" aria-live="polite">{message}</p>
      {phase === 'letters' && <>
        <p>Additional letters: {letters.join(', ') || 'none'} · {consonants}/3 consonants · {selectedVowels}/1 vowel</p>
        <div className="letter-grid" aria-label="Bonus letters">{alphabet.map((letter) => {
          const disabled = givenLetters.includes(letter) || letters.includes(letter) || (vowels.includes(letter) ? selectedVowels >= 1 : consonants >= 3)
          return <button className={vowels.includes(letter) ? 'vowel' : ''} key={letter} type="button" disabled={disabled} onClick={() => selectLetter(letter)}>{letter}</button>
        })}</div>
        <div className="actions"><button type="button" disabled={letters.length !== 4} onClick={revealLetters}>Reveal Letters & Start Timer</button></div>
      </>}
      {phase === 'guess' && <form className="solve-form" onSubmit={submit}>
        <input autoFocus value={guess} onChange={(event) => setGuess(event.target.value)} aria-label="Bonus answer" placeholder="Full answer" />
        <button type="submit">Guess</button>
      </form>}
      {phase === 'reveal' && <p className="game-result">Answer: {puzzle.answer}<br />Prize: ${prize.toLocaleString()} {solved ? 'won!' : 'not won.'}</p>}
    </section>
    <aside className="wheel-panel stage-panel">
      {phase === 'category' && <div className="actions">{Object.keys(bonusPuzzles).map((choice) => <button key={choice} type="button" onClick={() => chooseCategory(choice)}>{choice}</button>)}</div>}
      {(phase === 'wheel' || phase === 'spinning') && <>
        <div className="bonus-wheel-wrap"><div className="pointer" /><div className="bonus-wheel" style={{ transform: `rotate(${rotation}deg)` }}><span>★</span></div></div>
        <p className="bonus-wheel-caption">Prize stays hidden until the round ends.</p>
        <div className="actions"><button className="spin-button" disabled={phase === 'spinning'} type="button" onClick={spin}>Spin Bonus Wheel</button></div>
      </>}
      {phase === 'guess' && <h2 className="timer" role="timer">{seconds} seconds</h2>}
      {phase === 'reveal' && <div className="actions"><button className="spin-button" type="button" onClick={() => onFinish(solved ? prize : 0)}>See Results</button></div>}
    </aside>
  </main>
}

export default BonusRound
