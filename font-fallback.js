// Временный fallback для шрифтов при build без интернета
// Этот файл используется для обхода проблемы с DNS при build

module.exports = function createFontFallback(fontName) {
  return {
    className: `font-${fontName.toLowerCase().replace(/\s+/g, '-')}`,
    style: {
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    variable: `--font-${fontName.toLowerCase().replace(/\s+/g, '-')}`,
  }
}
