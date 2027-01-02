# Cashback-Karten im Vergleich

Statischer Single-File-Vergleich für Cashback-Karten — klassische Karten und Krypto-/Token-Karten in einem Rechner. Die Seite berechnet pro Tarif das **Netto Jahr 1 nach Gebühren, Steuern und modelliertem Risikoabschlag**, zeigt Token-Locks und Pflichtbestände direkt auf der Karte und bietet Filter, Suche, Empfehlungen sowie einen Kombinationsrechner für bis zu vier Karten (Default 3, per Dropdown wählbar).

Kein Build, kein Backend: `index.html` läuft direkt im Browser und wird über GitHub Pages veröffentlicht.

**Live:** <https://ysamjo.github.io/cashback-karten-vergleich/>

## Schnellstart

```sh
# lokal öffnen
open index.html          # oder: python3 -m http.server 8000

# Tests (Node 20+, keine Abhängigkeiten)
node --test tests/review.test.js
```

## Projektstruktur

| Datei | Inhalt |
| --- | --- |
| `index.html` | Komplette App: HTML, CSS, JavaScript, eingebettete Schrift Figtree, reine Helper zwischen `PURE_HELPERS_BEGIN` und `PURE_HELPERS_END` (Kartendaten werden extern geladen, s. u.) |
| `data/cards.js` | Kartendaten: Array `cards` (44 Karten), als klassisches Skript vor dem Hauptskript geladen und nach `globalThis.CARDS` exportiert; exportiert `EUR_USD` (`globalThis.EUR_USD`, einzige Quelle — `index.html` übernimmt sie) sowie `FUSE_PRICE_USD` |
| `tests/review.test.js` | 107 Node-Tests für Helper, `calcCard`, Rechenlogik, Datenkonsistenz, Smoke-Tests und Regressionsschutz |
| `OFL.txt` | Lizenz der eingebetteten Schrift Figtree (SIL Open Font License) |
| `README.md` | Diese Dokumentation |

## Funktionen

- **Kartenliste:** 44 Karten (Stand 01.01.2027), je nach Portfolio bis zu 87 Tarif-/Variantenzeilen. Sortierung fest nach Netto Jahr 1; nicht verfügbare (z. B. Ethena Pay, Tangem Pay) und nicht erreichbare Tarife stehen ausgegraut am Ende. Beste Karte und Empfehlungsleiste richten sich nach dem höchsten positiven Netto der sichtbaren Ergebnisse.
- **Sichtbare Pflichtbestände:** Token-Lock bzw. Pflichtbestand stehen ohne Ausklappen direkt auf der Karte, mit Euro-Wert, Token-Menge zum Tageskurs, Haltefrist und Vol über die Haltefrist (z. B. `WPAY-Pflicht 450 € ≈ 507 WPAY`).
- **Details aufklappbar:** Kartentyp, Status & Datenstand (`lifecycleStatus`, `lastVerified`), KYC & Self-Custody, Cashback, Startbonus, Token-Lock mit Break-even und Lock-Szenarien, Währungsrisiko, Steuern, Umwandlung, Ausstellungsgebühr (einmalig), Gebühren inkl. weiterer strukturierter Gebühren, Bedingungen, Jahr 1 vs. Folgejahre, 3-/5-Jahres-Summen, Kapitalrendite, Zins, Earn, Hinweise und Curve-Info. Fehlende Angaben erscheinen als „nicht erfasst“ statt als 0.
- **Kombinationsrechner:** verteilt den Monatsumsatz per Multiple-Choice-Knapsack (Pareto-Frontier mit gemeinsamem `Portfolio`-Kapitalbudget) auf bis zu 4 Karten (Dropdown: bis zu 3 (Default) oder 4); Zielwert Netto Jahr 1, laufender Ertrag ab Jahr 2, Gesamt 3 Jahre oder Gesamt 5 Jahre — ohne einmalige Startboni, mit allen Kosten und Risikoabschlägen. Raster mit ca. ≤400 Umsatzschritten (Näherung).
- **Live-Kurse:** CoinGecko für FUSE, ETHFI, WPAY, NEXO, CRO und XPL; 12 Stunden Cache in `localStorage`, Fallback-Kurse in `TOKEN_PRICES` (Stand 24.12.2026).
- **Referral-Links & -Codes:** Karten können `isRef` (sponsoring-markierter Anbieterlink „Zum Anbieter ↗ (Ref)“) und `refCode` hinterlegen; der Code erscheint als Pill mit Copy-Button auf der Karte (z. B. BBVA Kreditkarte).

