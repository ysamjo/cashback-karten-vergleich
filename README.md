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
Krak (Kraken), Wirex One, Nexo, ether.fi, Solid, Bybit, Trade Republic, Bitpanda Card, eToro Visa, Bleap, Magenta Pay, PAYBACK Amex, Amex Green, Amex Gold, Instabank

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
- **Bleap** — 1 % in USDC bis 3.000 €/Monat (Cap 30 €/Monat), 3 % Fahrten/Lieferdienste, 20 % auf ausgewählte Abos; 0 % FX und 0 % Umwandlung; ATM frei bis 400 €/Monat; Auszahlung erst ab 200 € Alltagsumsatz/30 Tage. Self-Custody, SEPA über eigene IBAN (Monerium).
- **Magenta Pay** (Telekom, ehem. payzy) — 1 % in Coins (100 Coins = 1 €), kein Cap, FX 2,5 % (max. 7,50 € je Zahlung), nur virtuelle Visa Debit.
- **PAYBACK Amex** — 1 Punkt je 3 € ≈ 0,33 %, 0 € Gebühr, 2 % FX; Referenz für klassische Punktekarten.
- **Amex Green / Gold** — 1 MR-Punkt je € ≈ 0,5 %, 2 % FX; Green 55 €/Jahr, Gold 240 €/Jahr (trägt sich nur über die ~450 € Reise-/Shopping-Guthaben).
- **Instabank** — keine allgemeine Cashback-Rate, nur wechselnder Kategorie-Rabatt (max. 50 €/Monat, 300 €/Jahr); FX 2,49 %, Bargeld 2,69 %, 0 zinsfreie Tage (18,9 % ab Tag 1).

## Einzahlungswege
Feld `funding` pro Karte, in der Hinweise-Spalte als „Einzahlung“-Block. Geprüft und hinterlegt bei **Solid** (SEPA gratis; Krypto gratis auf Fuse, 0,03–0,1 % auf anderen Chains), **Trade Republic** (SEPA gratis), **eToro** (SEPA/Echtzeit gratis), **Instabank** (kein Aufladen, Monatsrechnung per SEPA). Bei den übrigen Karten ist die Gebührenstruktur noch nicht verifiziert.

FX-Gebühren gelten nur auf den eingestellten Auslandsanteil; `spreadPct` (Bitpanda) immer.

## Solid: drei Wege pro Tier
Solid lässt sich pro Tier (Prime/Ultra) über Abo, 12-Monats-FUSE-Lock oder Earn-Guthaben (15.000 / 75.000 $, 30-Tage-Minimum) erreichen. Jeder erreichbare Weg wird als **eigene Tabellenzeile** geführt (jede Karte kann also mehrfach erscheinen); sortiert wird über alle Zeilen. Token-Locks stehen in Euro in der Lock-Spalte, die Token-Menge als Unterzeile (Solid FUSE, ether.fi ETHFI, Wirex WPAY, Nexo NEXO).

Kurse: Die Seite lädt `fuse-network-token`, `ether-fi`, `wpay` und `nexo` in einem Aufruf von der CoinGecko-API, cached das Ergebnis 15 Minuten in `localStorage` (Rate-Limit-Schutz) und rechnet die Locks damit in Euro um. Bei fehlgeschlagener Abfrage gilt der Cache, sonst die Fallback-Kurse in `TOKEN_PRICES` (Stand 12.12.2026); die Fußzeile nennt Quelle und Zeitpunkt.

## Daten aktualisieren
Alle Kartenbedingungen sind als JavaScript-Objekte im `<script>`-Block von `index.html` (Array `cards`). Quellen sind in jedem Objekt unter `url`/`pricingUrl` hinterlegt.
