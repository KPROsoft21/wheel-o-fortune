export const vowels = ['A', 'E', 'I', 'O', 'U']
export const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export const regularPuzzles = [
  { category: 'Athlete', answer: 'LEBRON RAYMONE JAMES' },
  { category: 'Building', answer: 'THE GREAT WALL OF CHINA' },
  { category: 'Quote', answer: 'ICE IN THE VEINS' },
  { category: 'Phrase', answer: 'A PIECE OF CAKE' },
  { category: 'Phrase', answer: 'A WALK IN THE PARK' },
  { category: 'Before & After', answer: 'COFFEE TABLE TENNIS' },
  { category: 'Place', answer: 'THE GRAND CANYON' },
  { category: 'Thing', answer: 'A BRIGHT IDEA' },
]

export const openingPuzzles = [
  { category: 'Phrase', answer: 'BREAK THE ICE' },
  { category: 'Thing', answer: 'A GOLDEN TICKET' },
  { category: 'Place', answer: 'CENTRAL PARK' },
]

export const triplePuzzles = [
  { category: 'Food & Drink', answer: 'CHOCOLATE CHIP COOKIES' },
  { category: 'Food & Drink', answer: 'STRAWBERRY SHORTCAKE' },
  { category: 'Food & Drink', answer: 'FRESHLY BAKED BREAD' },
]

export const tiebreakerPuzzles = [
  { category: 'Phrase', answer: 'THE TIME IS NOW' },
  { category: 'Thing', answer: 'A SHINY NEW BICYCLE' },
  { category: 'Place', answer: 'THE STATUE OF LIBERTY' },
  { category: 'Phrase', answer: 'ONCE IN A BLUE MOON' },
  { category: 'Food & Drink', answer: 'PEANUT BUTTER AND JELLY' },
]

export const bonusPuzzles = {
  'Around the House': [
    { category: 'Around the House', answer: 'KITCHEN CABINET' },
    { category: 'Around the House', answer: 'WINDOW CURTAINS' },
  ],
  'Things': [
    { category: 'Things', answer: 'MAGNIFICENT VIEW' },
    { category: 'Things', answer: 'LUCKY CHARM' },
  ],
  'Places': [
    { category: 'Places', answer: 'TROPICAL ISLAND' },
    { category: 'Places', answer: 'MOUNTAIN VILLAGE' },
  ],
}

export function shuffled(items) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

const regularWheelAmounts = Array.from({ length: 72 }, (_, index) => 500 + index * 50)
export const wheelSpecials = ['BANKRUPT', 'MILLION DOLLAR', 'FREE PLAY', 'WILD CARD', '$1000 GIFT', 'LOSE A TURN']
export const bonusPrizePool = [10000, 12000, 15000, 18000, 20000, 25000, 30000, 35000, 40000, 45000, 50000, 60000]

export function makeRoundWheels() {
  const amounts = shuffled(regularWheelAmounts)
  return Array.from({ length: 4 }, (_, round) =>
    shuffled([...amounts.slice(round * 18, round * 18 + 18), ...wheelSpecials]),
  )
}

export function normalizeAnswer(value) {
  return value.trim().replace(/\s+/g, ' ').toUpperCase()
}

export function tiebreakerPuzzleAt(puzzles, index) {
  if (index < puzzles.length) return puzzles[index]
  let number = index - puzzles.length + 1
  let suffix = ''
  while (number > 0) {
    number -= 1
    suffix = alphabet[number % 26] + suffix
    number = Math.floor(number / 26)
  }
  return { category: 'Phrase', answer: `A FRESH START ${suffix}` }
}

const boardWidths = [12, 14, 14, 12]

export function buildPuzzleRows(answer) {
  const words = answer.split(' ')
  function fitWords(widths) {
    const lines = widths.map(() => '')
    let row = 0
    for (const word of words) {
      while (row < widths.length) {
        const next = lines[row] ? `${lines[row]} ${word}` : word
        if (next.length <= widths[row]) {
          lines[row] = next
          break
        }
        row += 1
      }
      if (row === widths.length) return null
    }
    return lines
  }
  const lines = fitWords([14, 14])
  const rowText = lines ? ['', ...lines, ''] : fitWords(boardWidths)
  if (!rowText) throw new Error(`Puzzle is too long for the board: ${answer}`)
  return boardWidths.map((width, row) => {
    const cells = Array(width).fill('')
    const start = Math.floor((width - rowText[row].length) / 2)
    for (const [index, char] of [...rowText[row]].entries()) cells[start + index] = char
    return cells
  })
}
