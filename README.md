# crypto-card-configurator

Statische HTML-Seite zum Vergleichen von Krypto-Kreditkarten (Cashback, Gebühren, Token-Risiko).

## Eingaben
- **Portfolio (€)** — Kapital, das bei einer Börse geparkt werden kann
- **Risikoabschlag (%)** — Wertverlustrisiko für Token-Locks (Default 50%)
- **Monatliche Ausgaben (€)** — Kartenumsatz/Monat
- **Ø Einkauf (€)** — durchschnittlicher Einkaufswert; nur für Karten mit Deckel je Transaktion (Solid: 500 $)
- **Auslandsanteil (%)** — Anteil der Zahlungen in Nicht-Euro; nur darauf greift die FX-Gebühr (Default 10 %)
- **Filter „Nur steuer-einfach"** — blendet Karten aus, bei denen für die Zahlung Krypto verkauft wird (`sellsCrypto` am Karten- oder Variantenobjekt)
- **Gehalt per SEPA** — aktiviert Krak Salary Match Bonus

## Karten (Stand 13.12.2026)
Krak (Kraken), Wirex One, Nexo, ether.fi, Solid, Bybit, Trade Republic, Bitpanda Card, eToro Visa, Magenta Pay, PAYBACK Amex, Amex Green

## Lokal testen
`index.html` im Browser öffnen (`file://`).

## Auf GitHub Pages veröffentlichen
1. Repo nach GitHub pushen
2. Settings → Pages → Source: `main` / root
3. URL: `https://<user>.github.io/crypto-card-configurator/`

## Weitere Karten (13.12.2026)
- **Trade Republic** — 1 % Saveback (Cap 15 €/Monat) bzw. 2 % bei Krypto-Zahlung (Cap 30 €/Monat), Pflicht: ≥ 50 €/Monat Sparplan, 2,5 % Zins aufs Guthaben.
- **Bitpanda Card** — 1 % nur bei Krypto-Zahlung, kein Cap, ~1,49 % Spread (`spreadPct`, fällt auf jeden Umsatz an), ATM 2 % (min. 2 €).
- **eToro Visa** — 3 % (Platinum, Cap 25 $) / 4 % (Platinum+/Diamond, Cap 50/100 $) als StockBack in Aktien, 12 Monate Sperre, Zugang ab ~25k $ Club oder „Unlocked"-Abo (~60 €/Jahr).
- **Magenta Pay** (Telekom, ehem. payzy) — 1 % in Coins (100 Coins = 1 €), kein Cap, FX 2,5 % (max. 7,50 € je Zahlung), nur virtuelle Visa Debit.
- **PAYBACK Amex** — 1 Punkt je 3 € ≈ 0,33 %, 0 € Gebühr, 2 % FX; Referenz für klassische Punktekarten.
- **Amex Green** — 1 MR-Punkt je € ≈ 0,5 %, 55 €/Jahr, 2 % FX.

FX-Gebühren gelten nur auf den eingestellten Auslandsanteil; `spreadPct` (Bitpanda) immer.

## Solid: drei Wege pro Tier
Solid lässt sich pro Tier (Prime/Ultra) über Abo, 12-Monats-FUSE-Lock oder Earn-Guthaben (15.000 / 75.000 $, 30-Tage-Minimum) erreichen. Jeder erreichbare Weg wird als **eigene Tabellenzeile** geführt (jede Karte kann also mehrfach erscheinen); sortiert wird über alle Zeilen. Token-Locks stehen in Euro in der Lock-Spalte, die Token-Menge als Unterzeile (Solid FUSE, ether.fi ETHFI, Wirex WPAY, Nexo NEXO).

Kurse: Die Seite lädt `fuse-network-token`, `ether-fi`, `wpay` und `nexo` in einem Aufruf von der CoinGecko-API, cached das Ergebnis 15 Minuten in `localStorage` (Rate-Limit-Schutz) und rechnet die Locks damit in Euro um. Bei fehlgeschlagener Abfrage gilt der Cache, sonst die Fallback-Kurse in `TOKEN_PRICES` (Stand 12.12.2026); die Fußzeile nennt Quelle und Zeitpunkt.

## Daten aktualisieren
Alle Kartenbedingungen sind als JavaScript-Objekte im `<script>`-Block von `index.html` (Array `cards`). Quellen sind in jedem Objekt unter `url`/`pricingUrl` hinterlegt.
