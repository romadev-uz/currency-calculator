export interface Quote {
  code: string
  name: string
  unit: number
  change: number | null
}

export interface Bulletin {
  date: string
  quotes: Record<string, Quote>
}

export const officialUrl = 'https://cbu.uz/uz/arkhiv-kursov-valyut/json/'
export const archiveUrl = 'https://cbu.uz/uz/arkhiv-kursov-valyut/'
export const preferred = ['USD', 'EUR', 'RUB', 'GBP', 'JPY', 'CHF', 'CNY']
const uzs: Quote = { code: 'UZS', name: 'O‘zbekiston so‘mi', unit: 1, change: null }

function numeric(value: unknown) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return NaN
  return Number(value)
}

export function readBulletin(rows: unknown): Bulletin {
  if (!Array.isArray(rows) || !rows.length) throw Error('Kurslar ro‘yxati bo‘sh')
  const quotes: Record<string, Quote> = { UZS: uzs }
  const date = rows[0]?.Date
  if (typeof date !== 'string' || !/^\d{2}\.\d{2}\.\d{4}$/.test(date)) throw Error('Sana topilmadi')
  for (const row of rows) {
    const rate = numeric(row?.Rate)
    const nominal = numeric(row?.Nominal)
    if (!row || row.Date !== date || typeof row.Ccy !== 'string' || !/^[A-Z]{3}$/.test(row.Ccy) ||
        row.Ccy in quotes || !(rate > 0) || !Number.isFinite(rate) || !Number.isSafeInteger(nominal) || nominal < 1) {
      throw Error('Kurs ma’lumoti yaroqsiz')
    }
    const diff = numeric(row.Diff)
    quotes[row.Ccy] = {
      code: row.Ccy, name: String(row.CcyNm_UZ || row.Ccy), unit: rate / nominal,
      change: Number.isFinite(diff) ? diff / nominal : null,
    }
  }
  if (!quotes.USD) throw Error('USD kursi topilmadi')
  return { date, quotes }
}

// Markaziy bank arxivi, 19.12.2026. API javob bermasa sanasi bilan ko‘rsatiladi.
export const archive = readBulletin([
  ['USD', 'AQSH dollari', 12118.67, -49.67], ['EUR', 'Yevro', 12982.73, -39.83],
  ['RUB', 'Rossiya rubli', 145.74, -0.19], ['GBP', 'Funt sterling', 15504.63, -52.59],
  ['JPY', 'Yaponiya iyenasi', 75.03, -0.11], ['CHF', 'Shveytsariya franki', 13968.04, -34.65],
  ['CNY', 'Xitoy yuani', 1807.70, -6.85],
].map(([Ccy, CcyNm_UZ, Rate, Diff]) => ({ Ccy, CcyNm_UZ, Rate, Diff, Nominal: 1, Date: '19.12.2026' })))

export function amountValue(text: string) {
  const value = text.trim().replace(/[ \u00a0\u202f]/g, '').replace(',', '.')
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return null
  const amount = Number(value)
  return Number.isFinite(amount) && amount <= 1e15 ? amount : null
}

export function convert(amount: number, from: Quote, to: Quote) {
  return amount * (from.unit / to.unit)
}

export function format(value: number, digits = 2) {
  if (value !== 0 && Math.abs(value) < 10 ** -digits) {
    return new Intl.NumberFormat('uz-UZ', { maximumSignificantDigits: 3 }).format(value)
  }
  return new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: digits }).format(value)
}

export function prettyDate(date: string) {
  const [day, month, year] = date.split('.').map(Number)
  return new Intl.DateTimeFormat('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(Date.UTC(year, month - 1, day))
}
