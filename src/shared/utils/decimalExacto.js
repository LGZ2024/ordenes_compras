// Aritmética decimal exacta con BigInt para paridad con ROUND de MySQL (half-up).
// Los floats JS pierden el half-case (0.25 * 1.0002 = 0.25005 → toFixed da 0.2500,
// MySQL ROUND da 0.2501). Aquí cada operando se parsea de su representación decimal
// exacta a un entero escalado (BigInt) y el redondeo se hace sobre la magnitud.

const POW10 = (n) => 10n ** BigInt(n)

// "123.45" / 123.45 / "1.5e3" → { neg, digits: BigInt, scale } con valor = digits / 10^scale
const parseExact = (value) => {
  if (value == null) return { neg: false, digits: 0n, scale: 0 }
  const num = Number(value)
  if (!Number.isFinite(num)) return { neg: false, digits: 0n, scale: 0 }
  let s = String(value).trim()
  // Números JS con notación exponencial: expandir vía toFixed con suficientes decimales
  if (/[eE]/.test(s)) {
    s = num.toFixed(12).replace(/0+$/, '').replace(/\.$/, '')
    if (s === '' || s === '-') s = '0'
  }
  let neg = false
  if (s.startsWith('-')) {
    neg = true
    s = s.slice(1)
  } else if (s.startsWith('+')) {
    s = s.slice(1)
  }
  const [intPart, fracPart = ''] = s.split('.')
  const digitsStr = (intPart + fracPart).replace(/^0+(?=\d)/, '')
  const digits = BigInt(digitsStr || '0')
  return { neg: neg && digits !== 0n, digits, scale: fracPart.length }
}

// Redondea magnitud (entero escalado) a scaleOut decimales, half-up.
const roundMag = (digits, scale, scaleOut) => {
  if (scale <= scaleOut) return digits * POW10(scaleOut - scale)
  const divisor = POW10(scale - scaleOut)
  const q = digits / divisor
  const r = digits % divisor
  return r * 2n >= divisor ? q + 1n : q
}

const toNumber = (signedScaled, scaleOut) => Number(signedScaled) / 10 ** scaleOut

// Redondeo half-up exacto a `scaleOut` decimales (default 4, paridad DECIMAL(_,4)).
export const round4Exact = (value, scaleOut = 4) => {
  const p = parseExact(value)
  const q = roundMag(p.digits, p.scale, scaleOut)
  return toNumber(p.neg && q !== 0n ? -q : q, scaleOut)
}

// a * b redondeado half-up exacto a `scaleOut` decimales.
export const mulRound = (a, b, scaleOut = 4) => {
  const pa = parseExact(a)
  const pb = parseExact(b)
  const q = roundMag(pa.digits * pb.digits, pa.scale + pb.scale, scaleOut)
  const neg = pa.neg !== pb.neg && q !== 0n
  return toNumber(neg ? -q : q, scaleOut)
}

// a * b / divisor redondeado half-up exacto a `scaleOut` decimales (p. ej. tasa %).
export const mulDivRound = (a, b, divisor = 100, scaleOut = 4) => {
  const pa = parseExact(a)
  const pb = parseExact(b)
  const pd = parseExact(divisor)
  // (aDigits * bDigits * 10^dScale) / (dDigits * 10^(aScale+bScale)) escalado a scaleOut:
  // q = round( aDigits*bDigits*10^(dScale+scaleOut) / (dDigits*10^(aScale+bScale)) )
  const numerator = pa.digits * pb.digits * POW10(pd.scale + scaleOut)
  const denominator = pd.digits * POW10(pa.scale + pb.scale)
  if (denominator === 0n) return 0
  let q = numerator / denominator
  const r = numerator % denominator
  if (r * 2n >= denominator) q += 1n
  const neg = (pa.neg !== pb.neg) !== pd.neg && q !== 0n
  return toNumber(neg ? -q : q, scaleOut)
}