## Eingaben & Filter

| Eingabe | Zweck |
| --- | --- |
| Portfolio (€) | Verfügbares Kapital; steuert erreichbare Tarife/Varianten und die Kapitalrendite |
| Ausgaben / Monat (€) | Kartenumsatz pro Monat |
| Auslandsanteil (%) | Anteil in Nicht-Euro; nur darauf greift die FX-Gebühr |
| Anteil hohe Einkäufe (%) | Relevant für Deckel je Transaktion (Solid: 500 $ ab 26.12.2026) |
| Anteile KI-Tools / Amazon / Lebensmittel (%) | Kategorie-Raten (MiniPay, Amazon Visa, SumUp) im Mix bzw. im Kombinationsrechner bis zum Kategorie-Budget |
| Slippage Krypto-Einzahlung (%) | Spread beim Kryptokauf für die Einzahlung, nur bei Krypto-Einzahlungsweg |
| Coin-Risiko | Szenariofaktor auf Volatilität und FX-Risiko: Ohne 0×, Optimistisch 0,25×, Ausgewogen 0,5× (Default), Vorsichtig 0,75×, Stress 1×, Individuell (Dropdowns je Karte) |
| Währungsrisiko USD (%) | Abschlag auf USD-Cashback, USD-Float, USD-Mindesteinlage und USD-Stablecoin-Cashback (Default 3 % bei „Ausgewogen“) |
| Wechselkurs-Markt-Spread (%) | Default 0,2 %; greift auf den Umsatz bei USD-Karten ohne explizite EUR→USD-FX-Gebühr bzw. nur aufs Cashback bei reinem USD-Stablecoin-Cashback |
| Umwandlung Token→EUR (%) | Spread/Gebühr beim Verkauf von Token-Cashback, Default 1 % |
| Steuer auf Token-Cashback (%) | Default 0 % (Kaufpreisminderung, Besteuerung erst auf Veräußerungsgewinn) |
| Coin-Verkauf bei Zahlung | Filter: Kryptocoins ausblenden, Stablecoins ausblenden oder beides (DAC8-Hinweis in der UI) |
| Erhalt des Cashbacks | Filter mit denselben vier Optionen, aber auf die Auszahlungswährung bezogen (Kryptocoins wie ETHFI/CRO/XPL, Stablecoins wie USDC/USDT, beides) |
| Krypto halten möglich | Checkbox (Standard an) über beiden Dropdowns: aus = beide Filter fest auf „Beide ausblenden“, ausgegraut; vorherige Auswahl kommt beim Wiedereinschalten zurück |
| Checkboxen | Steuerabzug Cashback (26,375 % bei Trade Republic/eToro), Startboni einrechnen, Cashback wieder ausgeben (Re-Spending), Ohne laufende Gebühren, Ohne Staking (Token-Commitment ab 1 Monat, inkl. 30 Tage Cooldown), Curve-tauglich, Nicht erreichbare Tarife anzeigen |
| Salary Match | Krak-Bonus auf das Netto-Gehalt (Mindestgehalt 2.500 €/Monat, max. 25.000 € anrechenbar, Cap 250 €/Monat bzw. 3.000 €/Jahr) |

Alle Eingaben, Filter, Risiko-/Verkaufsauswahl und Combo-Optionen werden als URL-Parameter gespiegelt (z. B. `?portfolio=5000&spending=1500&riskProfile=conservative&q=N26`); nur vom Default abweichende Werte erscheinen in der Adresse. Beim Öffnen eines solchen Links werden die Einstellungen übernommen.

## Rechenmodell

**Netto Jahr 1** = Cashback − Gebühren/FX (inkl. einmaliger Ausstellungsgebühr) − Steuern/Umwandlung + Lock-Ertrag + Startbonus − Risikoabschlag.

