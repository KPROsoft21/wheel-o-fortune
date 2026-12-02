import { useMemo, useState } from 'react'
import MockAd from './MockAd'
import PuzzleBoard from './PuzzleBoard'
import TossUpRound from './tossup'
import BonusRound from './BonusRound'
import { wheelLabel } from './WheelCanvas'
import RollingWheelStage from './RollingWheelStage'
import { wakeAudio } from './soundEngine'
import { alphabet, bonusPrizePool, buildPuzzleRows, makeRoundWheels, normalizeAnswer, openingPuzzles, regularPuzzles, shuffled, tiebreakerPuzzles, tiebreakerPuzzleAt, triplePuzzles, vowels } from './gameData'
import './Game.css'

const makePlayers = () => [1, 2, 3].map((number) => ({ name: `Player ${number}`, bank: 0, roundTotal: 0, millionWedge: false }))
const makePlan = () => ({
  opening: shuffled(openingPuzzles)[0],
  regular: shuffled(regularPuzzles).slice(0, 4),
  triple: shuffled(triplePuzzles),
  tiebreakers: shuffled(tiebreakerPuzzles),
  wheelRounds: makeRoundWheels(),
  bonusPrizes: shuffled(bonusPrizePool).slice(0, 6),
})

function Game() {
  const [plan, setPlan] = useState(makePlan)
  const [stage, setStage] = useState('opening')
  const [roundIndex, setRoundIndex] = useState(0)
  const [tripleIndex, setTripleIndex] = useState(0)
  const [tripleWins, setTripleWins] = useState([0, 0, 0])
  const [tieIndex, setTieIndex] = useState(0)
  const [tiedPlayers, setTiedPlayers] = useState([])
  const [bonusPlayer, setBonusPlayer] = useState(null)
  const [bonusPrize, setBonusPrize] = useState(0)
  const [players, setPlayers] = useState(makePlayers)
  const [activePlayer, setActivePlayer] = useState(0)
  const [guessedLetters, setGuessedLetters] = useState([])
  const [spinValue, setSpinValue] = useState(null)
  const [wheelAngle, setWheelAngle] = useState(0)
  const [showSpinStage, setShowSpinStage] = useState(false)
  const [isSolved, setIsSolved] = useState(false)
  const [message, setMessage] = useState('Spin the wheel to start.')
  const [isSpinning, setIsSpinning] = useState(false)
  const [isBuyingVowel, setIsBuyingVowel] = useState(false)
  const [solveGuess, setSolveGuess] = useState('')

  const puzzle = plan.regular[roundIndex]
  const wheelValues = plan.wheelRounds[roundIndex]
  const boardRows = useMemo(() => buildPuzzleRows(puzzle.answer), [puzzle.answer])
  const answerLetters = useMemo(() => new Set(puzzle.answer.replace(/[^A-Z]/g, '').split('')), [puzzle.answer])
  const roundTotal = players[activePlayer].roundTotal
  const canBuyVowel = !isSpinning && !isSolved && spinValue === null && roundTotal >= 250 && vowels.some((vowel) => !guessedLetters.includes(vowel))
  const showLetterChoices = !isSolved && (isBuyingVowel || spinValue !== null)
  const freePlay = spinValue === 'FREE PLAY'
  const canChooseVowel = freePlay || (canBuyVowel && isBuyingVowel)
  const consonantValue = typeof spinValue === 'number' ? spinValue :
    spinValue === 'MILLION DOLLAR' || spinValue === 'FREE PLAY' || spinValue === 'WILD CARD' ? 500 :
      spinValue === '$1000 GIFT' ? 1000 : null

  function updateActivePlayer(changes) {
    setPlayers((current) => current.map((player, index) => index === activePlayer ? { ...player, ...changes(player) } : player))
  }

  function passTurn(reason) {
    const next = (activePlayer + 1) % players.length
    setSpinValue(null)
    setIsBuyingVowel(false)
    setSolveGuess('')
    setActivePlayer(next)
    setMessage(`${reason} ${players[next].name}'s turn.`)
  }

  function finishPuzzle(total, millionWedge = false) {
    setGuessedLetters([...answerLetters])
    updateActivePlayer((player) => ({ bank: player.bank + total, roundTotal: total, millionWedge: player.millionWedge || millionWedge }))
    setSpinValue(null)
    setIsBuyingVowel(false)
    setIsSolved(true)
    setMessage(`${players[activePlayer].name} solved it and banked $${total.toLocaleString()}!`)
  }

  function resetRound(nextIndex = roundIndex) {
    setRoundIndex(nextIndex)
    setWheelAngle(0)
    setGuessedLetters([])
    setSpinValue(null)
    setIsBuyingVowel(false)
    setPlayers((current) => current.map((player) => ({ ...player, roundTotal: 0 })))
    setIsSolved(false)
    setSolveGuess('')
    setMessage('Spin the wheel to start.')
  }

  function spinWheel() {
    if (isSpinning || isSolved || spinValue !== null || isBuyingVowel) return
    wakeAudio()
    setIsSpinning(true)
    setSpinValue(null)
    setMessage('The wheel is rolling onto the stage...')
    setShowSpinStage(true)
  }

  function finishSpin(value, angle) {
    setWheelAngle(angle)
    setShowSpinStage(false)
    setIsSpinning(false)
    if (value === 'BANKRUPT') {
      updateActivePlayer(() => ({ roundTotal: 0 }))
      passTurn(`${players[activePlayer].name} went bankrupt.`)
    } else if (value === 'LOSE A TURN') {
      passTurn(`${players[activePlayer].name} lost a turn.`)
    } else {
      setSpinValue(value)
      const instructions = value === 'FREE PLAY' ? 'Choose a consonant for $500 per match or a free vowel. A miss keeps your turn.' :
        value === 'MILLION DOLLAR' ? 'Pick a consonant for $500 per match. A hit collects the million dollar marker for the Bonus Round.' :
        value === 'WILD CARD' ? 'Pick a consonant for $500 per match, plus a $500 wild card bonus on a hit.' :
        value === '$1000 GIFT' ? 'Pick a consonant for $1,000 per match.' :
        `Pick a consonant for $${value.toLocaleString()} per match.`
      setMessage(`${wheelLabel(value)}! ${instructions}`)
    }
  }

  function guessLetter(letter) {
    if (guessedLetters.includes(letter) || isSolved || isSpinning) return
    const isVowel = vowels.includes(letter)
    if (isVowel ? !canChooseVowel : consonantValue === null) return
    if (isVowel) setIsBuyingVowel(false)
    const nextLetters = [...guessedLetters, letter]
    const count = puzzle.answer.split('').filter((char) => char === letter).length
    setGuessedLetters(nextLetters)
    if (count === 0) {
      if (freePlay) {
        setSpinValue(null)
        setMessage(`No ${letter}. Free Play keeps ${players[activePlayer].name}'s turn.`)
      } else {
        if (isVowel) updateActivePlayer((player) => ({ roundTotal: player.roundTotal - 250 }))
        passTurn(`No ${letter}.`)
      }
      return
    }
    const nextTotal = isVowel ? roundTotal - (freePlay ? 0 : 250) : roundTotal + count * consonantValue + (spinValue === 'WILD CARD' ? 500 : 0)
    const wonMillionMarker = !isVowel && spinValue === 'MILLION DOLLAR'
    if ([...answerLetters].every((answerLetter) => nextLetters.includes(answerLetter))) {
      finishPuzzle(nextTotal, wonMillionMarker)
    } else {
      updateActivePlayer((player) => ({ roundTotal: nextTotal, millionWedge: player.millionWedge || wonMillionMarker }))
      setSpinValue(null)
      setMessage(`${count} ${letter}${count > 1 ? "'s" : ''}. ${wonMillionMarker ? 'Million dollar marker collected! ' : ''}${players[activePlayer].name} keeps the turn.`)
    }
  }

  function solvePuzzle(event) {
    event.preventDefault()
    const guess = normalizeAnswer(solveGuess)
    if (!guess || isSolved || isSpinning) return
    if (guess === puzzle.answer) finishPuzzle(roundTotal)
    else passTurn('Incorrect solve.')
  }

  function awardBank(playerIndex, amount) {
    setPlayers((current) => current.map((player, index) => index === playerIndex ? { ...player, bank: player.bank + amount } : player))
  }

  function finishOpening(winner) {
    if (winner !== null) awardBank(winner, 1000)
    setActivePlayer(winner ?? 0)
    setStage('regular')
  }

  function finishTriple(winner) {
    if (winner !== null) {
      const nextWins = [...tripleWins]
      nextWins[winner] += 1
      setTripleWins(nextWins)
      awardBank(winner, 2000 + (nextWins[winner] === 3 ? 4000 : 0))
    }
    if (tripleIndex < 2) {
      setTripleIndex(tripleIndex + 1)
    } else {
      if (winner !== null) setActivePlayer(winner)
      resetRound(3)
      setStage('regular')
    }
  }

  function finishRegularRound() {
    if (!isSolved) return
    if (roundIndex === 2) {
      setActivePlayer((current) => (current + 1) % players.length)
      setStage('triple')
    } else if (roundIndex < 3) {
      setActivePlayer((current) => (current + 1) % players.length)
      resetRound(roundIndex + 1)
    } else {
      const highest = Math.max(...players.map((player) => player.bank))
      const leaders = players.flatMap((player, index) => player.bank === highest ? [index] : [])
      if (leaders.length === 1) {
        setBonusPlayer(leaders[0])
        setStage('bonus')
      } else {
        setTiedPlayers(leaders)
        setStage('tiebreaker')
      }
    }
  }

  function finishTiebreaker(winner) {
    if (winner !== null) {
      awardBank(winner, 1000)
      setBonusPlayer(winner)
      setStage('bonus')
    } else {
      setTieIndex((current) => current + 1)
    }
  }

  function finishBonus(prize) {
    const totalPrize = prize && players[bonusPlayer].millionWedge ? prize + 1000000 : prize
    if (totalPrize) awardBank(bonusPlayer, totalPrize)
    setBonusPrize(totalPrize)
    setStage('results')
  }

  function newGame() {
    setPlan(makePlan())
    setStage('opening')
    setRoundIndex(0)
    setTripleIndex(0)
    setTripleWins([0, 0, 0])
    setTieIndex(0)
    setTiedPlayers([])
    setBonusPlayer(null)
    setBonusPrize(0)
    setPlayers(makePlayers())
    setActivePlayer(0)
    setWheelAngle(0)
    resetRound(0)
  }

  if (stage === 'opening') return <TossUpRound key={`opening-${plan.opening.answer}`} label="Opening Toss-Up" puzzle={plan.opening} players={players} eligiblePlayers={[0, 1, 2]} amount={1000} onComplete={finishOpening} />
  if (stage === 'triple') return <TossUpRound key={`triple-${tripleIndex}`} label={`Triple Toss-Up ${tripleIndex + 1} of 3`} puzzle={plan.triple[tripleIndex]} players={players} eligiblePlayers={[0, 1, 2]} amount={2000} onComplete={finishTriple} />
  if (stage === 'tiebreaker') return <TossUpRound key={`tie-${tieIndex}`} label="Tiebreaker" puzzle={tiebreakerPuzzleAt(plan.tiebreakers, tieIndex)} players={players} eligiblePlayers={tiedPlayers} amount={1000} onComplete={finishTiebreaker} />
  if (stage === 'bonus') return <BonusRound player={players[bonusPlayer]} prizes={plan.bonusPrizes} onFinish={finishBonus} />
  if (stage === 'results') return <main className="game-shell results-shell"><section className="board-section">
    <p className="eyebrow">Final Results</p><h1>{players[bonusPlayer].name} wins!</h1>
    <p className="game-result">Bonus prize: ${bonusPrize.toLocaleString()}<br />Final winnings: ${players[bonusPlayer].bank.toLocaleString()}</p>
    <div className="scoreboard">{players.map((player) => <div className={`player-score${player.name === players[bonusPlayer].name ? ' winner' : ''}`} key={player.name}><strong>{player.name}</strong><span>Bank ${player.bank.toLocaleString()}</span></div>)}</div>
    <div className="actions"><button className="spin-button" type="button" onClick={newGame}>Play Again</button></div>
  </section></main>

  return <>
    <header className="ad-slot"><MockAd size={[728, 90]} /></header>
    <main className="game-shell regular-game-shell">
      <section className="board-section">
        <div className="game-header"><div><p className="eyebrow">Wheel of Fortune · Round {roundIndex + 1} of 4</p><h1>{puzzle.category}</h1></div></div>
        <div className="scoreboard" aria-label="Player scores">{players.map((player, index) => <div className={`player-score${index === activePlayer && !isSolved ? ' active' : ''}`} key={player.name} aria-current={index === activePlayer && !isSolved ? 'true' : undefined}>
          <strong>{player.name}{index === activePlayer && !isSolved ? ' · Playing' : ''}</strong><span>Round ${player.roundTotal.toLocaleString()}</span><span>Bank ${player.bank.toLocaleString()}</span>{player.millionWedge && <span>Million Dollar marker</span>}
        </div>)}</div>
        <PuzzleBoard boardRows={boardRows} revealedLetters={guessedLetters} isSolved={isSolved} />
        <p className="status" aria-live="polite">{message}</p>
        <form className="solve-form" onSubmit={solvePuzzle}><input value={solveGuess} onChange={(event) => setSolveGuess(event.target.value)} placeholder="Solve the puzzle" aria-label="Solve the puzzle" disabled={isSolved || isSpinning} /><button type="submit" disabled={isSolved || isSpinning}>Solve</button></form>
        {showLetterChoices ? <div className="letter-choice-panel">
          <div className="letter-grid" aria-label="Letter guesses">{alphabet.map((letter) => {
            const isVowel = vowels.includes(letter)
            const disabled = guessedLetters.includes(letter) || isSolved || isSpinning || (isVowel ? !canChooseVowel : consonantValue === null)
            return <button className={isVowel ? 'vowel' : ''} disabled={disabled} key={letter} type="button" onClick={() => guessLetter(letter)} title={isVowel ? 'Buy vowel for $250' : 'Guess consonant'}>{letter}</button>
          })}</div>
          <div className="choice-navigation">
            {isBuyingVowel ? <button type="button" onClick={() => { setIsBuyingVowel(false); setMessage('Spin the wheel or solve the puzzle.') }}>Cancel Vowel</button> :
              <button type="button" onClick={() => passTurn('Spin passed.')}>Pass Turn</button>}
          </div>
        </div> : <div className="actions regular-round-actions">
          <button className="vowel-button" type="button" onClick={() => { setIsBuyingVowel(true); setMessage('Choose a vowel. It costs $250.') }} disabled={!canBuyVowel}>Buy a Vowel · $250</button>
          <button className="spin-button" type="button" onClick={spinWheel} disabled={isSpinning || isSolved || spinValue !== null}>{isSpinning ? 'Spinning...' : 'Spin Wheel'}</button>
          <button type="button" onClick={finishRegularRound} disabled={!isSolved || isSpinning}>{roundIndex === 2 ? 'Triple Toss-Up' : roundIndex === 3 ? 'Continue to Finale' : 'Next Round'}</button>
          <button type="button" onClick={() => resetRound()} disabled={isSpinning || isSolved}>Reset Round</button>
        </div>}
      </section>
    </main>
    {showSpinStage && <RollingWheelStage wedges={wheelValues} initialAngle={wheelAngle} onComplete={finishSpin} />}
  </>
}

export default Game
