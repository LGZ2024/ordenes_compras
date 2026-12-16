export const versionAtLeast = (current, minimum) => {
  const parse = (version) => {
    const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(String(version))
    return match ? match.slice(1).map(Number) : null
  }
  const actual = parse(current)
  const floor = parse(minimum)
  if (!actual || !floor) return false

  for (let index = 0; index < 3; index += 1) {
    if (actual[index] > floor[index]) return true
    if (actual[index] < floor[index]) return false
  }
  return true
}
