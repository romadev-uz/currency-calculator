import { useState } from 'react'
import { Header } from './components/ui/header'
import { amountValue, archiveUrl, convert, format, preferred, prettyDate, type Quote } from './rates'
import { useRates } from './useRates'
import './App.css'

const signs: Record<string, string> = { USD: '$', EUR: '€', RUB: '₽', GBP: '£', JPY: '¥', CNY: '元', CHF: 'Fr', UZS: 'S', KRW: '₩', TRY: '₺' }

function CurrencySelect({ id, code, list, onChange }: { id: string; code: string; list: Quote[]; onChange: (s: string) => void }) {
  return (
    <div className="select-wrap">
      <span aria-hidden="true" className={'token tone-' + code}>{signs[code] || code.slice(0, 1)}</span>
      <select aria-label={id === 'from' ? 'Qaysi valyutadan' : 'Qaysi valyutaga'} id={id} value={code} onChange={e => onChange(e.target.value)}>
        {list.map(q => <option key={q.code} value={q.code}>{q.code} · {q.name}</option>)}
      </select>
      <span className="select-arrow" aria-hidden="true">⌄</span>
    </div>
  )
}

export default function App() {
  const { bulletin, state, source, refresh } = useRates()
  const [amount, setAmount] = useState('100')
  const [fromCode, setFrom] = useState('USD')
  const [toCode, setTo] = useState('UZS')
  const [search, setSearch] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [swaps, setSwaps] = useState(0)
  const { quotes, date } = bulletin
  const codes = [...new Set(['UZS', ...preferred, ...Object.keys(quotes).sort()])].filter(c => quotes[c])
  const currencies = codes.map(c => quotes[c])
  const from = quotes[fromCode] || quotes.USD
  const to = quotes[toCode] || quotes.UZS
  const number = amountValue(amount)
  const result = number === null ? null : convert(number, from, to)
  const pairRate = convert(1, from, to)
  const status = state === 'loading' ? 'Kurs tekshirilmoqda…' : state === 'error' ? 'Yangilash imkoni bo‘lmadi' : 'Manba tekshirildi'
  const origin = source === 'archive' ? 'Arxiv kursi' : source === 'cache' || state === 'error' ? 'Saqlangan kurs' : 'Rasmiy kurs'
  const needle = search.trim().toLocaleLowerCase()
  const matches = currencies.filter(q => q.code !== 'UZS' && (q.code + ' ' + q.name).toLocaleLowerCase().includes(needle))
  const rows = needle || showAll ? matches : matches.slice(0, 5)
  const byDate = prettyDate(date)
  function swap() {
    setFrom(to.code)
    setTo(from.code)
    setSwaps(n => n + 1)
  }
  function pick(code: string) {
    setFrom(code)
    setTo('UZS')
    document.getElementById('kalkulyator')?.scrollIntoView()
    document.getElementById('amount')?.focus({ preventScroll: true })
  }

  return <>
    <Header />
    <main className="wrap" id="kalkulyator">
      <div className="intro"><div><p className="eyebrow"><i /> VALYUTA HISOBI</p><h1>Valyuta kalkulyatori<span>.</span></h1>
        <p className="intro-text">Markaziy bank kursi bo‘yicha bir valyutani boshqasiga hisoblang.</p></div>
        <div className="date-card"><span>KURS SANASI</span><strong>{byDate}</strong></div>
      </div>

      <section className="converter" aria-label="Valyuta hisoblash">
        <div className="entry">
          <label className="label" htmlFor="amount">Kiritiladigan summa</label>
          <input className="amount" id="amount" inputMode="decimal" autoComplete="off" spellCheck={false} maxLength={32} value={amount}
            placeholder="0" onChange={e => setAmount(e.target.value)} aria-invalid={number === null && amount !== ''}
            aria-describedby={number === null && amount !== '' ? 'amount-error' : undefined} />
          <CurrencySelect id="from" list={currencies} code={from.code} onChange={setFrom} />
          <div className="presets">{[10, 100, 1000].map(n => <button type="button" className={number === n ? 'chosen' : ''} key={n} onClick={() => setAmount(String(n))}>{format(n, 0)}</button>)}</div>
          {number === null && amount !== '' && <p className="input-error" id="amount-error">0 dan 10¹⁵ gacha son kiriting. Kasr uchun nuqta yoki vergul ishlating.</p>}
        </div>
        <button type="button" className="swap" onClick={swap} title="Valyutalarni almashtirish" aria-label="Valyutalarni almashtirish"><span key={swaps} className={swaps ? 'turn' : ''}>⇄</span></button>
        <div className="result-panel">
          <div className="engraving" aria-hidden="true" />
          <div className="label result-label">Hisoblangan qiymat</div>
          <output className={'result' + ((result === null ? '' : format(result)).length > 14 ? ' compact' : '')} htmlFor="amount from to" aria-live="polite" aria-atomic="true">
            <span key={from.code + to.code + result}>{result === null ? '—' : format(result)}</span><small>{to.code}</small>
          </output>
          <CurrencySelect id="to" list={currencies} code={to.code} onChange={setTo} />
          <div className="equation">1 {from.code} <b>=</b> {format(pairRate, 6)} {to.code}</div>
        </div>
      </section>

      <div className="source-bar"><div><span className={'status-dot ' + state} /><strong>{origin}</strong><span className="sep">/</span><span>{byDate}</span></div>
        <div><span role="status">{status}</span><button type="button" disabled={state === 'loading'} className="refresh" onClick={refresh}><span aria-hidden="true">↻</span> Yangilash</button></div>
      </div>

      <section id="kurslar" className="market">
        <div className="market-heading"><div><p className="eyebrow"><i /> KURS BYULLETENI</p><h2>Valyuta kurslari</h2></div>
          <label className="search"><span aria-hidden="true">⌕</span><input type="search" aria-label="Valyutani qidirish" placeholder="Valyutani qidirish" value={search} onChange={e => setSearch(e.target.value)} /></label>
        </div>
        <div className="table-box"><table><thead><tr><th scope="col">Valyuta</th><th scope="col">1 birlik, UZS</th><th scope="col">O‘zgarish, UZS</th><th scope="col"><span className="sr-only">Hisoblash</span></th></tr></thead>
          <tbody>{rows.map(q => <tr key={q.code}><th scope="row"><div className="currency-cell"><span className={'token tone-' + q.code} aria-hidden="true">{signs[q.code] || q.code[0]}</span><div><b>{q.code}</b><small>{q.name}</small></div></div></th>
            <td>{format(q.unit, 4)}</td><td><span className={'diff ' + (q.change === null || q.change === 0 ? '' : q.change > 0 ? 'up' : 'down')}>{q.change === null ? '—' : (q.change > 0 ? '+' : '') + format(q.change, 4)}</span></td>
            <td><button className="pick" aria-label={q.code + ' kursida hisoblash'} onClick={() => pick(q.code)}>↗</button></td>
          </tr>)}</tbody></table>
          {!rows.length && <p className="empty">Bu nom yoki kod bo‘yicha valyuta topilmadi.</p>}
          {!needle && matches.length > 5 && <button className="more" onClick={() => setShowAll(!showAll)}>{showAll ? 'Kamroq ko‘rsatish ↑' : 'Barcha kurslar (' + matches.length + ') ↓'}</button>}
        </div>
      </section>
      <footer><a href={archiveUrl} target="_blank" rel="noreferrer">Manba · O‘zbekiston Respublikasi Markaziy banki ↗</a><span>Bank va ayirboshlash shoxobchalaridagi kurslar farq qilishi mumkin.</span></footer>
    </main>
  </>
}
