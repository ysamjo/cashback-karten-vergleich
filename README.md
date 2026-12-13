# crypto-card-configurator

Statische HTML-Seite zum Vergleichen von Krypto-Kreditkarten (Cashback, Gebühren, Token-Risiko).

## Eingaben
- **Portfolio (€)** — Kapital, das bei einer Börse geparkt werden kann
- **Risikoabschlag (%)** — Wertverlustrisiko für Token-Locks (Default 50%)
- **Monatliche Ausgaben (€)** — Kartenumsatz/Monat
- **Gehalt per SEPA** — aktiviert Krak Salary Match Bonus

## Karten (Stand 13.12.2026)
Krak (Kraken), Wirex One, Nexo, ether.fi, Solid, Bybit

## Lokal testen
`index.html` im Browser öffnen (`file://`).

## Auf GitHub Pages veröffentlichen
1. Repo nach GitHub pushen
2. Settings → Pages → Source: `main` / root
3. URL: `https://<user>.github.io/crypto-card-configurator/`

## Solid: drei Wege pro Tier
Solid lässt sich pro Tier (Prime/Ultra) über Abo, 12-Monats-FUSE-Lock oder Earn-Guthaben (15.000 / 75.000 $, 30-Tage-Minimum) erreichen. Die Seite prüft alle erreichbaren Wege und zeigt den besten als Zeile; die übrigen stehen unter „Andere Wege“. FUSE-Locks werden zusätzlich mit Euro-Wert angezeigt. Der FUSE-Kurs kommt live von der CoinGecko-API (`fuse-network-token`); schlägt die Abfrage fehl (offline, Rate-Limit), gilt der Fallback-Kurs `FUSE_PRICE_FALLBACK` vom 12.12.2026 und die Fußzeile sagt das auch.

## Daten aktualisieren
Alle Kartenbedingungen sind als JavaScript-Objekte im `<script>`-Block von `index.html` (Array `cards`). Quellen sind in jedem Objekt unter `url`/`pricingUrl` hinterlegt.
