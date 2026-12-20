import { useEffect, useState } from 'react'
import { archive, officialUrl, readBulletin } from './rates'

const cacheKey = 'fcc.cbu.bulletin.v1'
type Source = 'archive' | 'cache' | 'network'

function initial() {
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null')
    const bulletin = readBulletin(cached.rows)
    return { bulletin, source: 'cache' as Source }
  } catch { return { bulletin: archive, source: 'archive' as Source } }
}

async function requestRows(signal: AbortSignal) {
  // Localhost va preview bir xil origin orqali CBUga chiqadi.
  for (const url of ['/api/cbu/rates', officialUrl]) {
    try {
      const response = await fetch(url, { signal, cache: 'no-store' })
      if (response.ok && response.headers.get('content-type')?.includes('json')) {
        const rows: unknown = await response.json()
        return { rows, bulletin: readBulletin(rows) }
      }
    } catch (error) { if (signal.aborted) throw error }
  }
  throw Error('Manba javob bermadi')
}

export function useRates() {
  const [current, setCurrent] = useState(initial)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => controller.abort(), 15000)
    async function update() {
      await Promise.resolve()
      if (!active) return
      setState('loading')
      try {
        const { rows, bulletin } = await requestRows(controller.signal)
        if (!active) return
        setCurrent({ bulletin, source: 'network' })
        setState('ready')
        try { localStorage.setItem(cacheKey, JSON.stringify({ rows })) } catch { /* Kesh ixtiyoriy. */ }
      } catch { if (active) setState('error') }
      finally { clearTimeout(timeout) }
    }
    void update()
    return () => { active = false; clearTimeout(timeout); controller.abort() }
  }, [revision])

  useEffect(() => {
    const refresh = () => setRevision(n => n + 1)
    const checkVisible = () => { if (document.visibilityState === 'visible') refresh() }
    const timer = window.setInterval(checkVisible, 30 * 60 * 1000)
    window.addEventListener('online', refresh)
    document.addEventListener('visibilitychange', checkVisible)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online', refresh)
      document.removeEventListener('visibilitychange', checkVisible)
    }
  }, [])
  return { ...current, state, refresh: () => setRevision(n => n + 1) }
}