- **Eingesetztes Kapital** = `max(Portfolio, Lock)`. Feste Token-Stakes gelten als aus dem Portfolio finanziert und werden nicht doppelt addiert; Locks über dem Portfolio machen den Tarif nicht erreichbar.
- **Jahr 1 vs. Folgejahre:** Startbonus und Ausstellungsgebühr zählen nur in Jahr 1 (`card_issuance` → `issuanceFeeUsd`); ab Jahr 2 fallen beide Einmaleffekte weg. Der Lock-Restwert schrumpft jährlich um den Risikoabschlag (`L·(1−r)^(k−1)`); Lock-Ertrag und Risiko laufen auf dem jeweiligen Restwert. 3-/5-Jahres-Summen sind echte Jahressummen.
- **Kosten:** Abo/Jahresgebühr, einmalige Ausstellungsgebühr (Jahr 1), FX auf den Auslandsanteil (bei USD-Abrechnung auf Euro-Zahlungen), Wechselkurs-Markt-Spread, Spread bei Krypto-Verkauf, Kaufgebühr, Einzahlungsweg inkl. Fixgebühr und Slippage, Kreditzins (Nexo), Token-Umwandlung und optionale Steuer.
- **Re-Spending:** Fixpunkt `c = f(S + B + c)` inkl. Cap- und Bänderprüfung; ausgenommen sind Karten ohne direkte Auszahlung (`canRespend: false`).
- **Währungsrisiko USD:** Default 3 % bei „Ausgewogen“ (gemessene EUR/USD-Vol der letzten 365 Tage: 6,7 % × 0,5); skaliert mit dem Coin-Risiko-Profil.

### Risikoabschlag & Haltefrist

Der Risikoabschlag ist ein bewusst gewählter Szenariowert (Volatilität × Profilfaktor), **keine Verlustprognose** und keine erwartete Rendite. Die Volatilität wird über die tatsächliche Haltefrist `H` bis zur Umwandlung in EUR/Stablecoin skaliert:

```
Vol(H) = Vol p. a. × √(H / 365)
Default-Abschlag = Vol(H) × Szenariofaktor (Ausgewogen = 0,5)
```

| Position / Coin | H | Annahme | Default (Ausgewogen) |
| --- | ---: | --- | ---: |
| FUSE-Lock (Solid) | 365 Tage | 12 Monate Lockup | 49 % |
| CRO-Lock (Crypto.com) | 365 Tage | 12 Monate Lockup | 28 % |
| XPL-Lock (Plasma One) | 365 Tage | 12 Monate Lockup | 63 % |
| WPAY (Wirex One) | 365 Tage | Pflichtbestand ohne Lockup, 12 Monate Nutzungsdauer angesetzt | 53 % |
| NEXO (Nexo) | 365 Tage | Pflichtbestand ohne Lockup, 12 Monate Nutzungsdauer angesetzt | 25 % |
| ETHFI-Stake (ether.fi) | 365 Tage | Pflicht-Stake ohne Lockup, 12 Monate Nutzungsdauer angesetzt | 47 % |
| COCA | 30 Tage | Lock während Mitgliedschaft, Kündigung + 30 Tage Cooldown | 14 % (Fallback 100 % Vol p. a.) |
| eToro StockBack (`AKTIEN`) | 395 Tage | monatliche Gutschrift (bis zu 30 Tage) + 12 Monate Sperre | 8 % |
| Trade Republic Saveback (`AKTIEN`) | 30 Tage | monatliche Gutschrift, danach jederzeit verkaufbar (T+1) | 2 % |
| Token-Cashback (BTC, CRO, NEXO, FUSE, XPL …) | 14 Tage | Default-Haltefrist Einkauf → Gutschrift, danach umtauschbar | z. B. BTC 5 %, CRO 5 %, XPL 12 % |
| ETHFI-Cashback (ether.fi) | 7 Tage | 7-Tage-Lock nach Clearing, danach manueller Claim ab 5 $ | 7 % |
| Oobit OOB / XAUT | 4 Tage | 1–3 Tage pending + bis zur nächsten Zahlung (1 Tag); OOB nicht in Fiat umtauschbar | OOB 5 % (Fallback 100 % Vol p. a.), XAUT 2 % |

- **Mehrere Rollen desselben Coins** in einem Eintrag: maßgeblich ist die längste Haltefrist; ein Dropdown-Override gilt für den Eintrag.
- **XAUT (Tether Gold):** nur gemessene Goldpreis-Volatilität (29,9 % p. a.), kein Emittenten-/Peg-Aufschlag. Bei Oobit mit 4 Tagen Haltefrist: 29,9 % × √(4/365) = 3,1 % × 0,5 ≈ **2 %** (bzw. 1 % bei 1 Tag).
- **COCA und OOB** haben keinen Kurs (nicht gelistet): 100 % Vol p. a. Fallback (`TOKEN_RISK_FALLBACK = 1.0`), über Haltefrist und Risikoprofil skaliert (bei Ausgewogen: COCA 30 Tage → 14 %, OOB 4 Tage → 5 %; bei Ohne Abschlag → 0 %; bei Stress → 29 % / 10 %).
- **`AKTIEN`** (Trade Republic, eToro): geschätzte Vol 16 % p. a.

