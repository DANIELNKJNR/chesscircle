// Must match the five time controls defined in the database (time_control_info).
export const CATEGORIES = {
  blitz: { label: 'Blitz', controls: ['3+0', '3+2', '5+0'] },
  rapid: { label: 'Rapid', controls: ['10+0', '15+10'] },
}

export function categoryOf(code) {
  return Object.keys(CATEGORIES).find((key) => CATEGORIES[key].controls.includes(code))
}

// '5+0' -> '5 min', '3+2' -> '3 | 2'
export function formatTimeControl(code) {
  const [minutes, increment] = code.split('+')
  return increment === '0' ? `${minutes} min` : `${minutes} | ${increment}`
}