const DEFAULT_FIRST_LINE_LIMIT = 47

function splitFirstLineByWords(text: string, maxFirstLineLength: number): [string, string] {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ['', '']

  let firstLine = words[0]
  let splitIndex = words.length

  for (let i = 1; i < words.length; i += 1) {
    const nextLine = `${firstLine} ${words[i]}`
    if (nextLine.length > maxFirstLineLength) {
      splitIndex = i
      break
    }
    firstLine = nextLine
  }

  const secondLine = words.slice(splitIndex).join(' ')
  return [firstLine, secondLine]
}

export function formatShortDescriptionForTwoLines(
  value: string | null | undefined,
  maxFirstLineLength: number = DEFAULT_FIRST_LINE_LIMIT,
): string {
  const rawValue = (value ?? '').replace(/\r\n/g, '\n').trim()
  if (!rawValue) return ''

  // Если редактор уже поставил перенос — уважаем его и больше не считаем символы.
  if (rawValue.includes('\n')) {
    const lines = rawValue
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (lines.length === 0) return ''
    if (lines.length === 1) return lines[0]
    return `${lines[0]}\n${lines.slice(1).join(' ')}`
  }

  const normalized = rawValue.replace(/\s+/g, ' ')
  const [firstLine, secondLine] = splitFirstLineByWords(normalized, maxFirstLineLength)
  return secondLine ? `${firstLine}\n${secondLine}` : firstLine
}
