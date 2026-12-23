// Postgres timestamps can carry microseconds; trim to milliseconds so every browser parses them.
export function parseTs(iso) {
  if (!iso) return NaN
  return Date.parse(String(iso).replace(/(\.\d{3})\d+/, '$1'))
}