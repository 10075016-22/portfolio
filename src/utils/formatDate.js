/**
 * Formatea 'YYYY-MM' como "Nov 2025" según el idioma activo.
 * @param {string} yearMonth
 * @param {string} locale
 */
export function formatMonth(yearMonth, locale) {
  const [year, month] = yearMonth.split('-').map(Number)
  const text = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' })
    .format(new Date(year, month - 1, 1))
    .replace('.', '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
