# crypto-card-configurator

Statische HTML-Seite zum Vergleichen von Krypto-Kreditkarten (Cashback, Gebühren, Token-Risiko).

## Eingaben
- **Portfolio (€)** — Kapital, das bei einer Börse geparkt werden kann
- **Risikoabschlag (%)** — Wertverlustrisiko für Token-Locks (Default 50%)
- **Monatliche Ausgaben (€)** — Kartenumsatz/Monat
- **Gehalt per SEPA** — aktiviert Krak Salary Match Bonus

## Karten (Stand 12.12.2026)
Krak (Kraken), Wirex One, Nexo, ether.fi, Solid, Bybit

## Lokal testen
`index.html` im Browser öffnen (`file://`).

## Auf GitHub Pages veröffentlichen
1. Repo nach GitHub pushen
2. Settings → Pages → Source: `main` / root
3. URL: `https://<user>.github.io/crypto-card-configurator/`

## Daten aktualisieren
Alle Kartenbedingungen sind als JavaScript-Objekte im `<script>`-Block von `index.html` (Array `cards`). Quellen sind in jedem Objekt unter `url`/`pricingUrl` hinterlegt.
