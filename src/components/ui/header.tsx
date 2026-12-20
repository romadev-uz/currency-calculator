import { archiveUrl } from '../../rates'

export function Header() {
  return (
    <header className="site-header"><div className="wrap topbar">
      <a className="brand" href="#kalkulyator"><span className="brand-symbol" aria-hidden="true">⇄</span><span>Fast Currency <b>Change</b></span></a>
      <nav aria-label="Asosiy menyu"><a href="#kalkulyator">Kalkulyator</a><a href="#kurslar">Kurslar</a></nav>
      <a className="external" href={archiveUrl} target="_blank" rel="noreferrer">Markaziy bank <span aria-hidden="true">↗</span></a>
    </div></header>
  )
}
