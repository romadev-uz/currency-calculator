import test from 'node:test'
import assert from 'node:assert/strict'
import { readBulletin, amountValue, convert } from '../src/rates.ts'

const base = { Ccy: 'USD', Rate: '12500', Nominal: '1', Date: '01.01.2026', Diff: '-5' }
const { quotes } = readBulletin([base, { ...base, Ccy: 'JPY', Rate: '8000', Nominal: '100', Diff: '10' }])

test('UZS, teskari va kross-kurslar nominalni hisobga oladi', () => {
  assert.equal(convert(100, quotes.USD, quotes.UZS), 1250000)
  assert.equal(convert(25000, quotes.UZS, quotes.USD), 2)
  assert.equal(convert(8, quotes.USD, quotes.JPY), 1250)
  assert.equal(convert(3.75, quotes.JPY, quotes.JPY), 3.75)
  assert.equal(quotes.JPY.change, 0.1)
})

test('son kiritish va nol qiymati', () => {
  assert.equal(amountValue('1 234,56'), 1234.56)
  assert.equal(amountValue('.5'), 0.5)
  assert.equal(amountValue('0'), 0)
  for (const value of ['', '  ', '-1', 'abc', '1,2.3', 'Infinity', '1e6', '999999999999999999'])
    assert.equal(amountValue(value), null)
})

test('yaroqsiz va aralash sanali byulleten rad etiladi', () => {
  for (const rows of [[], [{}], [{ ...base, Nominal: '0' }], [{ ...base, Rate: '' }],
    [base, { ...base, Ccy: 'EUR', Date: '02.01.2026' }]]) {
    assert.throws(() => readBulletin(rows))
  }
})