## Daten aktualisieren

Alle Kartenbedingungen stehen als JavaScript-Objekte im Array `cards` in `data/cards.js` (wird von `index.html` per `<script src="data/cards.js">` geladen). `index.html` enthält nur den Rechenkern und das Rendering. Quellen sind je Karte unter `url`/`pricingUrl` hinterlegt.

Wichtige Felder:

- `tiers` / `variants` / `paths`: Tarife, Varianten und Wege zum Tarif (Abo, Einlage, Lock)
- `bands`, `monthlyCap`, `monthlyCapEur`, `annualCap`, `annualCapEur`, `cap`, `capEur`: Raten, Monats- und Jahresdeckel
- `bandChanges`: datumsgesteuerte Bänder- und Kaufgebührwechsel mit `from` (ISO), `tiers` und optionalem `spendFeePct`/`spendFeePerTier` (z. B. Solid ab 04.01.2027 inkl. `spendFeePerTier`: Core/Prime 0,5 %, Ultra 0 %; ether.fi Luxe/Pinnacle ab 08.01.2027 und Core 2 % ab 08.02.2027)
- `fundingOptions`: Einzahlungswege inkl. `pct`, `fixedEur`, `pctByTier` (Objekt `{ Tier: Satz }`), `fixedEurByTier`, `crypto`
- `payouts`: wählbare Cashback-Auszahlung (`factor`, `currency`, `rate`, `cap`, `annualCap`, `tokenSymbol`)
- `lock`: einheitliches Lock-/Pflichtbestand-Schema `{ symbol, amount | eurValue | portfolioPct, priceUsd?, yieldPct?, yieldEstimated?, lockMonths? }`
- `lockHoldingNote`, `cashbackHoldingDays`, `cashbackHoldingNote`: Haltefrist-Overrides (Default ohne Angabe: 14 Tage vom Einkauf bis zur Gutschrift; z. B. eToro 395, Trade Republic 30, ether.fi 7)
- `cashbackTokenSymbol`, `usdDenominated`, `usdMinBalance`, `sellsCrypto`, `sellsStablecoin`: Risiko- und Filter-Flags
- `annualFeeEur` / `annualFeeUsd` und `issuanceFeeEur` / `issuanceFeeUsd`: laufende und einmalige Gebühren direkt in EUR oder USD. Fehlt die Ausstellungsgebühr, gilt „nicht erfasst“ — nicht 0.
- `lifecycleStatus` (`active`, `paused`, `closed`, `unavailable`) und `lastVerified` (ISO-Datum, Default `DATA_VERIFIED_DEFAULT` = 24.12.2026): Status und Prüfdatum je Karte
- `selfCustody`, `kyc`, `kycLevel`, `kycDocs`, `proofOfAddressRequirement` (`required` / `conditional` / `false`), `sourceOfFundsChecks`: strukturierte KYC- und Self-Custody-Angaben
- `otherFees`, `conditions`: weitere strukturierte Gebühren und Bedingungen (fehlende Werte als „nicht erfasst“)
- `fxFee: null`: FX-Gebühr nicht erfasst (im Modell 0, aber in der Karte als „FX nicht erfasst“ ausgewiesen)
- `TOKEN_PRICES` (Fallback-Kurse), `TOKEN_RISK` (gemessene Jahresvol/MaxDD/y1), `ASSET_RISK` (XAUT/AKTIEN)

Reine Helper bleiben zwischen `// === PURE_HELPERS_BEGIN ===` und `// === PURE_HELPERS_END ===` DOM-frei, damit die Tests sie extrahieren können. Nach Datenänderungen `node --test tests/review.test.js` laufen lassen.

## Performance

Jede Eingabe rechnet bis zu ~80 Tarifzeilen neu. Dafür gilt:

- **Detail-Inhalte sind lazy:** `cardHtml()` schreibt nur Kopf, Rate-Zeile und Aufschlüsselung; die `details.more`-Inhalte kommen aus `cardDetailsHtml()` und werden erst beim Aufklappen eingefügt (`hydrateDetails()`, `data-lazy`). Das spart rund die Hälfte des HTML und der DOM-Knoten.
- **Formatierung ohne `toLocaleString()`:** Zahlen laufen über die gecachten `FORMAT`-Formatter (`int`, `vol`, `fixed1`, `fixed2`, `number`). `Number#toLocaleString('de-DE')` erzeugt pro Aufruf einen neuen Intl-Formatter und war der teuerste Einzelposten beim Rendern.
- **Rechen-Cache:** unveränderte Eingaben werden über `calcKey` gecacht; die Suche filtert nur.

Gemessen (Chromium headless, 1440×900, Tippen in den Eingaben): Rendern + Layout ~167 ms → ~95 ms, Long-Task-Summe pro Tipp-Serie ~1,8 s → ~1,0 s, DOM-Knoten ~7.300 → ~4.100. Nach Änderungen am Rendering erneut mit `node --test tests/review.test.js` prüfen.

## Tests

```sh
node --test tests/review.test.js
```

Abgedeckt: Eligibility, Best-Karte/Empfehlungen, Risikoprofile, Haltefrist-Skalierung der Volatilität, Break-even/Lock-Szenarien, Jahr 1 vs. Folgejahre inkl. einmaliger Ausstellungsgebühr, Kennzahlen, Debounce, Eingabevalidierung, Formatierung, FX-Markt-Spread, Kombinationsrechner/DP sowie Struktur- und Konsistenzprüfungen aller Kartendaten (inkl. Status, KYC-Flags und Ausstellungsgebühren).

## Deployment

1. Änderungen auf `main` pushen.
2. GitHub Actions baut und veröffentlicht GitHub Pages (`Settings → Pages → Source: main / root`).
3. Live-URL: <https://ysamjo.github.io/cashback-karten-vergleich/>

## Karten (Stand 01.01.2027)

Krak (Kraken), MiniPay, Wirex One, Nexo, ether.fi, Solid, Bybit, Trade Republic, Bitpanda Card, eToro Visa, Amazon Visa, PAYBACK Visa, PAYBACK Amex, Crypto.com, Bleap, COCA, Revolut, C24, N26, Tria, Plasma One, Invity, SumUp, Magenta Pay, Amex Gold, Instabank, Amex Green, OKX, BitMart, Bitget Wallet Card, Pulsar Money, Oobit, Coinbase, Amex Platinum, BBVA Kreditkarte, Ethena Pay (nicht verfügbar, ausgegraut), Tangem Pay (nicht verfügbar, ausgegraut), Kast (Standard/Premium/Private), MetaMask Card, RedotPay Virtual Card, RedotPay Card, Bitunix Visa Card, Kolo EUR-Karte, Kolo USD-Karte.

## Hinweise & Grenzen

- **Keine Finanz- oder Steuerberatung.** Alle Angaben ohne Gewähr, aus öffentlichen Quellen recherchiert (Konditionen-Stand 01.01.2027; Bestandskarten 17.12.2026, individuell geprüfte Karten mit eigenem `lastVerified`: MetaMask 26.11.2026, Kast 20.12.2026, RedotPay 22.12.2026, Ethena Pay 23.12.2026, N26 24.12.2026, Solid 29.12.2026 (Konditionswechsel ab 04.01.2027), Bitunix 29.12.2026, Kolo 01.01.2027); Anbieter können Bedingungen jederzeit ändern — prüfe immer die aktuelle Preisseite.
- **Modellcharakter:** Risikoabschläge sind Szenarien, keine Prognosen. Haltefristen ohne Lockup (WPAY, NEXO, ETHFI) sind mit 12 Monaten Nutzungsdauer angenommen; Oobit-Rewards sind nicht in Fiat umtauschbar.
- **Steuer:** § 23 EStG, Kaufpreisminderung, Freigrenze 1.000 €/Jahr und 1-Jahres-Haltefrist sind modellhaft vereinfacht; Trade Republic/eToro werden mit 26,375 % Kapitalertragsteuer als Modellabzug gerechnet.
- **Datenschutz:** Alles läuft im Browser. Externe Verbindungen nur zu CoinGecko (Token-Kurse) und Google-Favicons (Anbieterlogos, `referrerpolicy="no-referrer"`); keine Tracking-Cookies.
- **Bewusst nicht umgesetzt:** Aufteilung in CSS/JS-Module, Favoriten/CSV-Export, lokale Logos statt Google-Favicons.
